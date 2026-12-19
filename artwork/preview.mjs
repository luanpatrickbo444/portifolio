// Utilitário opcional e independente do build do Next.js.
import { createCanvas, loadImage, DOMMatrix, Path2D } from '@napi-rs/canvas'
import { makeRenderer, ASSETS } from '../animation/renderer.mjs'
import { camera, pose, clamp, DURATION } from '../animation/route.mjs'
import { writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
globalThis.OffscreenCanvas = class {
  constructor(w, h) {
    return createCanvas(w, h)
  }
}
Object.assign(globalThis, { DOMMatrix, Path2D })
const images = Object.fromEntries(
  await Promise.all(ASSETS.map(async (k) => [k, await loadImage('public/mapa/' + k + '.webp')])),
)
function scene(W, H, mobile = false, side = 0, bottom = 0, dpr = 1) {
  const w = W * dpr,
    h = H * dpr
  const canvas = createCanvas(w, h),
    draw = makeRenderer(canvas, images)
  return (t, clock) => {
    const vehicle = pose(t)
    draw({
      W,
      H,
      w,
      h,
      t,
      clock,
      vehicle,
      ...camera(t, vehicle, { width: W, height: H, mobile, side, bottom }),
    })
    return canvas
  }
}
if (!process.argv.includes('--video')) {
  const desktop = scene(1600, 920, false, 230)(0, 0)
  const phone = scene(390, 780, true, 0, 140, 2)(0, 0)
  writeFileSync('public/vista-ampla.webp', desktop.toBuffer('image/webp', 86))
  writeFileSync('public/vista-movel.webp', phone.toBuffer('image/webp', 86))
} else {
  const width = 1920,
    height = 1080,
    fps = 30,
    length = DURATION + 3
  const frame = scene(width, height)
  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      width + 'x' + height,
      '-r',
      String(fps),
      '-i',
      'pipe:0',
      '-stream_loop',
      '-1',
      '-i',
      'public/trilha.mp3',
      '-t',
      String(length),
      '-af',
      'afade=t=out:st=' + (length - 2) + ':d=2',
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'fast',
      '-crf',
      '17',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      'LBX_Viagem.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const completed = once(ffmpeg, 'close')
  for (let i = 0; i < length * fps; i++) {
    const clock = i / fps
    const data = frame(clamp(clock - 1, 0, DURATION), clock).data()
    if (!ffmpeg.stdin.write(data)) await once(ffmpeg.stdin, 'drain')
    if (i % (fps * 3) === 0) console.log(clock + ' s')
  }
  ffmpeg.stdin.end()
  const [code] = await completed
  if (code) throw new Error('FFmpeg saiu com código ' + code)
}
