import { html } from 'lit'
import { live } from 'lit/directives/live.js'
import type { Entry } from '../catalog/catalog.ts'
import type { Gui, Pair } from '../config/config.ts'
import { select, toggle } from '../ui/fields.ts'
import { icon } from '../ui/icons.ts'
import { dimensions } from './gui-canvas.ts'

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

export function fontFields(entry: Extract<Entry, { kind: 'fonts' }>, gui: Gui, commit: (v: Partial<Gui>) => void) {
  return html`
    ${gui.enable ? guiFields(gui, commit) : ''}
    <section>
      <h3>Source glyph</h3>
      <code>${entry.glyph.font} · ${entry.name}</code>
      <p>Height ${entry.glyph.height} · Ascent ${entry.glyph.ascent}</p>
      <p>Bitmap cell <code>${entry.glyph.region.join(', ')}</code></p>
      ${entry.count > 1 ? html`<p class="hint">This character appears in ${entry.count} fonts. Edits apply only to
        <code>${entry.glyph.font}</code>. Shared GUI markers require font remapping.</p>` : ''}
      <p class="hint">Use this character in the chest title to select its Classic background. Match the row count to the menu.</p>
    </section>`
}
