import { html, type PropertyValues } from 'lit'
import { virtualize } from '@lit-labs/virtualizer/virtualize.js'
import { grid } from '@lit-labs/virtualizer/layouts/grid.js'
import { customElement, property, state } from 'lit/decorators.js'
import { EditorElement } from '../ui/base.ts'
import { biomePalette } from '../biomes/biome-visuals.ts'
import type { Entry } from './catalog.ts'
import { clearFilters, type CatalogView, type Filters } from './catalog-view.ts'
import { icon, type Icon } from '../ui/icons.ts'
import '../biomes/biome-scene.ts'
import '../ui/pack-image.ts'

export const sections = {
  items: { title: 'Items', icon: 'box', tabs: ['All', 'Modern', 'Legacy', 'Variants'], sizes: [110, 148, 188] },
  blocks: { title: 'Blocks', icon: 'blocks', tabs: ['Models', 'States'], sizes: [130, 170, 216] },
  fonts: { title: 'Fonts', icon: 'font', tabs: ['All', 'Bitmap', 'GUI'], sizes: [150, 204, 260] },
  biomes: { title: 'Biomes', icon: 'biomes', tabs: ['All', 'Discovered', 'Standalone'], sizes: [148, 188, 232] },
} as const

@customElement('portal-gallery')
export class PortalGallery extends EditorElement {
  @property({ attribute: false }) view!: CatalogView
  @state() private scale = { items: 1, blocks: 1, fonts: 1, biomes: 1 }

  protected willUpdate(changes: PropertyValues<this>) {
    const previous = changes.get('view')
    if (previous && previous.filters !== this.view.filters) {
      const grid = this.querySelector('.tiles')
      if (grid) grid.scrollTop = 0
    }
  }

  private change(filters: Partial<Filters>) {
    this.emit('filter-change', filters)
  }

  private choice(symbol: Icon, key: 'filter' | 'order', choices: string[]) {
    return html`<label class="select">
      ${icon(symbol)}<select aria-label=${key === 'filter' ? 'Filter by status' : 'Sort order'}
        @change=${(e: Event) => { this.change({ [key]: (e.target as HTMLSelectElement).value }) }}>
        ${choices.map(value => html`<option .selected=${value === this.view.filters[key]}>${value}</option>`)}
      </select>${icon('down')}
    </label>`
  }

  private card(entry: Entry, i: number) {
    const state = this.view.statusOf(entry)
    const badge = state === 'GUI' ? 'GUI' : state === 'Excluded' ? icon('excluded')
      : state === 'Configured' ? icon('edit') : ''
    const scoped = entry.kind === 'items' && entry.variant
    const title = scoped ? entry.item.id + ' · ' + entry.id : entry.id
    return html`<button class="tile" title=${title + ' · ' + state} @click=${() => this.emit('open-entry', i)}>
      ${entry.kind === 'biomes'
        ? html`<biome-scene thumbnail class="biome-thumb"
            .palette=${biomePalette(entry.biome, this.view.resolve(entry).options)}></biome-scene>`
        : html`<pack-image .images=${this.view.project.images} .path=${entry.icon}></pack-image>`}
      ${badge ? html`<span class=${'badge ' + state} aria-label=${state}>${badge}</span>` : ''}
      <strong>${entry.name}</strong>
      <small>${entry.subtitle}</small>
    </button>`
  }

  protected render() {
    const { rows, filters: { section, tab, query }, total } = this.view
    const { scale } = this
    const { title, tabs, sizes } = sections[section]
    const width = sizes[scale[section]]
    const height = section === 'fonts' || section === 'biomes' ? Math.round(width * 0.68 + 56) : width + 24
    return html`<div class="titlebar row">
      <h1>${title}</h1><span class="count">${rows.length.toLocaleString()}</span>
      ${section === 'biomes' ? html`<button class="btn" @click=${() => this.emit('add-biome')}>
        ${icon('plus')}<span>Add biome</span></button>` : ''}
      <div class="segment">${tabs.map((label, i) => html`<button aria-pressed=${i === tab}
        @click=${() => this.change({ ...clearFilters, tab: i })}>${label}</button>`)}</div>
    </div>
    <div class="tools row">
      <label class="search">${icon('search')}
        <input type="search" placeholder=${`Search ${section} by name or ID`} aria-label="Search" .value=${query}
          @input=${(e: Event) => { this.change({ query: (e.target as HTMLInputElement).value }) }}>
        <kbd>/</kbd>
      </label>
      ${this.choice('filter', 'filter', ['All statuses', 'Configured', 'Default', 'Excluded'])}
      ${this.choice('sort', 'order', ['Pack order', 'Name A–Z', 'Name Z–A'])}
      <div class="segment scale">${(['dense', 'grid', 'layout'] as const).map((name, i) => html`
        <button title=${['Compact grid', 'Medium grid', 'Large grid'][i]} aria-pressed=${scale[section] === i}
          @click=${() => { this.scale = { ...scale, [section]: i } }}>${icon(name)}</button>`)}</div>
    </div>
    ${rows.length ? html`<div class="tiles" aria-label=${title}>${virtualize({
      // A filter may shrink the data before the virtualizer publishes its next visible range.
      scroller: true, items: rows, keyFunction: (entry, index) => entry ?? index,
      layout: grid({ itemSize: { width: `${width}px`, height: `${height}px` },
        flex: { preserve: 'height' }, gap: '12px', padding: '1px 2px 20px 1px' }),
      renderItem: (entry, index) => entry ? this.card(entry, index) : html``,
    })}</div>` : html`<div class="empty">${icon(section === 'biomes' ? 'biomes' : 'search')}
      <h2>${total ? 'No matches' : `No ${section} in this pack`}</h2>
      ${section === 'biomes' && !total ? html`<p>Run <code>/portal export</code> on your Paper server (or pass <code>--datapack</code> on the CLI) to include active custom biomes, or define one directly.</p>
        <button class="btn primary" @click=${() => this.emit('add-biome')}>${icon('plus')} Add custom biome</button>` : ''}
      ${total ? html`<button class="btn" @click=${() => this.change(clearFilters)}>Clear filters</button>` : ''}
    </div>`}`
  }
}
