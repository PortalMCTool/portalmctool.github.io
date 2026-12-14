import { html, nothing } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { EditorElement } from './base.ts'
import { live } from 'lit/directives/live.js'
import { virtualize } from '@lit-labs/virtualizer/virtualize.js'
import type { Project } from '../archive.ts'
import { dimensions } from './gui-canvas.ts'
import { itemEntry, type Entry, type Item } from '../catalog.ts'
import { guiOptions, object, type Gui, type Options, type Match, type Pair } from '../config.ts'
import { icon } from '../icons.ts'

type Update = (patch: Options) => void
type ButtonChange = (value: boolean) => void

function toggle(name: string, on: boolean, change: ButtonChange, locked = false) {
  return html`<label class="toggle">${name}
    <input type="checkbox" role="switch" .checked=${live(on)} ?disabled=${locked}
      @change=${(e: Event) => change((e.target as HTMLInputElement).checked)}>
  </label>`
}

function field(label: string, value: unknown, placeholder: string, change: (value?: string) => void) {
  return html`<label class="field">${label}<input type="text" placeholder=${placeholder} .value=${live(String(value ?? ''))}
    @change=${(e: Event) => change((e.target as HTMLInputElement).value || undefined)}></label>`
}

function select(label: string, value: unknown, choices: string[], change: (value: string) => void, inherit?: string) {
  const current = String(value ?? '')
  if (current && !choices.includes(current)) choices = [current, ...choices]
  return html`<label class="field">${label}
    <span class="select"><select @change=${(e: Event) => change((e.target as HTMLSelectElement).value)}>
      ${inherit ? html`<option value="" .selected=${live(!current)}>${inherit}</option>` : nothing}
      ${choices.map(v => html`<option value=${v} .selected=${live(v === current)}>${v}</option>`)}
    </select>${icon('down')}</span></label>`
}

function itemFields(item: Item, opts: Options, defaults: Options, patch: Update, scoped: boolean) {
  const name = opts.display_name
  return html`
    <section>
      <h3>Mapping</h3>
      ${scoped ? html`<p class="hint">Base item is set on the entire item.</p>`
        : item.type === 'modern' ? field('Base item', opts.base_item, String(item.base_item ?? defaults.base_item ?? 'paper'),
        base_item => patch({ base_item })) : html`<p>Base item <code>${item.base_item ?? item.id}</code> · CMD ${item.custom_model_data}</p>`}
      ${typeof name === 'object' ? html`<p>Edit the display name component in Entry JSON.</p>`
        : field('Display name', name, 'Use default', display_name => patch({ display_name }))}
      ${select('Allow offhand', opts.allow_offhand, ['true', 'false'],
        v => patch({ allow_offhand: v ? v === 'true' : undefined }), `Inherit (${defaults.allow_offhand ?? 'Geyser'})`)}
    </section>
    <section>
      <h3>Creative menu</h3>
      ${select('Category', opts.creative_category, ['none', 'construction', 'nature', 'equipment', 'items'],
        v => patch({ creative_category: v || undefined }), 'Default')}
      ${field('Group', opts.creative_group, 'itemGroup.name.sword', creative_group => patch({ creative_group }))}
    </section>
    <section class="hint">Use Entry JSON for equipment, text components and custom components.</section>`
}

function blockFields(opts: Options, patch: Update) {
  return html`<section>
    <h3>Rendering</h3>
    ${select('Light emission', opts.light_emission, Array.from({ length: 16 }, (_, i) => String(i)),
      v => patch({ light_emission: v ? Number(v) : undefined }), 'Default')}
    ${select('Render method', opts.render_method, ['opaque', 'alpha_test', 'alpha_test_single_sided', 'blend', 'double_sided'],
      v => patch({ render_method: v || undefined }), 'Auto from texture')}
  </section>`
}

function vector(title: string, axes: string[], pair: Pair, change: (next: Pair) => void, min: number) {
  return html`<div class="field">${title}
    <div class="pair">${axes.map((axis, i) => html`<label>
      <b>${axis}</b><input aria-label=${title + ' ' + axis} type="number" step="1" min=${min} .value=${live(String(pair[i]))}
        @change=${(e: Event) => {
          const input = e.target as HTMLInputElement
          if (!input.value || !input.validity.valid) { input.value = String(pair[i]); return }
          const next: Pair = [...pair]
          next[i] = input.valueAsNumber
          change(next)
        }}>
    </label>`)}</div>
  </div>`
}

function guiFields(gui: Gui, commit: (v: Partial<Gui>) => void) {
  return html`<section>
    <h3 class="row">Classic layout <code>${dimensions(gui.rows).join(' × ')}</code></h3>
    ${select('Chest rows', gui.rows, ['1','2','3','4','5','6'], rows => commit({ rows: Number(rows) }))}
    ${vector('Offset', ['X','Y'], gui.offset, offset => commit({ offset }), -32768)}
    ${vector('Size', ['W','H'], gui.size, size => commit({ size }), 1)}
    <p class="hint">Drag the image or use arrow keys to shift it by 1 px from the panel’s top left. Hold Shift for 10 px.</p>
    ${toggle('Hide container title', gui.hide_title, hide_title => commit({ hide_title }))}
    <button class="text" @click=${() => commit({ offset: [0, 0], size: dimensions(gui.rows) })}>${icon('fit')} Fit background to panel</button>
  </section>`
}

function modelPreview(project: Project, entry: Exclude<Entry, { kind: 'fonts' }>, variant: number, choose: (v: number) => void) {
  const item = entry.kind === 'items' ? entry.item : null
  const variants = item?.variants ?? []
  return html`<div class="model">
    <div class="model-stage">
      <pack-image .images=${project.images} .path=${variants[variant]?.icon ?? entry.icon}></pack-image>
    </div>
    <div class="details">
      <h2>${entry.name}</h2><code>${item?.id ?? entry.id}</code>
      ${entry.kind === 'items' ? html`
        ${variants.length ? html`
          <h3 class="row">Variants · ${variants.length}
            ${item?.type === 'modern' ? html`<button class="text" @click=${() => choose(-1)}
              aria-pressed=${variant < 0}>${icon('box')} Entire item</button>` : ''}
          </h3>
          <div class="variants" style=${`height:${Math.min(184, variants.length * 64)}px`}>${virtualize({
            scroller: true, items: variants,
            renderItem: (v, i) => html`<button class="variant" aria-pressed=${variant === i} @click=${() => choose(i)}>
              <pack-image .images=${project.images} .path=${v.icon}></pack-image>
              <code>${v.model}${v.gui_model ? ' · GUI ' + v.gui_model : ''}</code>
            </button>`,
          })}</div>` : ''}
      ` : entry.kind === 'models' ? html`<p>Used by ${entry.count} block state(s).</p>`
        : html`<h3>Model parts</h3>${entry.block.parts.map(p => html`<p><code>${p.model}</code> · X ${p.x}° · Y ${p.y}°</p>`) }`}
    </div>
  </div>`
}

@customElement('portal-inspector')
export class PortalInspector extends EditorElement {
  @property({ attribute: false }) project!: Project
  @property({ attribute: false }) config!: Options
  @property({ attribute: false }) entry!: Entry
  @property({ attribute: false }) match!: Match
  @state() private legacyPreview = 0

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
    const gui = glyph && guiOptions(glyph, opts)
    const commit = (values: Partial<Gui>) => this.emit('change-gui', values)
    const provider = entry.kind === 'items' ? entry.item.variants[variant]?.provider
      : entry.kind === 'states' ? entry.block.provider : undefined
    return html`<div class="stage">
      ${entry.kind === 'fonts'
        ? html`<gui-canvas .images=${project.images} .path=${entry.glyph.texture}
            .glyph=${entry.glyph} .gui=${gui} @gui-change=${(e: CustomEvent<Partial<Gui>>) => commit(e.detail)}></gui-canvas>`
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
        ${toggle('Exclude', !!opts.exclude, exclude => patch({ exclude }), gui?.enable)}
        ${gui?.enable ? html`<p class="hint">GUI backgrounds are excluded from the bitmap font.</p>` : ''}
      </section>
      ${entry.kind === 'items' ? itemFields(entry.item, opts, object(config.items ?? {}), patch, !!entry.variant)
        : entry.kind === 'fonts' && gui ? html`
          ${gui.enable ? guiFields(gui, commit) : ''}
          <section>
            <h3>Source glyph</h3>
            <code>${entry.glyph.font} · ${entry.name}</code>
            <p>Height ${entry.glyph.height} · Ascent ${entry.glyph.ascent}</p>
            <p>Bitmap cell <code>${entry.glyph.region.join(', ')}</code></p>
            ${entry.count > 1 ? html`<p class="hint">This character appears in ${entry.count} fonts. Edits apply only to
              <code>${entry.glyph.font}</code>. Shared GUI markers require font remapping.</p>` : ''}
            <p class="hint">Use this character in the chest title to select its Classic background. Match the row count to the menu.</p>
          </section>` : blockFields(opts, patch)}
      <section>
        <button class="btn full" @click=${() => this.emit('edit-json')}>${icon('braces')} Entry JSON</button>
        ${provider ? html`<details><summary>Provider defaults</summary><pre>${JSON.stringify(provider, null, 2)}</pre></details>` : ''}
      </section>
    </aside>`
  }
}
