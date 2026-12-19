import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  DURATION,
  CHAPTERS,
  GANTRY,
  DESTINATION,
  camera,
  createTimeline,
  pose,
  project,
  storyAt,
} from '../animation/route.mjs'
import { ASSETS } from '../animation/renderer.mjs'
const near = (actual, expected, eps = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < eps, actual + ' ≠ ' + expected)

test('a carga se mantém presa à carreta, ao guincho, ao navio e ao cais', () => {
  for (let i = 0; i <= DURATION * 100; i++) {
    const t = i / 100
    const { tractor, truck, out, ship, bob, inbound, cargo } = pose(t)
    const { carrier, ...pos } = cargo
    if (carrier === 'truck') {
      assert.equal(pos.x, truck)
      assert.equal(pos.x, tractor)
    } else if (carrier === 'ship') {
      near(pos.x, ship + 12.5)
      near(pos.z, 14.07 + bob)
      near(pos.y, -32)
    } else if (carrier === 'lift') assert.deepEqual(pos, out)
    else if (carrier === 'lower') assert.deepEqual(pos, inbound)
    else assert.deepEqual(pos, { x: DESTINATION + 24, y: 0, z: 3.12 })
  }
})

test('as quatro transferências são contínuas nos três eixos', () => {
  for (const [t, a, b] of [
    [13.74, 'truck', 'lift'],
    [18.87, 'lift', 'ship'],
    [31.53, 'ship', 'lower'],
    [36.86, 'lower', 'dock'],
  ]) {
    const left = pose(t - 1e-5).cargo,
      right = pose(t + 1e-5).cargo
    assert.equal(left.carrier, a)
    assert.equal(right.carrier, b)
    for (const axis of ['x', 'y', 'z']) near(left[axis], right[axis])
  }
})

test('o caminhão para sob o guindaste e sai depois de soltar a carga', () => {
  near(pose(0).truck, -199)
  near(pose(12.55).truck, 24)
  near(pose(13.74).truck, 24)
  assert.ok(pose(16).truck > 24)
  near(pose(16).cargo.x, 24)
  near(pose(19.4).ship, 11.5)
  near(pose(30.7).ship, 11.5 + DESTINATION)
})

test('a posição após 24 s é a mesma em 30, 60 e 120 Hz', () => {
  for (const rate of [30, 60, 120]) {
    const anim = createTimeline()
    anim.resume()
    let state
    for (let i = 0; i < 24 * rate; i++) state = anim.tick(1 / rate)
    near(state.time, 24)
    near(pose(state.time).ship, pose(24).ship)
  }
})

test('pausar congela o ambiente e a viagem, continuar retoma do mesmo instante', () => {
  const anim = createTimeline()
  anim.resume()
  anim.tick(12.8)
  anim.pause()
  const start = anim.tick(0)
  assert.equal(start.animate, false)
  assert.deepEqual(anim.tick(50), start)
  anim.resume()
  near(anim.tick(0.2).time, 13)
})

test('a viagem termina, solta a carga e pode ser repetida', () => {
  const anim = createTimeline()
  anim.resume()
  const s = anim.tick(45)
  assert.equal(s.chapter, 5)
  assert.equal(s.playing, false)
  assert.equal(s.time, DURATION)
  assert.equal(pose(s.time).cargo.carrier, 'dock')
  anim.resume()
  near(anim.tick(0.02).time, 0.02)
})

test('a rolagem interrompe a reprodução e pode ser invertida ou limitada', () => {
  const anim = createTimeline(14)
  anim.resume()
  anim.tick(1)
  anim.scroll(28)
  const s = anim.tick(0.06)
  assert.equal(s.playing, false)
  assert.ok(s.time > 15 && s.time < 28)
  anim.scroll(6)
  near(anim.tick(2).time, 6)
  anim.scroll(-1, true)
  near(anim.tick(0).time, 0)
  anim.scroll(100, true)
  near(anim.tick(0).time, DURATION)
})

test('a opção de reduzir movimento elimina deslocamentos automáticos e a animação ambiente', () => {
  const anim = createTimeline()
  for (const [index, t] of CHAPTERS.entries()) {
    anim.go(t, false, true)
    const state = anim.tick(1, true)
    assert.equal(storyAt(t), index)
    assert.equal(state.time, t)
    assert.equal(state.animate, false)
    assert.equal(state.clock, 0)
  }
})

test('o zoom e o deslocamento respeitam os limites e podem ser recentralizados', () => {
  const anim = createTimeline(8)
  anim.look(12, -999, 999, true)
  const s = anim.tick(0)
  assert.deepEqual([s.zoom, s.px, s.py], [2.24, -123, 77])
  anim.look()
  for (let i = 0; i < 120; i++) anim.tick(1 / 60)
  const reset = anim.tick(0)
  assert.deepEqual([reset.zoom, reset.px, reset.py], [1, 0, 0])
})

test('a câmera mantém a carga em quadro na viagem em desktop, celular e paisagem', () => {
  for (const [width, height, mobile, side, bottom] of [
    [1440, 824, false, 214, 0],
    [1920, 996, false, 230, 0],
    [390, 784, true, 0, 142],
    [320, 508, true, 0, 108],
    [812, 327, false, 160, 0],
  ]) {
    const layout = { width, height, mobile, side, bottom }
    for (let frame = 180; frame <= DURATION * 100; frame++) {
      const t = frame / 100
      const vehicle = pose(t)
      const { scale, camU, camV } = camera(t, vehicle, layout)
      const { x, y, z } = vehicle.cargo
      const [a, b] = project(x, y, z + 3.1)
      const px = (a - camU) * scale + width / 2,
        py = (b - camV) * scale + height / 2
      assert.ok(
        px > 18 && px < width - 18 && py > 52 && py < height - 20,
        'câmera em ' + width + 'px, t=' + t + ' (' + px + ',' + py + ')',
      )
    }
  }
})

test('todos os recursos de imagem da maquete estão disponíveis localmente', async () => {
  const files = ASSETS.map((k) => 'mapa/' + k + '.webp').concat([
    'vista-ampla.webp',
    'vista-movel.webp',
    'terra.webp',
    'mar.webp',
  ])
  for (const file of files) {
    const buffer = await readFile(new URL('../public/' + file, import.meta.url))
    assert.equal(buffer.toString('ascii', 8, 12), 'WEBP')
  }
})

const frames = [
  [1908, 878, false, 230, 0],
  [1920, 996, false, 230, 0],
  [1440, 824, false, 214, 0],
  [1366, 628, false, 202, 0],
  [1024, 703, false, 185, 0],
  [768, 632, false, 181, 0],
  [390, 784, true, 0, 142],
  [360, 610, true, 0, 145],
  [320, 508, true, 0, 108],
  [812, 327, false, 160, 0],
  [896, 344, false, 160, 0],
]

// Valida as extremidades dos modelos em vez de testar apenas o marcador.
function checkFrame(layout, t, x, y, box, minMargin) {
  const [W, H, mobile, side, bottom] = layout
  const { scale, camU, camV } = camera(t, pose(t), { width: W, height: H, mobile, side, bottom })
  const [u, v] = project(x, y)
  const dx = W / 2 + (u - camU) * scale,
    dy = H / 2 + (v - camV) * scale
  const clearance = Math.min(
    dx + box.left * scale,
    W - dx - box.right * scale,
    dy + box.top * scale,
    H - dy - box.bottom * scale,
  )
  assert.ok(
    clearance >= minMargin,
    W + '×' + H + ' em ' + t + 's, margem ' + clearance.toFixed(1) + 'px',
  )
}

test('a cabine, as rodas e a traseira ficam no quadro da fazenda até a retirada da carga', () => {
  for (const layout of frames) {
    for (let i = 182; i <= 1374; i++) {
      const t = i / 100
      checkFrame(layout, t, pose(t).truck, 0, { left: -6, right: 9, top: -8, bottom: 2 }, 18)
    }
  }
})

test('a lança e todos os pés do guindaste ativo cabem na tela nos dois portos', () => {
  for (const layout of frames) {
    for (const [start, end, site] of [
      [1164, 1958, 0],
      [3051, 3800, DESTINATION],
    ]) {
      for (let i = start; i <= end; i++) {
        checkFrame(layout, i / 100, site + 24, 0, GANTRY, 10)
      }
    }
  }
})

test('em 1908 × 878 os três pórticos têm folga na visão geral e na entrega', () => {
  for (const [t, base] of [
    [0, 0],
    [DURATION, DESTINATION],
  ]) {
    for (const track of [-93, 24, 92]) checkFrame(frames[0], t, base + track, 0, GANTRY, 48)
  }
})

test('o navio já atracou antes de a carga ser içada e permanece alinhado no desembarque', () => {
  near(pose(9).shipY, -43.5)
  near(pose(13.74).shipY, -27)
  near(pose(18.87).shipY - 5, pose(18.87).cargo.y)
  near(pose(31.53).shipY - 5, pose(31.53).inbound.y)
})
