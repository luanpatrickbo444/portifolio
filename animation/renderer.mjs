import { project as projection, ease, edgeOpacity, DESTINATION as dest } from './route.mjs'
// Centro e dimensões de cada render do Blender, em unidades da maquete.
const sizes = {
  br: [-46, -40, 752, 472],
  nl: [52, -30, 504, 420],
  navio: [0, -10, 124, 76],
  ilha: [0, -10, 60, 52],
  portico: [-5, -17, 72, 62],
  apoios: [-5, -17, 72, 62],
  lanca: [-5, -17, 72, 62],
  guincho: [0, -2, 16, 12],
  cabine: [0, -25, 14, 12],
  reboque: [0, -2, 18, 16],
  trem: [0, -2, 18, 14],
  vagao: [0, -2, 18, 14],
  carga: [0, -1, 14, 10],
  carreta: [1, -1, 22, 16],
  carregada: [1, -1, 22, 16],
}

export const ASSETS = [...Object.keys(sizes), 'agua']

// Posições permanentes no cais. A câmera só altera a projeção, nunca o
// conjunto de pórticos. O Canvas recorta apenas o que ultrapassa a tela.
const cranesAt = (base) => [-93, 24, 92].map((k) => ({ x: base + k, k, base }))
const santos = cranesAt(0)
const roterda = cranesAt(dest)

export function makeRenderer(buffer, images) {
  const ctx = buffer.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas 2D indisponível')
  let W, H, camU, camV, scale, clock, t, pattern, vehicle, view
  const fade = (t, a, b) => ease(t, a, a + 9) * (1 - ease(t, b - 9, b))
  function sprite(name, x, y, z = 0, opacity = 1) {
    if (opacity < 0.001 || !images[name]) return
    let [u, v] = projection(x, y, z),
      [a, b, w, h] = sizes[name]
    let l = u + a - w / 2,
      k = v + b - h / 2
    if (
      l > camU + W / scale / 2 ||
      l + w < camU - W / scale / 2 ||
      k > camV + H / scale / 2 ||
      k + h < camV - H / scale / 2
    )
      return
    if (name === 'br' || name === 'nl') {
      const iw = images[name].width,
        ih = images[name].height
      const left = Math.max(0, Math.floor(((camU - W / scale / 2 - l) * iw) / w) - 1)
      const top = Math.max(0, Math.floor(((camV - H / scale / 2 - k) * ih) / h) - 1)
      const right = Math.min(iw, Math.ceil(((camU + W / scale / 2 - l) * iw) / w) + 1)
      const bottom = Math.min(ih, Math.ceil(((camV + H / scale / 2 - k) * ih) / h) + 1)
      ctx.drawImage(
        images[name],
        left,
        top,
        right - left,
        bottom - top,
        l + (left * w) / iw,
        k + (top * h) / ih,
        ((right - left) * w) / iw,
        ((bottom - top) * h) / ih,
      )
    } else {
      const alpha = ctx.globalAlpha
      ctx.globalAlpha = alpha * opacity
      ctx.drawImage(images[name], l, k, w, h)
      ctx.globalAlpha = alpha
    }
  }
  function stroke(x1, y1, x2, y2, color, size) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.lineWidth = size
    ctx.strokeStyle = color
    ctx.stroke()
  }
  const shadow =
    typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(128, 128)
      : document.createElement('canvas')
  shadow.width = shadow.height = 128
  const painter = shadow.getContext('2d'),
    gradient = painter.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, '#142746')
  gradient.addColorStop(0.64, '#18334aba')
  gradient.addColorStop(1, '#18334a00')
  painter.fillStyle = gradient
  painter.fillRect(0, 0, 128, 128)
  function shade(x, y, z, w, h, alpha = 0.22) {
    const [a, b] = projection(x, y, z)
    if (Math.abs(a - camU) > W / scale / 2 + w + h || Math.abs(b - camV) > H / scale / 2 + w + h) return
    ctx.save()
    ctx.transform(0.8, 0.342, 0.6, -0.456, a, b)
    ctx.globalAlpha *= alpha
    ctx.drawImage(shadow, -w, -h, w * 2, h * 2)
    ctx.restore()
  }
  function sea() {
    ctx.fillStyle = '#98cde9'
    ctx.fillRect(0, 0, W, H)
    if (images.agua) {
      if (!pattern) pattern = ctx.createPattern(images.agua, 'repeat')
      const s = scale * 0.162
      pattern.setTransform(
        new DOMMatrix([
          s,
          0,
          0,
          s,
          W / 2 - (camU + clock * 0.39) * scale,
          H / 2 - (camV - clock * 0.14) * scale,
        ]),
      )
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, W, H)
    }
  }
  function foam(x, y, length, width, rate = 1) {
    const r = length > 60 ? 250 : 52
    for (let j = 0; j < 5; j++) {
      ctx.beginPath()
      ctx.lineWidth = 0.15 + j * 0.13
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 - j * 0.14) + ')'
      for (let i = 0; i < r; i++) {
        let k = (i * 0.618 + clock * rate * 0.25) % 1
        if (Math.floor(k * 5) !== j) continue
        let q =
          (i % 2 ? -1 : 1) *
          (width * (0.55 + Math.min(1, k * 5) * 0.56) + k * width * 0.85 * ((i * 4.53) % 1))
        let [a, b] = projection(x - k * length, y + q)
        ctx.moveTo(a, b)
        ctx.lineTo(a + 0.65 + 0.99 * k, b + 0.21 + 0.37 * k)
      }
      ctx.stroke()
    }
  }

  function tow(start, y, speed, distance) {
    const path = (clock * speed + distance * 0.24) % distance
    const alpha = fade(path, 0, distance)
    if (!alpha) return
    const x = start + path
    ctx.save()
    ctx.globalAlpha = alpha
    foam(x + 4, y, 31, 3, 0.67)
    ctx.restore()
    shade(x, y, 0, 9, 5, 0.34 * alpha)
    sprite('reboque', x, y, 0.15 * Math.sin(clock * 1.7), alpha)
  }
  function turbine(x, y, h) {
    let [a, b] = projection(x, y, h),
      [u, v] = projection(x, y, 0)
    shade(x, y, 0, 6, 5, 0.24)
    stroke(u, v, a, b, '#9faebb', 1.5)
    stroke(u - 0.47, v, a - 0.47, b, '#fff', 1.01)
    for (let k = 0; k < 3; k++) {
      let r = clock * 0.58 + (k * 2 * Math.PI) / 3 + x,
        l = Math.cos(r) * 15,
        m = Math.sin(r) * 15
      ctx.beginPath()
      ctx.moveTo(a, b)
      ctx.lineTo(a + l * 0.24 - m * 0.058, b + m * 0.24 + l * 0.058)
      ctx.lineTo(a + l, b + m)
      ctx.lineTo(a + l * 0.34 + m * 0.044, b + m * 0.34 - l * 0.044)
      ctx.closePath()
      ctx.fillStyle = '#fff'
      ctx.fill()
      stroke(a + l * 0.84, b + m * 0.84, a + l * 0.98, b + m * 0.98, '#f13740', 0.48)
    }
    ctx.beginPath()
    ctx.arc(a, b, 1.16, 0, Math.PI * 2)
    ctx.fillStyle = '#dddfe8'
    ctx.fill()
  }
  const truckBox = { left: -6, right: 9, top: -8, bottom: 2 }
  function roadTruck(x, y, full = true, opacity = 1) {
    if (y !== 0 || t < 1.4 || t > 15) opacity *= edgeOpacity(x, y, truckBox, view, 3)
    if (opacity < 0.001) return
    shade(x + 1.65, y, 3.12, 10, 2.42, 0.38 * opacity)
    // A carreta montada é uma única renderização, sem uma emenda na cabine.
    sprite(full ? 'carregada' : 'carreta', x, y, 3.13, opacity)
  }
  function traffic(base) {
    for (let i = 0; i < 8; i++) {
      const x = ((clock * 10 + 69 + i * 15.3 + base) % 380) - 136,
        a = fade(x, -104, 140)
      if (a > 0) {
        shade(base + x, 43, 3.3, 8, 2.1, 0.29 * a)
        sprite(i === 7 ? 'trem' : 'vagao', base + x, 43, 3.34, a)
      }
    }
    for (let j = 0; j < 3; j++) {
      let x = ((clock * 12.5 + j * 97 + 52) % 291) - 112
      roadTruck(base + x, 58, true, fade(x, -105, 137))
    }
    for (let i = 0; i < 2; i++) {
      const x = ((clock * 10 + i * 132 + base + 36) % 264) - 124
      // Libera a faixa junto ao guindaste na janela de coleta e descarga.
      const reservada = base ? ease(t, 27.6, 30.3) : ease(t, 4.3, 6.7) * (1 - ease(t, 19.8, 21.6))
      roadTruck(base + x, 4.24, true, fade(x, -103, 137) * (1 - reservada))
    }
  }
  // Os pés traseiros ficam atrás da estrada. A lança real passa por cima do
  // navio e dos cabos. Cada parte é composta uma vez, sem máscara poligonal.
  function support({ x }, front) {
    const y = front ? -4.35 : 11
    for (const dx of [-19.75, 19.75]) shade(x + dx, y, 3.14, 4.9, 2.06, 0.43)
    sprite(front ? 'apoios' : 'portico', x, 0)
  }
  function hoist(x, y, z) {
    for (let a of [-3.7, 3.7])
      for (let b of [-0.8, 0.8]) {
        let [u, v] = projection(x + a, y + b, z + 3.38)
        stroke(u, v, u, v - (30 - z - 3.38) * 0.821644, '#354354', 0.135)
      }
    sprite('cabine', x, y)
    sprite('guincho', x, y, z)
  }

  function port(base, cranes) {
    sprite(base ? 'nl' : 'br', base, 0)
    cranes.forEach((crane) => support(crane, false))
    traffic(base)
    if (!base) {
      const { truck, cargo } = vehicle
      // Separa o contêiner só quando o guincho o retira da carroceria.
      roadTruck(truck, 0, cargo.carrier === 'truck', 1 - ease(t, 18.25, 19.95))
    }
    cranes.forEach((crane) => support(crane, true))
  }
  function drawBooms(cranes) {
    for (const { x: axis, k, base } of cranes) {
      if (k === 24) {
        const lift = base ? vehicle.inbound : vehicle.out
        hoist(lift.x, lift.y, lift.z)
      } else {
        const a = Math.sin(clock * 0.29 + k)
        hoist(axis, -12 + a * 14, 18 + Math.cos(clock * 0.51 + k) * 2.7)
      }
      sprite('lanca', axis, 0)
    }
  }
  function drawCargo() {
    const { x, y, z } = vehicle.cargo
    sprite('carga', x, y, z)
  }
  function drawWorld() {
    sea()
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(scale, scale)
    ctx.translate(-camU, -camV)
    const brazil = camU - (W / scale) * 0.5 < 332,
      europe = camU + (W / scale) * 0.5 > 286
    if (brazil) port(0, santos)
    if (europe) port(dest, roterda)
    if (camU + (W / scale) * 0.5 > 135 && camU - (W / scale) * 0.5 < 355) {
      shade(314, 40, 0, 35, 24, 0.26)
      sprite('ilha', 314, 40)
      for (const k of [236, 268, 300]) turbine(k, 69, 30)
      tow(258, -89, 3, 160)
    }
    if (europe) for (let k = 0; k < 4; k++) turbine(427 - k * 13, 12 + k * 28, 31)
    const { ship: x, bob, seaSpeed, cargo } = vehicle
    const y = vehicle.shipY
    if (seaSpeed > 0.001) {
      ctx.save()
      ctx.globalAlpha = Math.min(1, seaSpeed * 2.7)
      foam(x + 57, y, 102 + 48 * seaSpeed, 11, 1.14)
      foam(x - 56, y, 32 + 26 * seaSpeed, 4, 0.75)
      ctx.restore()
    }
    shade(x + 3, y - 2, 0, 77, 17, 0.42)
    sprite('navio', x, y, bob)
    if (cargo.carrier === 'dock') shade(cargo.x, cargo.y, 3, 7.6, 1.86)
    if (cargo.carrier !== 'truck') drawCargo()
    if (brazil) drawBooms(santos)
    if (europe) drawBooms(roterda)
    if (brazil) tow(-48, -75, 4, 204)
    if (europe) tow(503, -56, 4, 246)
    ctx.restore()
    if (t > 1.35) {
      const freight = projection(cargo.x, cargo.y, cargo.z + 3.1)
      ctx.save()
      ctx.globalAlpha = ease(t, 1.35, 1.9)
      ctx.translate((freight[0] - camU) * scale + W / 2, (freight[1] - camV) * scale + H / 2)
      stroke(0, -32, 0, 0, 'white', 2)
      ctx.lineWidth = 2
      ctx.strokeStyle = 'white'
      for (let [r, h, c] of [
        [4, 0, '#e40327'],
        [16, -35, '#181b22'],
      ]) {
        ctx.beginPath()
        ctx.arc(0, h, r, 0, 2 * Math.PI)
        ctx.fillStyle = c
        ctx.fill()
        ctx.stroke()
      }
      ctx.translate(-9, -44)
      ctx.scale(0.75, 0.75)
      ctx.lineJoin = 'round'
      ctx.stroke(new Path2D('M3 7L12 2 21 7V17L12 22 3 17Z M3 7L12 12 21 7 M12 12V22 M8 4.5L17 9.5'))
      ctx.restore()
    }
  }

  return function paint(data) {
    view = data
    ;({ W, H, camU, camV, scale, clock, t, vehicle } = data)
    if (buffer.width !== data.w || buffer.height !== data.h) {
      buffer.width = data.w
      buffer.height = data.h
    }
    ctx.setTransform(buffer.width / W, 0, 0, buffer.height / H, 0, 0)
    drawWorld()
  }
}
