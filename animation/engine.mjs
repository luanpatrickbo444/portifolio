import { makeRenderer } from './renderer.mjs'
import { pose, camera, createTimeline, clamp, ease, lerp, project, DURATION } from './route.mjs'

export const MARKS = [
  [-37, 95, 16, 'Armazém da LBX', -1],
  [24, 0, 52, 'Embarque em Santos', 2],
  [11.5, -33, 16, 'Travessia do Atlântico', 3],
  [-109, 1, 7, 'Rota da fazenda', 1],
  [89, 87, 38, 'Conheça a LBX', -2],
]

const schedule =
  typeof requestAnimationFrame === 'function'
    ? (f) => requestAnimationFrame(f)
    : (f) => setTimeout(() => f(performance.now()), 16)
const cancel =
  typeof cancelAnimationFrame === 'function'
    ? (id) => cancelAnimationFrame(id)
    : (id) => clearTimeout(id)

// Funciona tanto no Worker quanto no Canvas do documento.
export function createEngine(buffer, images, notify, fail, initial = 0) {
  const timeline = createTimeline(initial)
  const draw = makeRenderer(buffer, images)
  let state = timeline.tick(0),
    view,
    layout,
    active = true,
    disposed = false,
    raf = null,
    last = null
  let zoom = 1,
    x = 0,
    y = 0,
    previous = '',
    lastSent = -100,
    oldFrame = null
  let side,
    bottom,
    idle = false
  function wake() {
    if (!active || disposed || !layout || raf !== null) return
    raf = schedule(paint)
  }
  function sleep() {
    if (raf !== null) cancel(raf)
    raf = null
    last = null
  }
  // Em saltos longos, dissolve a imagem anterior sem acelerar a viagem inteira.
  function crossfade() {
    if (!view || layout.reduced) return
    try {
      const snapshot =
        typeof OffscreenCanvas === 'function'
          ? new OffscreenCanvas(buffer.width, buffer.height)
          : document.createElement('canvas')
      snapshot.width = buffer.width
      snapshot.height = buffer.height
      snapshot.getContext('2d').drawImage(buffer, 0, 0)
      oldFrame = { image: snapshot, elapsed: 0 }
    } catch {
      oldFrame = null
    }
  }
  function dispatch(event) {
    if (disposed) return
    idle = false
    const reduced = layout?.reduced ?? false
    switch (event.type) {
      case 'size':
        layout = event.layout
        if (side === undefined || layout.reduced) {
          side = layout.side
          bottom = layout.bottom
        }
        if (layout.reduced) oldFrame = null
        previous = ''
        break
      case 'active':
        active = event.value
        if (!active) sleep()
        break
      case 'go': {
        const jump = Math.abs(state.time - event.time) > 5.5
        if (jump && !event.instant) crossfade()
        else oldFrame = null
        zoom = 1
        x = y = 0
        timeline.go(event.time, event.run && !reduced, reduced || jump || event.instant)
        break
      }
      case 'toggle':
        if (state.playing || state.seek) {
          timeline.pause()
          oldFrame = null
        } else {
          if (state.time === DURATION) crossfade()
          zoom = 1
          x = y = 0
          timeline.resume()
        }
        break
      case 'pause':
        timeline.pause()
        oldFrame = null
        break
      case 'scroll':
        oldFrame = null
        zoom = 1
        x = y = 0
        timeline.scroll(event.time, event.instant || reduced)
        break
      case 'look':
        zoom = event.zoom ?? 1
        x = event.x ?? 0
        y = event.y ?? 0
        timeline.look(zoom, x, y, reduced)
        break
      case 'zoom':
        zoom = clamp(zoom * event.factor, 0.82, 2.24)
        timeline.look(zoom, x, y, reduced)
        break
      case 'pan':
        if (!view) return
        if (state.playing || state.seek || state.time !== state.target) timeline.pause()
        zoom = state.zoom
        x = clamp(state.px - event.dx / view.scale, -123, 132)
        y = clamp(state.py - event.dy / view.scale, -80, 77)
        oldFrame = null
        timeline.look(zoom, x, y, true)
        break
    }
    state = timeline.tick(0, layout?.reduced)
    wake()
  }
  function paint(ms) {
    raf = null
    try {
      if (idle && last !== null && ms - last < 31) {
        wake()
        return
      }
      const dt = last === null ? 0 : clamp((ms - last) / 1000, 0, 0.125)
      last = ms
      const { width: W, height: H, w, h, reduced, mobile } = layout
      const shift = (a, b) =>
        reduced || Math.abs(a - b) < 0.2 ? b : lerp(a, b, 1 - Math.exp(-dt * 12))
      side = shift(side, layout.side)
      bottom = shift(bottom, layout.bottom)
      const framing = side !== layout.side || bottom !== layout.bottom
      state = timeline.tick(dt, reduced)
      const { time: t, clock, playing, chapter } = state
      const vehicle = pose(t)
      view = camera(t, vehicle, { ...layout, side, bottom }, state.zoom, state.px, state.py, state.wide)
      draw({ W, H, w, h, t, clock, vehicle, ...view })
      if (oldFrame) {
        oldFrame.elapsed += dt
        const ctx = buffer.getContext('2d')
        ctx.save()
        ctx.globalAlpha = 1 - ease(oldFrame.elapsed, 0, 0.5)
        ctx.drawImage(oldFrame.image, 0, 0, W, H)
        ctx.restore()
        if (oldFrame.elapsed >= 0.5) oldFrame = null
      }
      const pins = t <= 0.17 && !playing && !state.moving && !framing && !oldFrame
      const finished = t === DURATION && !state.seek
      const key = [playing, chapter, finished, pins, zoom, state.moving, !!oldFrame, t > 0].join('/')
      if (
        key !== previous ||
        (!state.moving && pins && viewChanged()) ||
        ((playing || state.moving) && ms - lastSent >= 60)
      ) {
        lastSent = ms
        previous = key
        const { camU, camV, scale } = view
        const coords = pins
          ? MARKS.map(([a, b, c, , id]) => {
              const [u, v] = project(a, b, c)
              const left = (u - camU) * scale + W / 2,
                top = (v - camV) * scale + H / 2
              return left < 26 ||
                left > W - 28 ||
                top < 26 ||
                top > H - 28 ||
                (mobile && id === -1 && top < 81)
                ? null
                : [left, top]
            })
          : []
        notify({ time: t, playing, chapter, finished, zoom, coords })
        lastView = view
      }
      idle = !state.moving && !framing && !oldFrame
      if (state.animate || framing || oldFrame) wake()
      else last = null
    } catch (error) {
      sleep()
      disposed = true
      fail(error)
    }
  }
  let lastView = null
  function viewChanged() {
    return (
      lastView?.camU !== view.camU || lastView?.camV !== view.camV || lastView?.scale !== view.scale
    )
  }
  return {
    dispatch,
    dispose() {
      disposed = true
      sleep()
    },
  }
}
