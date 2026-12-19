import { html, type PropertyValues } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { biomeFields, biomePreview } from '../biomes/biome-editor.ts'
import { itemEntry, type Entry } from '../catalog/catalog.ts'
import { guiOptions, object, type Gui, type Options, type Match } from '../config/config.ts'
import { fontFields } from '../fonts/font-editor.ts'
import '../fonts/gui-canvas.ts'
import type { Project } from '../project/archive.ts'
import { EditorElement } from '../ui/base.ts'
import { toggle } from '../ui/fields.ts'
import { icon } from '../ui/icons.ts'
import { blockFields, itemFields, modelPreview } from './model-editor.ts'

@customElement('portal-inspector')
export class PortalInspector extends EditorElement {
  @property({ attribute: false }) project!: Project
  @property({ attribute: false }) config!: Options
  @property({ attribute: false }) entry!: Entry
  @property({ attribute: false }) match!: Match
  @state() private legacyPreview = 0
  @state() private previewRows?: number

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed)
    if (changed.has('entry')) {
      this.previewRows = undefined
    }
  }

  protected render() {
    const { project, config, entry, match } = this
    const modern = entry.kind === 'items' && entry.item.type === 'modern'
    const variant = modern ? entry.variant ? entry.item.variants.indexOf(entry.variant) : -1 : this.legacyPreview
    const patch = (values: Options) => this.emit('patch-entry', values)
    const choose = (index: number) => {
      if (modern) this.emit('select-scope', itemEntry(entry.item, index < 0 ? undefined : entry.item.variants[index]))
      else this.legacyPreview = index
    }
    const opts = match.options
    const glyph = entry.kind === 'fonts' ? entry.glyph : undefined
    const baseGui = glyph && guiOptions(glyph, opts)
    const gui = baseGui && baseGui.autoRows && this.previewRows !== undefined
      ? { ...baseGui, rows: this.previewRows } : baseGui
    const commit = (values: Partial<Gui>) => this.emit('change-gui', values)
    const provider = entry.kind === 'items' ? entry.item.variants[variant]?.provider
      : entry.kind === 'states' ? entry.block.provider : undefined
    return html`<div class="stage">
      ${entry.kind === 'fonts'
        ? html`<gui-canvas .images=${project.images} .path=${entry.glyph.texture}
            .glyph=${entry.glyph} .gui=${gui} @gui-change=${(e: CustomEvent<Partial<Gui>>) => commit(e.detail)}></gui-canvas>`
        : entry.kind === 'biomes' ? biomePreview(entry, opts)
        : modelPreview(project, entry, variant, choose)}
    </div>
    <aside class="inspector">
      <div class="side-head row"><h3>Properties</h3>
        <button class="tool" title="Reset entry" ?disabled=${!match.exact} @click=${() => this.emit('reset-entry')}>${icon('reset')}</button>
      </div>
      <section>
        ${modern && entry.item.variants.length ? html`<div class="scope">
          <b>${entry.variant ? 'Editing this model' : 'Editing entire item'}</b>
          <code>${entry.id}</code>
          ${entry.variant ? html`<button class="text" @click=${() => choose(-1)}>${icon('back')} Entire item</button>`
            : html`<p>Select a variant to edit just that model.</p>`}
        </div>` : ''}
        ${match.shadow ? html`<p class="warn">Model rule <code>${match.shadow}</code> takes priority over this state.</p>` : ''}
        ${!match.exact && match.rule ? html`<p class="hint">Matches <code>${match.rule}</code>. Editing creates an exact override.</p>` : ''}
        ${gui ? toggle('Use as GUI background', gui.enable, enable => commit({ enable })) : ''}
        ${gui?.autoDetected && !match.exact ? html`<p class="hint">Auto-detected as a chest GUI background.</p>` : ''}
        ${toggle('Exclude', !!opts.exclude || !!gui?.enable, exclude => patch({ exclude }), gui?.enable)}
        ${gui?.enable ? html`<p class="hint">GUI backgrounds are excluded from the bitmap font.</p>` : ''}
      </section>
      ${entry.kind === 'items' ? itemFields(entry.item, opts, object(config.items ?? {}), patch, !!entry.variant)
        : entry.kind === 'biomes' ? biomeFields(entry.biome, opts, patch)
        : entry.kind === 'fonts' && gui ? fontFields(entry, gui, commit, rows => { this.previewRows = rows })
        : blockFields(opts, patch)}
      <section>
        <button class="btn full" @click=${() => this.emit('edit-json')}>${icon('braces')} Entry JSON</button>
        ${provider ? html`<details><summary>Provider defaults</summary><pre>${JSON.stringify(provider, null, 2)}</pre></details>` : ''}
      </section>
    </aside>`
  }
}
