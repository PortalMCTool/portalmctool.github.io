import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { EditorElement } from './base.ts'
import type { Project } from '../project/archive.ts'
import { icon } from './icons.ts'

@customElement('pack-image')
export class PackImage extends EditorElement {
  @property({ attribute: false }) images!: Project['images']
  @property({ attribute: false }) path!: string
  private active?: { images: Project['images']; path: string }
  @state() protected image: HTMLImageElement | undefined
  @state() private failed = false

  connectedCallback() {
    super.connectedCallback()
    this.requestUpdate()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this.release()
  }

  private release() {
    this.active?.images.release(this.active.path)
    this.active = undefined
    this.image = undefined
  }

  protected willUpdate() {
    if (!this.isConnected || (this.active?.images === this.images && this.active?.path === this.path)) return
    this.release()
    this.failed = false
    const ref = this.active = { images: this.images, path: this.path }
    this.images.acquire(this.path).then(async url => {
      if (this.active !== ref) return
      const img = new Image()
      img.alt = ''
      img.src = url
      await img.decode()
      if (this.active === ref) {
        this.image = img
      }
    }).catch(() => {
      if (this.active === ref) {
        this.failed = true
      }
    })
  }

  protected render() {
    return this.failed ? html`<span title="Image unavailable">${icon('image')}</span>` : this.image ?? nothing
  }
}
