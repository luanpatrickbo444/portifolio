import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeRenderer } from '../animation/renderer.mjs'
import { camera, DESTINATION, DURATION, GANTRY, pose, project } from '../animation/route.mjs'

// Espião do Canvas 2D. Registra a posição e a opacidade no instante de desenho,
// inclusive se uma transformação ou uma camada tiver alterado o estado do contexto.
function observeCranes(testContext) {
  const layers = ['portico', 'apoios', 'lanca']
  const images = Object.fromEntries(layers.map((name) => [name, { name }]))
  const calls = [],
    alphas = []
  const noop = () => {}
  const ctx = {
    globalAlpha: 1,
    save() {
      alphas.push(this.globalAlpha)
    },
    restore() {
      this.globalAlpha = alphas.pop()
    },
    drawImage(img, x, y, w, h) {
      if (img.name)
        calls.push({ part: img.name, alpha: this.globalAlpha, u: x + w / 2 + 5, v: y + h / 2 + 17 })
    },
    createRadialGradient: () => ({ addColorStop: noop }),
    setTransform: noop,
    transform: noop,
    translate: noop,
    scale: noop,
    fillRect: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    stroke: noop,
    arc: noop,
    fill: noop,
    closePath: noop,
  }
  class Canvas {
    getContext() {
      return ctx
    }
  }
  for (const [key, replacement] of Object.entries({ OffscreenCanvas: Canvas, Path2D: class {} })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value: replacement, configurable: true })
    testContext.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else delete globalThis[key]
    })
  }
  const paint = makeRenderer(new Canvas(), images)
  return (t, W, H, view) => {
    calls.length = 0
    paint({ W, H, w: W, h: H, t, clock: t, vehicle: pose(t), ...view })
    for (const call of calls)
      assert.equal(call.alpha, 1, 'transparência em ' + call.part + ' aos ' + t + ' s')
    const { camU, camV, scale } = view
    for (const base of [0, DESTINATION])
      for (const track of [-93, 24, 92]) {
        const [u, v] = project(base + track, 0)
        const x = (u - camU) * scale + W / 2,
          y = (v - camV) * scale + H / 2
        if (
          x + GANTRY.left * scale >= W ||
          x + GANTRY.right * scale <= 0 ||
          y + GANTRY.top * scale >= H ||
          y + GANTRY.bottom * scale <= 0
        )
          continue
        const atAnchor = calls.filter((c) => Math.abs(u - c.u) < 1e-6 && Math.abs(v - c.v) < 1e-6)
        assert.deepEqual(
          atAnchor.map((c) => c.part),
          layers,
          'estrutura ausente na posição ' + (base + track) + ' em ' + t + ' s',
        )
      }
  }
}

test('os três pórticos de cada porto permanecem montados em todas as etapas', (t) => {
  const check = observeCranes(t)
  for (const base of [0, DESTINATION]) {
    const [camU, camV] = project(base, 0)
    for (let i = 0; i <= DURATION * 10; i++) check(i / 10, 1600, 900, { camU, camV, scale: 5 })
  }
})

test('zoom, rolagem inversa e bordas da tela mantêm cada estrutura no seu lugar', (t) => {
  const check = observeCranes(t)
  for (const [width, height, mobile, side, bottom] of [
    [1908, 878, false, 230, 0],
    [390, 784, true, 0, 142],
  ]) {
    for (const zoom of [0.82, 1, 2.24]) {
      for (let i = DURATION * 10; i >= 0; i--) {
        const seconds = i / 10
        const view = camera(seconds, pose(seconds), { width, height, mobile, side, bottom }, zoom)
        check(seconds, width, height, view)
      }
    }
  }
})
