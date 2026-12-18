import { html } from 'lit'
import { customElement, state } from 'lit/decorators.js'
import { EditorElement } from '../ui/base.ts'
import { icon } from '../ui/icons.ts'
import block from '../../../assets/blocks.webp'
import item from '../../../assets/items.webp'
import font from '../../../assets/fonts.webp'

const commands = {
  Plugin: '/portal export pack.zip',
  Windows: '.\\gradlew.bat :core:exportPack --args="pack.zip"',
  'Linux / macOS': './gradlew :core:exportPack --args="pack.zip"',
}

@customElement('portal-start')
export class PortalStart extends EditorElement {
  @state() private platform: keyof typeof commands = 'Plugin'

  protected render() {
    const cmd = commands[this.platform]
    return html`
      <div class="start">
        <div class="dropzone">
          <div class="art" aria-hidden="true">
            <span><img src=${item} alt=""></span>
            <span><img src=${block} alt=""></span>
            <span><img src=${font} alt=""></span>
          </div>
          <h1>Open a Portal pack</h1>
          <p>Drop a <code>.portal</code> file here to edit items, blocks and fonts.</p>
          <button class="btn primary" @click=${() => this.emit('open-pack')}>${icon('folder')} Browse files</button>
          <span class="privacy row">${icon('lock')} Your files stay in this browser</span>
        </div>
        <section class="help">
          <div class="row"><h2>Create a .portal file</h2>
            <div class="segment">${(Object.keys(commands) as (keyof typeof commands)[]).map(key => html`
              <button aria-pressed=${this.platform === key}
                @click=${() => { this.platform = key }}>${key}</button>`)}</div>
          </div>
          <div class="command row"><code>${cmd}</code>
            <button class="tool" title="Copy command" @click=${() => this.emit('copy-text', cmd)}>${icon('copy')}</button></div>
          <p>${this.platform === 'Plugin' ? 'Find pack.portal in plugins/Portal/export/.' : 'Find pack.portal in output_test/export/.'}
            <a class="text" target="_blank" rel="noopener" href=${this.platform === 'Plugin' ? '/docs/plugin/usage/#portal-export' : '/docs/manual/command-line/#editor-archive'}>Export guide ${icon('external')}</a></p>
        </section>
      </div>
    `
  }
}
