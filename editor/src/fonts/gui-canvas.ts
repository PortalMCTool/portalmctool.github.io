import { html, type PropertyValues } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import type { Glyph } from '../catalog/catalog.ts'
import type { Gui, Pair } from '../config/config.ts'
import { icon } from '../ui/icons.ts'
import { PackImage } from '../ui/pack-image.ts'

type Drag = { x: number; y: number; start: Pair; pan: boolean }

export function dimensions(rows: number): Pair {
  return [176, 112 + rows * 18]
}

// Classic UI coordinates are measured from the chest panel's top left.
function guides(ctx: CanvasRenderingContext2D, gui: Gui) {
  const [w, h] = dimensions(gui.rows)
  ctx.lineWidth = 0.65
  ctx.strokeStyle = '#e0e5ed'
  ctx.strokeRect(0, 0, w, h)
  ctx.font = '8px monospace'
  ctx.fillStyle = '#f1f2f5'
  ctx.shadowColor = '#111'
  ctx.shadowBlur = 3
  if (!gui.hide_title) ctx.fillText('Chest', 8, 14)
  ctx.fillText('Inventory', 8, h - 84)
  ctx.shadowBlur = 0
  function slots(top: number, rows: number, color: string) {
    ctx.strokeStyle = color
    ctx.fillStyle = color + '16'
    ctx.fillRect(7, top, 162, rows * 18)
    ctx.beginPath()
    for (let i = 0; i <= 9; i++) {
      ctx.moveTo(7 + 18 * i, top)
      ctx.lineTo(7 + 18 * i, top + rows * 18)
    }
    for (let i = 0; i <= rows; i++) {
      ctx.moveTo(7, top + 18 * i)
      ctx.lineTo(169, top + 18 * i)
    }
    ctx.stroke()
    ctx.fillStyle = color
    for (const x of [7, 169]) for (const y of [top, top + rows * 18]) ctx.fillRect(x - 1, y - 1, 2, 2)
  }
  slots(21, gui.rows, '#ff5360')
  slots(h - 80, 3, '#00d0ff')
  slots(h - 23, 1, '#ffc019')
}

@customElement('gui-canvas')
export class GuiCanvas extends PackImage {
  @property({ attribute: false }) glyph!: Glyph
  @property({ attribute: false }) gui!: Gui

  private commit(values: Partial<Gui>) {
    this.emit('gui-change', values)
  }

  private observer = new ResizeObserver(() => this.requestUpdate())
  private showGuides = true
  private texture = false
  private pan = false
  private zoom = 0
  private scale = 1
  private center: Pair = [0, 0]
  private draft?: Pair
  private drag?: Drag

  connectedCallback() {
    super.connectedCallback()
    this.observer.observe(this)
  }

  disconnectedCallback() {
    this.observer.disconnect()
    super.disconnectedCallback()
  }

  private fit() {
    this.zoom = 0
    this.center = [0, 0]
    this.requestUpdate()
  }

  private get preview() { return this.gui.enable && !this.texture }
  private get area(): Pair { return this.preview ? dimensions(this.gui.rows) : this.gui.size }

  protected willUpdate(changed: PropertyValues = new Map()) {
    super.willUpdate()
    const previous = changed.get('gui') as Gui | undefined
    if (changed.has('glyph') || previous && previous.enable !== this.gui.enable) {
      this.texture = false
      this.pan = false
      this.draft = this.drag = undefined
      this.fit()
    }
    const [w, h] = this.area
    const fit = Math.min((this.clientWidth - 48) / w, (this.clientHeight - 138) / h)
    this.scale = this.zoom || (fit >= 1 ? Math.floor(fit) : Math.max(0.01, fit))
  }

  protected updated() {
    const canvas = this.querySelector('canvas')
    if (!canvas || !this.image) return
    const dpr = window.devicePixelRatio
    const { clientWidth: width, clientHeight: height } = canvas
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    const [w, h] = this.area
    const x = Math.round((width - w * this.scale) / 2 + this.center[0])
    const y = Math.round((height - h * this.scale) / 2 + this.center[1])
    ctx.scale(dpr, dpr)
    ctx.translate(x, y)
    ctx.scale(this.scale, this.scale)
    const [dx, dy] = this.preview ? this.draft ?? this.gui.offset : [0, 0]
    ctx.drawImage(this.image, ...this.glyph.region, dx, dy, ...this.gui.size)
    if (this.preview && this.showGuides) guides(ctx, this.gui)
  }

  private start(e: PointerEvent) {
    if (this.drag || !e.isPrimary || e.button !== 0) return
    const pan = !this.preview || this.pan
    this.drag = { pan, x: e.clientX, y: e.clientY, start: pan ? this.center : this.gui.offset }
    const canvas = e.currentTarget as HTMLCanvasElement
    canvas.setPointerCapture(e.pointerId)
    canvas.focus({ preventScroll: true })
  }

  private move(e: PointerEvent) {
    if (!this.drag || !e.isPrimary) return
    const { start, x, y, pan } = this.drag
    const factor = pan ? 1 : this.scale
    const next: Pair = [start[0] + Math.round((e.clientX - x) / factor), start[1] + Math.round((e.clientY - y) / factor)]
    if (pan) this.center = next
    else this.draft = next
    this.requestUpdate()
  }

  private end(e: PointerEvent) {
    if (this.draft && e.type === 'pointerup') this.commit({ offset: this.draft })
    this.drag = this.draft = undefined
    this.requestUpdate()
  }

  private key(e: KeyboardEvent) {
    if (!this.preview) return
    const [x, y] = this.gui.offset
    const step = e.shiftKey ? 10 : 1
    switch (e.key) {
      case 'ArrowUp': this.commit({ offset: [x, y - step] }); break
      case 'ArrowDown': this.commit({ offset: [x, y + step] }); break
      case 'ArrowLeft': this.commit({ offset: [x - step, y] }); break
      case 'ArrowRight': this.commit({ offset: [x + step, y] }); break
      case 'g': this.toggleGuides(); break
      default: return
    }
    e.preventDefault()
  }

  private toggleGuides() {
    this.showGuides = !this.showGuides
    this.requestUpdate()
  }

  private magnify(by: number) {
    this.zoom = Math.min(32, Math.max(0.0625, this.scale * by))
    this.requestUpdate()
  }

  protected render() {
    if (!this.image) return html`<div class="empty">${super.render()}</div>`
    const off = this.draft ?? this.gui.offset
    return html`
      <canvas class=${this.pan || !this.preview ? 'pan' : ''} aria-label="Bitmap preview. Drag or use arrow keys to adjust the GUI offset."
        tabindex="0" @pointerdown=${this.start} @pointermove=${this.move}
        @pointerup=${this.end} @pointercancel=${this.end} @keydown=${this.key}></canvas>
      ${this.gui.enable ? html`<div class="segment view-mode">
        <button aria-pressed=${this.preview} @click=${() => { this.texture = false; this.fit() }}>${icon('eye')} Preview</button>
        <button aria-pressed=${this.texture} @click=${() => { this.texture = true; this.fit() }}>${icon('image')} Texture</button>
      </div>` : ''}
      <div class="toolbar row">
        ${this.preview ? html`
          <button title="Move background" aria-pressed=${!this.pan} @click=${() => { this.pan = false; this.requestUpdate() }}>${icon('pointer')}</button>
          <button title="Pan" aria-pressed=${this.pan} @click=${() => { this.pan = true; this.requestUpdate() }}>${icon('hand')}</button>
          <span class="divider"></span>` : ''}
        <button title="Zoom out" @click=${() => this.magnify(0.5)}>${icon('minus')}</button>
        <button title="Fit to canvas" @click=${this.fit}>${Math.round(this.scale * 100)}%</button>
        <button title="Zoom in" @click=${() => this.magnify(2)}>${icon('plus')}</button>
        <button title="Fit" @click=${this.fit}>${icon('fit')}</button>
        ${this.preview ? html`<span class="divider"></span>
          <button title="Toggle slot guides (G)" aria-pressed=${this.showGuides} @click=${this.toggleGuides}>${icon('grid')}</button>` : ''}
      </div>
      <code class="coords">${this.preview ? `X ${off[0]}   Y ${off[1]}` : this.glyph.region.slice(2).join(' × ') + ' px'}</code>`
  }
}
