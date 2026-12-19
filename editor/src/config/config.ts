import { biomeEntry, unprefix, type Entry, type Glyph } from '../catalog/catalog.ts'

export type Options = Record<string, unknown>
export type UpdateOptions = (patch: Options) => void
export type Pair = [number, number]

export function object(value: unknown): Options {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected a JSON object.')
  return value as Options
}

// Use own keys even for user-defined ids such as "constructor".
function get(parent: Options, key: string) {
  return Object.hasOwn(parent, key) ? object(parent[key]) : undefined
}

function pair(value: unknown, min: number): value is Pair {
  return Array.isArray(value) && value.length === 2 && value.every(n => Number.isInteger(n) && n >= min && n <= 2147483647)
}

export function fontOptions(value: Options) {
  const result = { ...value }
  if ('gui' in result) {
    const gui = object(result.gui)
    if (('enable' in gui && typeof gui.enable !== 'boolean')
      || ('rows' in gui && (typeof gui.rows !== 'number' || ![1, 2, 3, 4, 5, 6].includes(gui.rows)))
      || ('hide_title' in gui && typeof gui.hide_title !== 'boolean')
      || ('offset' in gui && !pair(gui.offset, -32768))
      || ('size' in gui && !pair(gui.size, 1))) throw Error('Invalid GUI options. Check rows, size and offset.')
    if (gui.enable) result.exclude = true
  }
  if ('exclude' in result && typeof result.exclude !== 'boolean') throw Error('Expected a boolean for exclude.')
  return result
}

export function guiOptions(glyph: Glyph, options: Options) {
  const gui = object(options.gui ?? {})
  const h = Math.max(1, glyph.height)
  const width = Math.max(1, Math.round(glyph.region[2] / glyph.region[3] * h))
  const auto = glyph.auto_gui
  const autoDetected = auto?.detected === true
  const defaultOffset: Pair = auto?.offset ?? [Math.round((176 - width) / 2), 17 - glyph.ascent]
  const defaultRows = auto?.rows ?? 3
  return {
    enable: typeof gui.enable === 'boolean' ? gui.enable : (autoDetected && options.exclude !== true),
    autoDetected,
    autoRows: !('rows' in gui),
    rows: typeof gui.rows === 'number' ? gui.rows : defaultRows,
    autoOffset: !('offset' in gui),
    offset: (Array.isArray(gui.offset) ? gui.offset : defaultOffset) as Pair,
    hide_title: gui.hide_title === true,
    size: (gui.size ?? [width, h]) as Pair,
  }
}

export type Gui = ReturnType<typeof guiOptions>

export function parseConfig(source: string) {
  const config = object(JSON.parse(source.replace(/^\uFEFF/, '')))
  if (config.format_version !== undefined && config.format_version !== 1) throw Error('Expected portal.json version 1.')
  const items = get(config, 'items') ?? {}
  const blocks = get(config, 'blocks') ?? {}
  for (const group of Object.values(get(items, 'variants') ?? {})) {
    Object.values(object(group)).forEach(object)
  }
  for (const [key, group] of Object.entries(get(items, 'legacy') ?? {})) {
    if (key === '*') object(group)
    else Object.values(object(group)).forEach(object)
  }
  for (const group of [get(items, 'modern'), get(blocks, 'models'), get(blocks, 'states')]) {
    Object.values(group ?? {}).forEach(object)
  }
  const biomes = get(config, 'biomes') ?? {}
  for (const [biomeKey, value] of Object.entries(biomes)) {
    if (biomeKey !== '*' && !/^(?:[a-z0-9._-]+:)?[a-z0-9._/-]*\*?$/.test(biomeKey)
      || (biomeKey.includes('*') && !biomeKey.endsWith('*'))
      || (!biomeKey.endsWith('*') && !/^(?:[a-z0-9._-]+:)?[a-z0-9._/-]+$/.test(biomeKey))) {
      throw Error('Expected biomes → biome ID (namespace:path) or pattern ending in *.')
    }
    object(value)
  }
  const fonts = get(config, 'fonts') ?? {}
  for (const [font, value] of Object.entries(fonts)) {
    if (font !== '*' && !/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(font)) {
      throw Error('Expected fonts → font ID (namespace:path or *) → character.')
    }
    const group = object(value)
    for (const [char, options] of Object.entries(group)) {
      if (!/^[^\ud800-\udfff]$/.test(char)) throw Error('Expected one BMP character per font entry.')
      group[char] = fontOptions(object(options))
    }
  }
  return config
}

// Copy just the edited path. The other branches are shared with undo snapshots.
export function write(config: Options, path: string[], value?: Options): Options {
  const [key, ...rest] = path
  const next = rest.length ? write(get(config, key) ?? {}, rest, value) : value
  if (next && (!rest.length || Object.keys(next).length)) return { ...config, [key]: next }
  const updated = { ...config }
  delete updated[key]
  return updated
}

function stateParts(id: string) {
  const [block, props] = unprefix(id).split('[')
  return { block, props: props ? props.slice(0, -1).split(',').map(s => s.trim()).sort() : [] }
}

function alias(group: Options, id: string) {
  if (Object.hasOwn(group, id)) return id
  const alternative = id.includes(':') ? unprefix(id) : 'minecraft:' + id
  return Object.hasOwn(group, alternative) ? alternative : id
}

function patterns(group: Options, strip = false) {
  const exact = new Map<string, string>()
  const prefixes: [string, string][] = []
  for (const key of Object.keys(group)) {
    const id = strip ? unprefix(key) : key
    if (id.endsWith('*')) {
      const prefix = !strip && id !== '*' && !id.includes(':') ? 'minecraft:' + id.slice(0, -1) : id.slice(0, -1)
      prefixes.push([prefix, key])
    } else exact.set(!strip && !id.includes(':') ? 'minecraft:' + id : id, key)
  }
  prefixes.sort(([a], [b]) => b.length - a.length)
  return (id: string) => {
    const target = strip ? unprefix(id) : id
    const key = exact.get(target)
    return { key: key ?? id, rule: key ?? prefixes.find(([p]) => target.startsWith(p))?.[1] }
  }
}

function matching(group: Options, path: string[], key: string, rule?: string) {
  const exact = get(group, key)
  const options = exact ?? (rule ? get(group, rule) : undefined)
  return { path: [...path, key], exact, rule, options: options ?? {}, shadow: undefined as string | undefined }
}

export function normalizeBiomeId(raw: string) {
  const text = raw.trim()
  if (!text) return undefined
  const normalized = text.includes(':') ? text : 'minecraft:' + text
  return /^[a-z0-9._-]+:[a-z0-9._/-]+$/.test(normalized) ? normalized : undefined
}

export function biomeEntries(discovered: Entry[], config: Options): Entry[] {
  const biomes = get(config, 'biomes')
  if (!biomes) return discovered
  const known = new Set(discovered.map(e => e.id))
  const extra: Entry[] = []
  for (const key of Object.keys(biomes)) {
    if (key.includes('*')) continue
    const id = normalizeBiomeId(key)
    if (id && !known.has(id)) {
      known.add(id)
      extra.push(biomeEntry({ id, standalone: true }))
    }
  }
  return extra.length ? [...discovered, ...extra] : discovered
}

export function resolver(config: Options) {
  const items = get(config, 'items') ?? {}
  const modern = get(items, 'modern') ?? {}
  const variants = get(items, 'variants') ?? {}
  const legacy = get(items, 'legacy') ?? {}
  const blocks = get(config, 'blocks') ?? {}
  const states = get(blocks, 'states') ?? {}
  const models = get(blocks, 'models') ?? {}
  const fonts = get(config, 'fonts') ?? {}
  const allFonts = get(fonts, '*') ?? {}
  const biomes = get(config, 'biomes') ?? {}
  const matchItem = patterns(modern)
  const matchModel = patterns(models, true)
  const matchBiome = patterns(biomes)
  const stateRules = Object.keys(states).map(key => ({ key, ...stateParts(key) }))
    .sort((a, b) => b.props.length - a.props.length)

  return (entry: Entry) => {
    const { id } = entry
    if (entry.kind === 'biomes') {
      const { key, rule } = matchBiome(entry.biome.id)
      return matching(biomes, ['biomes'], key, rule)
    }
    if (entry.kind === 'fonts') {
      const { font, char } = entry.glyph
      const group = get(fonts, font) ?? {}
      const match = matching(group, ['fonts', font], char, get(group, char) ? char : undefined)
      const fallback = get(allFonts, char)
      return match.exact || !fallback ? match : { ...match, rule: 'fonts.*', options: fallback }
    }
    if (entry.kind === 'items') {
      const item = entry.item
      if (item.type === 'modern') {
        const { key, rule } = matchItem(item.id)
        const parent = matching(modern, ['items', 'modern'], key, rule)
        if (!entry.variant) return parent
        const parentKey = alias(variants, item.id)
        const group = get(variants, parentKey) ?? {}
        const model = alias(group, entry.variant.model)
        const scope = matching(group, ['items', 'variants', parentKey], model, model)
        if (scope.exact) return scope
        const options = { ...parent.options }
        delete options.base_item
        return { ...scope, options, rule: parent.rule }
      }
      let base = unprefix(item.base_item ?? id)
      if (!get(legacy, base) && get(legacy, 'minecraft:' + base)) base = 'minecraft:' + base
      const group = get(legacy, base) ?? {}
      const key = String(item.custom_model_data)
      const model = unprefix(item.variants[0]?.model ?? '')
      const rule = [key, model, 'minecraft:' + model, '*'].find(k => get(group, k))
      const match = matching(group, ['items', 'legacy', base], key, rule)
      if (!rule && get(legacy, '*')) return { ...match, rule: 'legacy.*', options: get(legacy, '*')! }
      return match
    }
    const { key, rule } = matchModel(entry.block.model)
    if (entry.kind === 'models') return matching(models, ['blocks', 'models'], key, rule)
    const target = stateParts(id)
    const state = stateRules.find(s => (s.block === target.block || s.block === '*')
      && s.props.every(prop => target.props.includes(prop)))
    const exact = state && state.block === target.block && state.props.length === target.props.length
    const match = matching(states, ['blocks', 'states'], exact ? state.key : id, state?.key)
    if (rule) match.shadow = rule
    return match
  }
}
export type Match = ReturnType<ReturnType<typeof resolver>>
