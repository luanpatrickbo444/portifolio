import { createEngine } from './engine.mjs'
import { ASSETS } from './renderer.mjs'
import { clamp, DURATION } from './route.mjs'

export type Status = {
  time: number
  playing: boolean
  chapter: number
  finished: boolean
  zoom: number
  coords: ([number, number] | null)[]
}
export type Command =
  | { type: 'toggle' | 'pause' }
  | { type: 'look'; zoom?: number; x?: number; y?: number }
  | { type: 'go'; time: number; run: boolean; instant?: boolean }
  | { type: 'zoom'; factor: number }
  | { type: 'active'; value: boolean }
  | { type: 'pan'; dx: number; dy: number }
  | { type: 'scroll'; time: number; instant?: boolean }
  | { type: 'size'; layout: ReturnType<typeof measure> }

function measure(
  container: HTMLElement,
  panel: HTMLElement,
  controls: HTMLElement,
  mobile: boolean,
  reduced: boolean,
) {
  const width = Math.max(1, container.clientWidth),
    height = Math.max(1, container.clientHeight)
  const ratio = Math.min(
    window.devicePixelRatio || 1,
    2,
    2400 / width,
    Math.sqrt(3100000 / (width * height)),
  )
  return {
    width,
    height,
    w: Math.round(width * ratio),
    h: Math.round(height * ratio),
    mobile,
    reduced,
    side:
      mobile || panel.classList.contains('closed')
        ? 0
        : Math.min(panel.offsetWidth * 0.54, width * 0.24),
    bottom: mobile ? Math.min(height * 0.245, controls.offsetHeight * 0.47) : 0,
  }
}

export function connect(
  section: HTMLElement,
  onStatus: (info: Status) => void,
  onActive: (visible: boolean) => void,
  onError: () => void,
) {
  const host = section.querySelector<HTMLElement>('#world')!
  const stage = section.querySelector<HTMLElement>('.stage')!
  const controls = section.querySelector<HTMLElement>('.control')!
  const panel = section.querySelector<HTMLElement>('.story')!
  const pins = section.querySelectorAll<HTMLButtonElement>('.pin')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const phone = matchMedia('(max-width:700px) and (orientation:portrait),(max-aspect-ratio:4/5)')
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  let stopped = false,
    usingFallback = false,
    blocked = false,
    inside = true
  let worker: Worker | undefined, engine: ReturnType<typeof createEngine> | undefined
  let watchdog: number | undefined
  let canvas: HTMLCanvasElement, send: ((event: Command) => void) | undefined
  const waiting: Command[] = []
  let span = 0,
    time = 0,
    independent = false,
    lastY = window.scrollY,
    initial = true,
    playing = false
  let shown = ''
  let drag: { id: number; x: number; y: number; touch: boolean; started: boolean } | null = null
  function emit(e: Command) {
    if (stopped) return
    if (send) {
      send(e)
      return
    }
    const last = waiting[waiting.length - 1]
    if (last?.type === e.type && ['size', 'active', 'scroll'].includes(e.type)) waiting.pop()
    waiting.push(e)
  }
  function start(listener: (event: Command) => void) {
    send = listener
    waiting.splice(0).forEach(listener)
  }
  function visible() {
    const active = !document.hidden && !blocked && inside
    emit({ type: 'active', value: active })
    onActive(active)
  }
  function anchor(next: number) {
    if (!span) return
    const pos = Math.round(next)
    lastY = pos
    window.scrollTo({ top: pos, behavior: 'instant' })
  }
  function receive(info: Status) {
    if (stopped) return
    time = info.time
    if (info.finished && playing && independent && span && window.scrollY <= span + 1) {
      independent = false
      anchor(span)
    }
    playing = info.playing
    if (canvas.style.visibility !== 'visible') canvas.style.visibility = 'visible'
    const key = [info.playing, info.chapter, info.finished, info.zoom, time > 0].join('/')
    if (shown !== key) {
      shown = key
      onStatus(info)
    }
    pins.forEach((pin, i) => {
      const loc = info.coords[i]
      if (pin.hidden === !!loc) pin.hidden = !loc
      if (loc) pin.style.transform = 'translate(' + loc[0] + 'px,' + loc[1] + 'px)'
    })
  }
  function newCanvas() {
    canvas = document.createElement('canvas')
    canvas.style.visibility = 'hidden'
    host.replaceChildren(canvas)
  }
  function fail() {
    if (stopped) return
    engine?.dispose()
    worker?.terminate()
    send = undefined
    host.replaceChildren()
    onError()
  }
  async function fallback() {
    if (stopped || usingFallback) return
    clearTimeout(watchdog)
    usingFallback = true
    worker?.terminate()
    worker = undefined
    send = undefined
    newCanvas()
    try {
      const pairs = await Promise.all(
        ASSETS.map(async (name: string) => {
          const img = new Image()
          img.src = '/mapa/' + name + '.webp'
          await img.decode()
          return [name, img]
        }),
      )
      if (stopped) return
      engine = createEngine(canvas, Object.fromEntries(pairs), receive, fail, time)
      engine.dispatch({ type: 'size', layout: dimensions() })
      engine.dispatch({ type: 'active', value: !document.hidden && !blocked && inside })
      if (playing) engine.dispatch({ type: 'toggle' })
      start(engine.dispatch)
    } catch {
      fail()
    }
  }
  function launch() {
    newCanvas()
    if (
      typeof Worker === 'undefined' ||
      typeof OffscreenCanvas === 'undefined' ||
      typeof canvas.transferControlToOffscreen !== 'function'
    ) {
      void fallback()
      return
    }
    try {
      const job = new Worker(new URL('./paint.worker.mjs', import.meta.url), { type: 'module' })
      worker = job
      job.onerror = (event) => {
        event.preventDefault()
        void fallback()
      }
      job.onmessage = ({ data }) => {
        if (stopped || usingFallback) return
        if (data.error) {
          void fallback()
          return
        }
        if (data.ready) {
          clearTimeout(watchdog)
          start((e) => job.postMessage(e))
        } else receive(data)
      }
      const buffer = canvas.transferControlToOffscreen()
      watchdog = window.setTimeout(fallback, 12000)
      const compact = window.innerWidth < 820 && navigator.maxTouchPoints > 0
      job.postMessage({ type: 'init', buffer, compact }, [buffer])
    } catch {
      void fallback()
    }
  }
  function dimensions() {
    return measure(host, panel, controls, phone.matches, motion.matches)
  }
  function resize() {
    const prev = span
    span = Math.max(0, section.offsetHeight - stage.offsetHeight)
    emit({ type: 'size', layout: dimensions() })
    if (initial) {
      initial = false
      if (span && scrollY > 0)
        emit({ type: 'scroll', time: clamp(scrollY / span, 0, 1) * DURATION, instant: true })
    } else if (prev !== span && prev > 0 && span && lastY > 0 && lastY <= prev)
      anchor((lastY / prev) * span)
  }
  // A reprodução não escreve na rolagem a cada quadro. Ao rolar, o primeiro
  // deslocamento do usuário é aplicado à posição atual da carga, uma única vez.
  function scroll() {
    if (blocked) return
    const y = Math.max(0, scrollY)
    if (Math.abs(y - lastY) < 0.5) return
    const delta = y - lastY,
      from = lastY
    lastY = y
    if (!span) return
    let pos = y
    if (independent && from <= span + 1 && Math.abs(delta) < innerHeight * 0.95) {
      pos = Math.max(0, (time / DURATION) * span + delta)
      anchor(pos)
    }
    independent = false
    if (pos <= span + 1 || from <= span + 1)
      emit({ type: 'scroll', time: clamp(pos / span, 0, 1) * DURATION, instant: pos > span + 1 })
  }
  // Na borda superior, rolar para trás não produziria um evento scroll.
  function rewindIntent() {
    if (independent && !blocked && span && scrollY <= 0 && time > 0) {
      anchor((time / DURATION) * span)
      independent = false
      emit({ type: 'pause' })
    }
  }
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.deltaY < 0 && !e.ctrlKey) rewindIntent()
    },
    options,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (['ArrowUp', 'PageUp', 'Home'].includes(e.key)) rewindIntent()
    },
    options,
  )
  let touchY = 0
  window.addEventListener(
    'touchstart',
    (e) => {
      touchY = e.touches[0]?.clientY ?? 0
    },
    options,
  )
  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length === 1 && e.touches[0].clientY > touchY + 5) rewindIntent()
    },
    options,
  )
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      touch: e.pointerType === 'touch',
      started: false,
    }
    host.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.started) {
      if (Math.abs(dx) + Math.abs(dy) < 5) return
      if (drag.touch && Math.abs(dy) > Math.abs(dx)) {
        drag = null
        return
      }
      drag.started = true
    }
    independent = true
    emit({ type: 'pan', dx, dy })
    drag.x = e.clientX
    drag.y = e.clientY
  }
  host.addEventListener('pointerdown', down, options)
  host.addEventListener('pointermove', move, options)
  host.addEventListener(
    'lostpointercapture',
    () => {
      drag = null
    },
    options,
  )
  window.addEventListener('scroll', scroll, options)
  window.addEventListener('resize', resize, options)
  motion.addEventListener('change', resize, options)
  document.addEventListener('visibilitychange', visible, options)
  const intersection = new IntersectionObserver(([entry]) => {
    inside = entry.isIntersecting
    visible()
  })
  intersection.observe(stage)
  const observer = new ResizeObserver(resize)
  for (const el of [controls, host, panel, section]) observer.observe(el)
  resize()
  visible()
  launch()
  return {
    command(e: Command) {
      if (e.type === 'go' || e.type === 'toggle') independent = true
      emit(e)
    },
    block(value: boolean) {
      blocked = value
      visible()
    },
    navigate(home: boolean) {
      independent = false
      if (home) {
        anchor(0)
        emit({ type: 'go', time: 0, run: false, instant: true })
      } else emit({ type: 'pause' })
    },
    dispose() {
      stopped = true
      clearTimeout(watchdog)
      controller.abort()
      observer.disconnect()
      intersection.disconnect()
      worker?.terminate()
      engine?.dispose()
      host.replaceChildren()
    },
  }
}
