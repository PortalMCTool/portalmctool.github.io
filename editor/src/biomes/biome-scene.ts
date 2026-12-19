import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { createBiomeRenderer, type BiomePalette } from './biome-visuals.ts'
import sceneUrl from '../../assets/biome-scene.png'
import { unprefix } from '../catalog/catalog.ts'
import { EditorElement } from '../ui/base.ts'

function sample(image: HTMLImageElement, scale: number) {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth / scale
  canvas.height = image.naturalHeight / scale
  const ctx = canvas.getContext('2d')!
  // Interpolation would blend adjacent material IDs.
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const map = ctx.getImageData(0, 0, canvas.width, canvas.height)
  // putImageData copies synchronously, so all tiles can reuse one output buffer.
  const frame = ctx.createImageData(map.width, map.height)
  return { frame, draw: createBiomeRenderer(map.data, frame.data) }
}

// Decode once, deferring the large index until the inspector actually opens.
async function loadScene() {
  const image = new Image()
  image.src = sceneUrl
  await image.decode()
  let full: ReturnType<typeof sample> | undefined
  return {
    thumb: sample(image, 3),
    get full() { return full ??= sample(image, 1) },
  }
}

let scene: ReturnType<typeof loadScene> | undefined

const particleColors: Record<string, string> = {
  ash: '#403c42', white_ash: '#ffffff', red_spores: '#ff513a', blue_spores: '#36f2fa',
}

@customElement('biome-scene')
export class BiomeScene extends EditorElement {
  // Gallery layout and unrelated edits can pass a fresh but identical palette.
  @property({ attribute: false, hasChanged: (a, b) => JSON.stringify(a) !== JSON.stringify(b) })
  palette!: BiomePalette
  @property({ type: Boolean }) thumbnail = false
  @state() private maps?: Awaited<ReturnType<typeof loadScene>>

  connectedCallback() {
    super.connectedCallback()
    scene ??= loadScene()
    scene.then(maps => { this.maps = maps }).catch(() => { scene = undefined })
  }

  protected render() {
    const p = this.palette
    return html`<canvas aria-hidden="true" title=${p.precipitation?.type ?? nothing} style=${this.maps ? '' :
      `background:linear-gradient(${p.sky},${p.fog} 50%,${p.grass} 50% 75%,${p.water} 75%)`}></canvas>`
  }

  protected updated() {
    if (!this.maps || !this.isConnected) return
    const { frame, draw } = this.thumbnail ? this.maps.thumb : this.maps.full
    const { width, height } = frame
    const canvas = this.querySelector('canvas')!
    const ctx = canvas.getContext('2d')!
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    draw(this.palette)
    ctx.putImageData(frame, 0, 0)

    // Stable positions keep particles still while the user adjusts colors.
    const particles = this.palette.precipitation
    if (!particles || !(particles.density > 0)) return
    const count = Math.min(240, Math.ceil(110 * Math.sqrt(particles.density)))
    ctx.fillStyle = particleColors[unprefix(particles.type)] ?? '#ffffff'
    for (let i = 1; i <= count; i++) {
      const size = Math.ceil((2 + i % 4) * width / 768)
      ctx.globalAlpha = 0.45 + (i % 5) * 0.12
      ctx.fillRect(Math.floor((i * 0.754878 % 1) * width), Math.floor((i * 0.56984 % 1) * height), size, size)
    }
  }
}
