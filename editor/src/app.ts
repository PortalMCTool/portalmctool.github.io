import { html, nothing } from 'lit'
import { customElement, state } from 'lit/decorators.js'
import { keyed } from 'lit/directives/keyed.js'
import { openProject } from './project/archive.ts'
import type { Gui, Options } from './config/config.ts'
import type { Entry, Section } from './catalog/catalog.ts'
import { catalogView, clearFilters, type CatalogView, type Filters } from './catalog/catalog-view.ts'
import { EditorSession } from './config/session.ts'
import { downloadConfig, readConfig } from './project/files.ts'
import { icon } from './ui/icons.ts'
import { EditorElement } from './ui/base.ts'
import { sections } from './catalog/portal-gallery.ts'
import './inspector/portal-inspector.ts'
import './project/portal-start.ts'
import './config/portal-json.ts'
import '../../assets/theme.js'
import logo from '../../assets/logo.png'

const docs = html`<a class="doc row" href="/docs/content/config/" target="_blank" rel="noopener">
  ${icon('book')} Documentation ${icon('external')}</a>`
const message = (e: unknown) => e instanceof Error ? e.message : String(e)

@customElement('portal-editor')
export class PortalEditor extends EditorElement {
  private session = new EditorSession({})
  private filename = ''
  private timeout?: number
  @state() private gallery: CatalogView | undefined
  @state() private selection = -1
  @state() private current?: Entry
  @state() private drawer = false
  @state() private loading = false
  @state() private dragging = false
  @state() private notification = ''
  @state() private draft: 'entry' | 'file' | undefined
  @state() private addingBiome = false
  @state() private newBiomeId = ''

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('keydown', this.key)
    window.addEventListener('beforeunload', this.unload)
    this.addEventListener('dragover', this.drag)
    this.addEventListener('dragleave', this.drag)
    this.addEventListener('drop', this.drag)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    window.removeEventListener('keydown', this.key)
    window.removeEventListener('beforeunload', this.unload)
    this.removeEventListener('dragover', this.drag)
    this.removeEventListener('dragleave', this.drag)
    this.removeEventListener('drop', this.drag)
  }

  private unload = (e: BeforeUnloadEvent) => {
    if (this.session.dirty || this.draft) e.preventDefault()
  }

  private key = (e: KeyboardEvent) => {
    if (!this.gallery || this.draft || this.addingBiome || this.loading) return
    if (e.key === 'Escape') {
      if (this.drawer) this.hideDrawer()
      else if (this.current) this.select(-1)
      return
    }
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase()
      if (key === 's') this.download()
      else if (key === 'z' || key === 'y') this.history(key === 'y' || e.shiftKey)
      else return
      e.preventDefault()
    } else if (e.key === '/' && !this.current) {
      e.preventDefault()
      this.querySelector<HTMLInputElement>('[type=search]')?.focus()
    }
  }

  private drag = (e: DragEvent) => {
    if (!e.dataTransfer?.types.includes('Files')) return
    e.preventDefault()
    if (this.draft || this.loading) return
    if (e.type === 'dragleave' && e.relatedTarget instanceof Node && this.contains(e.relatedTarget)) return
    this.dragging = e.type === 'dragover'
    if (e.type === 'drop') void this.load(e.dataTransfer.files[0])
  }

  private notify(text: string) {
    this.notification = text
    window.clearTimeout(this.timeout)
    this.timeout = window.setTimeout(() => { this.notification = '' }, 5000)
  }

  private async copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      this.notify('Copied to clipboard')
    } catch { this.notify('Select the text and copy it manually.') }
  }

  private pick(config = false) {
    this.hideDrawer()
    this.querySelector<HTMLInputElement>(config ? '#json' : '#project')!.click()
  }

  private choose(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    void this.load(file)
  }

  private async load(file?: File) {
    if (!file || this.loading) return
    const json = /\.json$/i.test(file.name)
    if (json && !this.gallery) return this.notify('Open an exported .portal pack before importing JSON.')
    if (!json && !/\.portal$/i.test(file.name)) return this.notify('Select a .portal file created by Portal export.')
    if (!json && this.session.dirty && !confirm('Discard changes that have not been exported?')) return
    this.loading = true
    try {
      if (json) {
        this.session.applyJSON(await readConfig(file))
        this.notify('Imported ' + file.name + '. Undo to restore the previous config.')
      } else {
        const project = await openProject(file)
        const old = this.gallery?.project
        this.session = new EditorSession(project.config, () => this.changed())
        this.gallery = catalogView(project, this.session.resolve, this.session.config)
        this.filename = file.name
        document.title = project.manifest.pack.name + ' · Portal Editor'
        this.selection = -1
        this.current = undefined
        this.notification = ''
        await old?.close()
      }
    } catch (e) {
      this.notify('Could not open ' + file.name + '. ' + message(e))
    } finally {
      this.loading = false
    }
  }

  // Keep the list and its scroll position stable until the user leaves the inspector.
  private changed() {
    if (this.current) this.requestUpdate()
    else this.refresh()
  }

  private refresh(filters?: Partial<Filters>) {
    const g = this.gallery!
    if (filters) {
      this.selection = -1
      this.current = undefined
      this.drawer = false
    }
    const next = filters ? { ...g.filters, ...filters } : g.filters
    this.gallery = catalogView(g.project, this.session.resolve, this.session.config, next)
  }

  private history(redo: boolean) {
    if (redo) this.session.redo()
    else this.session.undo()
  }

  private download() {
    downloadConfig(this.session.json())
    this.session.markSaved()
    this.notify('Exported portal.json')
  }

  private hideDrawer() { this.drawer = false }

  private openAddBiome() {
    this.newBiomeId = ''
    this.addingBiome = true
    void this.updateComplete.then(() => this.querySelector<HTMLInputElement>('#new-biome-id')?.focus())
  }

  private submitBiome(e: Event) {
    e.preventDefault()
    try {
      const id = this.session.addBiome(this.newBiomeId)
      this.addingBiome = false
      this.refresh({ ...clearFilters, section: 'biomes', tab: 0 })
      const index = this.gallery?.rows.findIndex(row => row.id === id) ?? -1
      if (index >= 0) this.select(index)
    } catch (error) {
      this.notify(message(error))
    }
  }

  private select(index: number) {
    this.selection = index
    this.current = this.gallery?.rows[index]
    if (index < 0) this.refresh()
  }

  private header() {
    const g = this.gallery
    return html`<header class="row">
      ${g ? html`<button class="tool mobile" title="Open sidebar" @click=${() => { this.drawer = true }}>${icon('menu')}</button>` : ''}
      <a class="brand row" href="/"><img src=${logo} alt=""><span>Portal <b>Editor</b></span></a>
      ${g ? html`<span class="divider desktop"></span>
        <button class="pack row desktop" @click=${() => this.pick()} title="Open another pack">${icon('package')}<span>${this.filename}</span>${icon('down')}</button>
        <span class="spacer"></span>
        <portal-theme></portal-theme>
        <button class="tool" title="Undo (Ctrl+Z)" ?disabled=${!this.session.canUndo} @click=${() => this.history(false)}>${icon('undo')}</button>
        <button class="tool" title="Redo (Ctrl+Y)" ?disabled=${!this.session.canRedo} @click=${() => this.history(true)}>${icon('redo')}</button>
        <span class="divider desktop"></span>
        <button class="btn" aria-label="View JSON" @click=${() => { this.draft = 'file' }}>${icon('code')}<span>View JSON</span></button>
        <button class="btn primary" aria-label="Export JSON" @click=${this.download}>${icon('download')}<span>Export JSON</span></button>
      ` : html`<span class="spacer"></span><portal-theme></portal-theme>${docs}`}
    </header>`
  }

  private sidebar(g: CatalogView) {
    const { entries } = g.project
    const counts = { items: entries.items.length, blocks: entries.models.length, fonts: entries.fonts.length, biomes: g.biomeCount }
    return html`
      ${this.drawer ? html`<button class="shade" aria-label="Close sidebar" @click=${this.hideDrawer}></button>` : ''}
      <aside class=${this.drawer ? 'rail shown' : 'rail'}>
        <h3 class="row">Workspace<button class="tool mobile" title="Close" @click=${this.hideDrawer}>${icon('close')}</button></h3>
        <nav>${(Object.keys(sections) as Section[]).map(key => html`
          <button class="nav" aria-pressed=${g.filters.section === key} @click=${() => {
            this.refresh({ ...clearFilters, section: key, tab: 0 })
          }}>${icon(sections[key].icon)}${sections[key].title}<span>${counts[key]}</span></button>`)}
        </nav>
        <h3>${g.filters.section === 'fonts' ? 'Font families' : 'Namespaces'}</h3>
        <div class="groups">
          ${[['', g.total] as const, ...g.groups].map(([name, count]) => html`
            <button class="nav" title=${name || 'All'} aria-pressed=${name === g.filters.group} @click=${() => {
              this.refresh({ group: name })
            }}><i>${name || 'All'}</i><span>${count}</span></button>`)}
        </div>
        <div class="actions">
          <button class="nav" @click=${() => this.pick()}>${icon('folder')} Open pack</button>
          <button class="nav" @click=${() => this.pick(true)}>${icon('upload')} Import JSON</button>
          ${docs}
        </div>
      </aside>`
  }

  private editor(g: CatalogView) {
    const entry = this.current!
    return html`<div class="edit">
      <div class="titlebar row">
        <button class="row text" @click=${() => this.select(-1)}>${icon('back')} ${sections[g.filters.section].title}</button>${icon('next')}
        <h2>${entry.name}</h2><span class="spacer"></span>
        <small>${this.selection + 1} / ${g.rows.length}</small>
        <button class="tool" title="Previous entry" ?disabled=${!this.selection} @click=${() => this.select(this.selection - 1)}>${icon('prev')}</button>
        <button class="tool" title="Next entry" ?disabled=${this.selection + 1 === g.rows.length} @click=${() => this.select(this.selection + 1)}>${icon('next')}</button>
        <button class="btn primary" @click=${() => this.select(-1)}>${icon('tick')} Done</button>
      </div>
      ${keyed(g.rows[this.selection], html`<portal-inspector class="work" .project=${g.project}
        @select-scope=${(e: CustomEvent<Entry>) => { this.current = e.detail }}
        .config=${this.session.config} .entry=${entry} .match=${this.session.resolve(entry)}
        @patch-entry=${(e: CustomEvent<Options>) => this.session.patch(entry, e.detail)}
        @change-gui=${(e: CustomEvent<Partial<Gui>>) => this.session.changeGui(entry, e.detail)}
        @reset-entry=${() => this.session.reset(entry)}
        @edit-json=${() => { this.draft = 'entry' }}></portal-inspector>`)}
    </div>`
  }

  private workspace(g: CatalogView) {
    const { pack, converter_version } = g.project.manifest
    return html`<div class="workspace">
      ${this.sidebar(g)}
      <main>
        <portal-gallery class="catalog" ?inert=${!!this.current} .view=${g}
          @open-entry=${(e: CustomEvent<number>) => this.select(e.detail)}
          @add-biome=${() => this.openAddBiome()}
          @filter-change=${(e: CustomEvent<Partial<Filters>>) => this.refresh(e.detail)}></portal-gallery>
        ${this.current ? this.editor(g) : ''}
      </main>
    </div>
    <footer class="row">
      <span class="row">${icon('package')} ${pack.name}</span>
      <span>Java ${pack.minecraft_version}</span>
      <span class="desktop">Pack format ${pack.pack_format}</span>
      <span class="spacer"></span>
      <span class="desktop">Portal ${converter_version}</span>
      <span class="row">${this.session.dirty ? '● Unsaved changes' : html`${icon('check')} Ready`}</span>
    </footer>`
  }

  protected render() {
    const entry = this.draft === 'entry' ? this.current : undefined
    return html`
      <input id="project" type="file" accept=".portal" hidden @change=${this.choose}>
      <input id="json" type="file" accept=".json" hidden @change=${this.choose}>
      ${this.header()}
      ${this.gallery ? keyed(this.gallery.project, this.workspace(this.gallery)) : html`
        <portal-start class="welcome" role="main" @open-pack=${() => this.pick()}
          @copy-text=${(e: CustomEvent<string>) => this.copy(e.detail)}></portal-start>`}
      ${this.draft ? html`<portal-json .entry=${!!entry} .source=${this.session.json(entry)}
        .apply=${(text: string) => this.session.applyJSON(text, entry)}
        @dismiss=${() => { this.draft = undefined }}
        @copy-text=${(e: CustomEvent<string>) => this.copy(e.detail)}></portal-json>` : nothing}
      ${this.addingBiome ? html`<div class="shade" @click=${() => { this.addingBiome = false }}></div>
        <dialog class="biome-dialog" open @keydown=${(e: KeyboardEvent) => { if (e.key === 'Escape') this.addingBiome = false }}>
          <form @submit=${this.submitBiome}>
            <div class="row"><h3>Add custom biome</h3><span class="spacer"></span>
              <button type="button" class="tool" title="Close" @click=${() => { this.addingBiome = false }}>${icon('close')}</button>
            </div>
            <div class="biome-dialog-body">
              <label class="field">Java biome identifier
                <input id="new-biome-id" type="text" placeholder="my_datapack:crystal_caves" .value=${this.newBiomeId}
                  @input=${(e: Event) => { this.newBiomeId = (e.target as HTMLInputElement).value }}>
              </label>
              <p class="hint">Define overrides for a custom server/datapack biome or a vanilla biome such as <code>minecraft:plains</code>.</p>
            </div>
            <div class="row">
              <span class="spacer"></span>
              <button type="button" class="btn" @click=${() => { this.addingBiome = false }}>Cancel</button>
              <button type="submit" class="btn primary">${icon('plus')} Add biome</button>
            </div>
          </form>
        </dialog>` : nothing}
      ${this.notification ? html`<div class="toast" role="status">${this.notification}</div>` : ''}
      ${this.dragging || this.loading ? html`<div class="overlay">${icon('package')}${this.loading ? 'Opening…' : 'Drop to open'}</div>` : ''}
    `
  }
}
