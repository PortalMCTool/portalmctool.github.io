import { html } from 'lit'
import { customElement, property, state, query } from 'lit/decorators.js'
import { EditorElement } from '../ui/base.ts'
import { icon } from '../ui/icons.ts'

@customElement('portal-json')
export class PortalJson extends EditorElement {
  @property({ attribute: false }) source!: string
  @property({ attribute: false }) apply!: (text: string) => void
  @property({ type: Boolean }) entry = false
  @query('dialog') dialog!: HTMLDialogElement
  @query('textarea') input!: HTMLTextAreaElement
  @state() private error = ''

  protected firstUpdated() { this.dialog.showModal() }

  private submit() {
    try {
      this.apply(this.input.value)
      this.dialog.close()
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e)
    }
  }

  protected render() {
    return html`<dialog @close=${() => this.emit('dismiss')}>
      <div class="row"><h2>${this.entry ? 'Entry JSON' : 'portal.json'}</h2>
        <span class="spacer"></span>
        <button class="tool" title="Copy JSON" @click=${() => this.emit('copy-text', this.input.value)}>${icon('copy')}</button>
        <button class="tool" title="Close" @click=${() => this.dialog.close()}>${icon('close')}</button>
      </div>
      <textarea spellcheck="false" aria-label="JSON" .value=${this.source}></textarea>
      <div class="row"><p class="warn">${this.error}</p><span class="spacer"></span>
        <button class="btn primary" @click=${this.submit}>${icon('tick')} Apply changes</button></div>
    </dialog>`
  }
}
