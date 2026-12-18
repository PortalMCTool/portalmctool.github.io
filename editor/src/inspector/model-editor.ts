import { html } from 'lit'
import { virtualize } from '@lit-labs/virtualizer/virtualize.js'
import type { Entry, Item } from '../catalog/catalog.ts'
import type { Options, UpdateOptions } from '../config/config.ts'
import type { Project } from '../project/archive.ts'
import { field, select } from '../ui/fields.ts'
import { icon } from '../ui/icons.ts'
import '../ui/pack-image.ts'

export function itemFields(item: Item, opts: Options, defaults: Options, patch: UpdateOptions, scoped: boolean) {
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

export function blockFields(opts: Options, patch: UpdateOptions) {
  return html`<section>
    <h3>Rendering</h3>
    ${select('Light emission', opts.light_emission, Array.from({ length: 16 }, (_, i) => String(i)),
      v => patch({ light_emission: v ? Number(v) : undefined }), 'Default')}
    ${select('Render method', opts.render_method, ['opaque', 'alpha_test', 'alpha_test_single_sided', 'blend', 'double_sided'],
      v => patch({ render_method: v || undefined }), 'Auto from texture')}
  </section>`
}

export function modelPreview(project: Project, entry: Exclude<Entry, { kind: 'fonts' | 'biomes' }>, variant: number, choose: (v: number) => void) {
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
