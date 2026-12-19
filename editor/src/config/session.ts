import { biomeEntry, type Entry } from '../catalog/catalog.ts'
import { fontOptions, guiOptions, normalizeBiomeId, object, parseConfig, resolver, write, type Gui, type Options } from './config.ts'

interface Snapshot {
  config: Options
  // An enabled GUI forces exclude=true. Keep the user's earlier choice for undo and disable.
  exclusions: ReadonlyMap<string, unknown>
}

export const pretty = (value: unknown) => JSON.stringify(value, null, 2)

export class EditorSession {
  private current: Snapshot
  private saved: Options
  private previous: Snapshot[] = []
  private next: Snapshot[] = []
  private changed: () => void
  resolve: ReturnType<typeof resolver>

  constructor(config: Options, changed: () => void = () => {}) {
    this.current = { config, exclusions: new Map() }
    this.saved = config
    this.resolve = resolver(config)
    this.changed = changed
  }

  get config() { return this.current.config }
  get dirty() { return this.config !== this.saved }
  get canUndo() { return !!this.previous.length }
  get canRedo() { return !!this.next.length }

  private apply(snapshot: Snapshot) {
    this.current = snapshot
    this.resolve = resolver(snapshot.config)
    this.changed()
  }

  private commit(config: Options, exclusions = this.current.exclusions) {
    this.previous.push(this.current)
    if (this.previous.length > 80) this.previous.shift()
    this.next = []
    this.apply({ config, exclusions })
  }

  private step(from: Snapshot[], to: Snapshot[]) {
    const snapshot = from.pop()
    if (!snapshot) return
    to.push(this.current)
    this.apply(snapshot)
  }

  undo() { this.step(this.previous, this.next) }
  redo() { this.step(this.next, this.previous) }
  markSaved() { this.saved = this.config }

  json(entry?: Entry) {
    return pretty(entry ? this.resolve(entry).options : this.config)
  }

  applyJSON(source: string, entry?: Entry) {
    if (entry) {
      const options = object(JSON.parse(source))
      if (entry.kind === 'items' && entry.variant && 'base_item' in options) {
        throw Error('Set base_item on the entire item.')
      }
      if (pretty(options) !== this.json(entry)) this.edit(entry, options, true)
    } else {
      const config = parseConfig(source)
      if (pretty(config) !== this.json()) this.commit(config, new Map())
    }
  }

  reset(entry: Entry) {
    const match = this.resolve(entry)
    if (!match.exact) return
    const exclusions = new Map(this.current.exclusions)
    if (entry.kind === 'fonts') exclusions.delete(JSON.stringify(match.path))
    this.commit(write(this.config, match.path), exclusions)
  }

  changeGui(entry: Entry, values: Partial<Gui>) {
    if (entry.kind !== 'fonts') return
    const { options, path } = this.resolve(entry)
    const gui = guiOptions(entry.glyph, options)
    const raw = { ...object(options.gui ?? {}) }
    const enable = values.enable ?? gui.enable
    raw.enable = enable
    if (enable) {
      if (values.autoRows === true) delete raw.rows
      else if (values.rows !== undefined || values.autoRows === false) raw.rows = values.rows ?? gui.rows

      if (values.autoOffset === true) delete raw.offset
      else if (values.offset !== undefined || values.autoOffset === false) raw.offset = values.offset ?? gui.offset

      if (values.size !== undefined || !('size' in raw)) raw.size = values.size ?? gui.size
      if (values.hide_title !== undefined || !('hide_title' in raw)) raw.hide_title = values.hide_title ?? gui.hide_title
    }
    if (gui.enable === enable) {
      this.edit(entry, { gui: raw, ...(enable ? { exclude: true } : {}) }, false)
      return
    }
    const exclusions = new Map(this.current.exclusions)
    const key = JSON.stringify(path)
    let exclude: unknown
    if (enable) {
      exclusions.set(key, options.exclude)
      exclude = true
    } else {
      exclude = exclusions.has(key) ? exclusions.get(key) : (gui.autoDetected ? undefined : options.exclude)
      exclusions.delete(key)
    }
    this.edit(entry, { gui: raw, exclude }, false, exclusions)
  }

  patch(entry: Entry, values: Options) {
    this.edit(entry, values, false)
  }

  addBiome(rawId: string) {
    const id = normalizeBiomeId(rawId)
    if (!id) throw Error('Enter a valid biome ID such as namespace:biome_name.')
    const match = this.resolve(biomeEntry({ id, standalone: true }))
    if (!match.exact) this.commit(write(this.config, ['biomes', id], {}))
    return id
  }

  private edit(entry: Entry, values: Options, replace: boolean, exclusions = this.current.exclusions) {
    const match = this.resolve(entry)
    const options = replace ? { ...values } : { ...match.options, ...values }
    for (const key of Object.keys(options)) if (options[key] === undefined) delete options[key]
    const result = entry.kind === 'fonts' ? fontOptions(options) : options
    if (pretty(match.exact) !== pretty(result)) this.commit(write(this.config, match.path, result), exclusions)
  }
}
