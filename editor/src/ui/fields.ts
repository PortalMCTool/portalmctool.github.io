import { html, nothing } from 'lit'
import { live } from 'lit/directives/live.js'
import { icon } from './icons.ts'

type ButtonChange = (value: boolean) => void

export function toggle(name: string, on: boolean, change: ButtonChange, locked = false) {
  return html`<label class="toggle">${name}
    <input type="checkbox" role="switch" .checked=${live(on)} ?disabled=${locked}
      @change=${(e: Event) => change((e.target as HTMLInputElement).checked)}>
  </label>`
}

export function field(label: string, value: unknown, placeholder: string, change: (value?: string) => void) {
  return html`<label class="field">${label}<input type="text" placeholder=${placeholder} .value=${live(String(value ?? ''))}
    @change=${(e: Event) => change((e.target as HTMLInputElement).value || undefined)}></label>`
}

export function select(label: string, value: unknown, choices: string[], change: (value: string) => void, inherit?: string) {
  const current = String(value ?? '')
  if (current && !choices.includes(current)) choices = [current, ...choices]
  return html`<label class="field">${label}
    <span class="select"><select @change=${(e: Event) => change((e.target as HTMLSelectElement).value)}>
      ${inherit ? html`<option value="" .selected=${live(!current)}>${inherit}</option>` : nothing}
      ${choices.map(v => html`<option value=${v} .selected=${live(v === current)}>${v}</option>`)}
    </select>${icon('down')}</span></label>`
}

export function numberField(label: string, value: unknown, placeholder: string, min: number, max: number | undefined, step: number, change: (value?: number) => void) {
  return html`<label class="field">${label}
    <input type="number" min=${min} max=${max ?? nothing} step=${step} placeholder=${placeholder}
      .value=${live(typeof value === 'number' ? String(value) : '')}
      @change=${(e: Event) => {
        const input = e.target as HTMLInputElement
        if (!input.value.trim()) { change(undefined); return }
        const n = Number(input.value)
        if (!Number.isFinite(n) || n < min || (max !== undefined && n > max)) {
          input.value = typeof value === 'number' ? String(value) : ''
          return
        }
        change(n)
      }}>
  </label>`
}
