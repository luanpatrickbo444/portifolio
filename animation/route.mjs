// Tudo em segundos. A projeção é idêntica à câmera ortográfica de artwork/scene.py.
export const DURATION = 38
export const DESTINATION = 610
export const CHAPTERS = [0, 1.82, 11.65, 19.6, 30.7]
export const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
export const lerp = (a, b, u) => a + (b - a) * u
export const step = (value, from, to) => clamp((value - from) / (to - from), 0, 1)
export function ease(t, a = 0, b = 1) {
  const k = step(t, a, b)
  return k * k * (3 - 2 * k)
}
export const project = (x, y, z = 0) => [x * 0.8 + y * 0.6, x * 0.342 - y * 0.456 - z * 0.821644]

export function storyAt(t) {
  return t < 0.18 ? 0 : t < 9.4 ? 1 : t < 19.6 ? 2 : t < 30.7 ? 3 : t < 36.86 ? 4 : 5
}

// Arranque, velocidade de cruzeiro e frenagem sem saltos na derivada.
function drive(s, ramp = 0.16) {
  const x = Math.min(s, 1 - s)
  const d = x < ramp ? (x * x) / (2 * ramp * (1 - ramp)) : (x - ramp / 2) / (1 - ramp)
  return s <= 0.5 ? d : 1 - d
}
export function pose(t) {
  const tractor = lerp(-199, 24, drive(step(t, 2.2, 12.55)))
  const ship = 11.5 + DESTINATION * ease(t, 19.4, 30.7)
  // O navio termina de atracar depois da passagem da carreta pela ponte de comando.
  const shipY = -27 - 16.5 * ease(t, 2.35, 5.25) * (1 - ease(t, 9.7, 12.69))
  const depart = 116 * ease(t, 15, 20)
  const out = {
    x: 24,
    y: -32 * ease(t, 15.41, 17.69),
    z:
      20.5 -
      16.15 * ease(t, 11.64, 13.74) +
      15.65 * ease(t, 13.74, 15.59) -
      5.93 * ease(t, 17.56, 18.87) +
      7 * ease(t, 18.87, 20.35),
  }
  const inbound = {
    x: DESTINATION + 24,
    y: -32 + 32 * ease(t, 32.68, 34.93),
    z:
      22 -
      7.93 * ease(t, 30.51, 31.53) +
      5.93 * ease(t, 31.53, 32.85) -
      16.88 * ease(t, 34.74, 36.86) +
      9 * ease(t, 36.86, 38),
  }
  // Uma só pose para o contêiner, o ponto de fixação do guincho e o marcador.
  const seaSpeed = Math.sin(step(t, 19.4, 30.7) * Math.PI)
  const bob = Math.sin(t * 1.6) * 0.12 * seaSpeed
  const cargo =
    t < 13.74
      ? { carrier: 'truck', x: tractor, y: 0, z: 4.35 }
      : t < 18.87
        ? { ...out, carrier: 'lift' }
        : t < 31.53
          ? { carrier: 'ship', x: ship + 12.5, y: shipY - 5, z: 14.07 + bob }
          : t < 36.86
            ? { ...inbound, carrier: 'lower' }
            : { carrier: 'dock', x: DESTINATION + 24, y: 0, z: 3.12 }
  return { tractor, truck: tractor + depart, ship, shipY, seaSpeed, bob, out, inbound, cargo }
}

// Limites visíveis medidos na projeção ortográfica dos três planos do pórtico.
// Valores relativos ao eixo do trilho, em unidades de mundo.
export const GANTRY = { left: -35, right: 26, top: -44, bottom: 8.2 }

export function camera(t, vehicle, layout, zoom = 1, panX = 0, panY = 0, wide = 0) {
  const { width: W, height: H, mobile, side, bottom } = layout
  const ratio = W / H
  const overview = mobile ? clamp(298 * ratio, 132, 192) : Math.max(288, ratio * 145)
  const groupCenter = mobile
    ? 8
    : Math.max(0, 102 - overview * (0.5 - (side + Math.min(48, 0.035 * W)) / W))
  const supportRoom = (W * 37) / Math.max(0.17 * W, W * 0.5 - side - 28)
  const [a, b] = project(vehicle.tractor, 0, 5)
  const intro = ease(t, 0, 1.82)
  const follow = ease(t, 2.27, 5.9) * (1 - ease(t, 8.65, 11.5))
  // A câmera da estrada acompanha o centro do conjunto, inclusive em monitores largos.
  const roadSpan = mobile ? 67 - 11 * follow : Math.max(105 - 23 * follow, ratio * 34)
  let x = lerp(groupCenter, a + 1.65, intro)
  let y = lerp(mobile ? -10 : -14.8, b + 0.48, intro)
  let span = lerp(overview, roadSpan, intro)
  const safeArea = Math.max(H * 0.26, H - 2 * bottom - 85)
  const dockSpan = mobile ? Math.max(85, (60 * W) / safeArea) : Math.max(119, ratio * 71, supportRoom)
  function frame(u, v, size, from, to) {
    const k = ease(t, from, to)
    x = lerp(x, u, k)
    y = lerp(y, v, k)
    span = lerp(span, size, k)
  }
  // O centro do enquadramento fica entre os pés, a ponta da lança e o topo.
  // O guincho pode subir e descer sem arrastar a câmera para fora desse espaço.
  function dock(base, from, to) {
    const [u, v] = project(base + 24, 0)
    frame(u - (mobile ? 3.5 : 6.5), v - (mobile ? 19 : 15.6), dockSpan, from, to)
  }
  dock(0, 8.6, 12.53)
  const [p, q] = project(vehicle.ship, vehicle.shipY, 9)
  frame(p, q, mobile ? 141 : Math.max(239, ratio * 92), 17.65, 21.05)
  dock(DESTINATION, 28.42, 30.79)
  frame(
    DESTINATION * 0.8 + (mobile ? 11 : groupCenter),
    DESTINATION * 0.342 - (mobile ? 10 : 14.8),
    mobile ? 126 : overview,
    36.45,
    38,
  )
  // Leve correção lateral para seguir o contêiner dentro do vão do guindaste.
  const lift =
    ease(t, 12.55, 14.6) * (1 - ease(t, 17.4, 19.45)) + ease(t, 30.6, 32.1) * (1 - ease(t, 35.3, 36.85))
  const [cx] = project(vehicle.cargo.x, vehicle.cargo.y)
  x = lerp(x, cx, 0.14 * lift)
  const scale = (W * zoom) / (span * (1 + wide * 0.38))
  const lower = mobile ? Math.max(0, bottom - 24) : 0
  return { camU: x + panX - side / scale, camV: y + panY + lower / scale, scale }
}

// Atenuação exclusiva do tráfego rodoviário junto às bordas.
export function edgeOpacity(x, y, box, view, padding = 0) {
  const { W, H, camU, camV, scale } = view
  const [u, v] = project(x, y)
  const dx = W * 0.5 + (u - camU) * scale,
    dy = H * 0.5 + (v - camV) * scale
  const margin = Math.min(
    dx + box.left * scale,
    W - dx - box.right * scale,
    dy + box.top * scale,
    H - dy - box.bottom * scale,
  )
  return ease(margin, padding, padding + Math.min(52, W * 0.065, H * 0.07))
}

// Relógio compartilhado pelo worker e pela alternativa em Canvas 2D.
export function createTimeline(initial = 0) {
  let time = clamp(initial, 0, DURATION),
    target = time,
    playing = false,
    seeking = null,
    frozen = false,
    clock = 0
  let zoom = 1,
    px = 0,
    py = 0,
    destinationZoom = 1,
    destX = 0,
    destY = 0,
    wide = 0
  function look(z = 1, x = 0, y = 0, immediate = false) {
    destinationZoom = clamp(z, 0.82, 2.24)
    destX = clamp(x, -123, 132)
    destY = clamp(y, -80, 77)
    if (immediate) {
      zoom = destinationZoom
      px = destX
      py = destY
    }
  }
  function pause() {
    playing = false
    frozen = true
    target = time
    seeking = null
    look(zoom, px, py, true)
  }
  function go(to, run = true, reduced = false) {
    target = clamp(to, 0, DURATION)
    playing = run
    frozen = false
    look(1, 0, 0, reduced)
    const distance = Math.abs(target - time)
    if (reduced || distance < 0.05) {
      time = target
      seeking = null
      wide = 0
    } else
      seeking = {
        from: time,
        elapsed: 0,
        length: Math.min(2.1, 0.42 + Math.sqrt(distance) * 0.285),
        power: clamp(distance / 18, 0, 1),
      }
  }
  function resume() {
    if (time >= DURATION) time = 0
    playing = true
    frozen = false
    target = time
    seeking = null
    look()
  }
  function scroll(to, reduced = false) {
    target = clamp(to, 0, DURATION)
    playing = false
    seeking = null
    wide = 0
    frozen = false
    look(1, 0, 0, reduced)
    if (reduced) time = target
  }
  function tick(dt, reduced = false) {
    dt = Math.max(0, dt)
    if (!frozen && (!reduced || playing)) clock += dt
    if (seeking) {
      seeking.elapsed += dt
      const u = clamp(seeking.elapsed / seeking.length, 0, 1)
      time = lerp(seeking.from, target, ease(u))
      wide = Math.sin(u * Math.PI) ** 2 * seeking.power
      if (u === 1) {
        time = target
        seeking = null
        wide = 0
      }
    } else if (playing) {
      wide *= Math.exp(-dt * 7)
      time = target = Math.min(DURATION, time + dt)
      if (time >= DURATION) playing = false
    } else {
      time = lerp(time, target, 1 - Math.exp(-dt * 13))
      if (Math.abs(target - time) < 0.002) time = target
    }
    const settle = (a, b) =>
      reduced || Math.abs(a - b) < 0.0008 ? b : lerp(a, b, 1 - Math.exp(-dt * 11))
    zoom = settle(zoom, destinationZoom)
    px = settle(px, destX)
    py = settle(py, destY)
    const moving =
      !!seeking ||
      playing ||
      time !== target ||
      zoom !== destinationZoom ||
      px !== destX ||
      py !== destY
    return {
      time,
      clock,
      playing,
      zoom,
      px,
      py,
      wide,
      moving,
      seek: !!seeking,
      target,
      chapter: storyAt(seeking ? target : time),
      animate: moving || (!frozen && !reduced && (time === 0 || time === DURATION)),
    }
  }
  return { tick, go, pause, resume, scroll, look }
}
