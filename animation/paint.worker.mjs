import { createEngine } from './engine.mjs'
import { ASSETS } from './renderer.mjs'
let engine
const fail = (error) => self.postMessage({ error: String(error) })
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      const images = {}
      await Promise.all(
        ASSETS.map(async (name) => {
          const response = await fetch(new URL('/mapa/' + name + '.webp', self.location.href))
          if (!response.ok) throw new Error('Falha ao ler ' + name)
          // Texturas de fundo menores em celulares. Veículos e guindastes mantêm a resolução.
          const resizeWidth = data.compact ? (name === 'br' ? 3760 : name === 'nl' ? 2520 : 0) : 0
          const blob = await response.blob()
          images[name] = resizeWidth
            ? await createImageBitmap(blob, { resizeWidth, resizeQuality: 'high' })
            : await createImageBitmap(blob)
        }),
      )
      engine = createEngine(data.buffer, images, (s) => self.postMessage(s), fail)
      self.postMessage({ ready: true })
    } else engine?.dispatch(data)
  } catch (error) {
    fail(error)
  }
}
