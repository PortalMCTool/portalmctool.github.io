import { LitElement } from 'lit'

// The editor shares its theme and layout rules through a single stylesheet.
export abstract class EditorElement extends LitElement {
  protected createRenderRoot() { return this }

  protected emit<T>(name: string, detail?: T) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }))
  }
}
