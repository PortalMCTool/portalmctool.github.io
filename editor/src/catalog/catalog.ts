export interface Manifest {
  format_version: number
  converter_version: string
  pack: { name: string; minecraft_version: string; pack_format: number }
}

export interface Variant {
  model: string
  icon: string
  gui_model?: string
  provider?: object
}

export interface Item {
  type: 'modern' | 'legacy'
  id: string
  icon: string
  base_item?: string
  custom_model_data?: number
  provider_base_items?: string[]
  variants: Variant[]
}

export interface Block {
  id: string
  icon: string
  model: string
  parts: { model: string; x: number; y: number; uvlock: boolean; weight: number }[]
  provider?: object
}

export interface AutoGuiHint {
  detected: boolean
  rows: number
  offset: [number, number]
}

export interface Glyph {
  font: string
  char: string
  height: number
  ascent: number
  texture: string
  region: [number, number, number, number]
  icon: string
  auto_gui?: AutoGuiHint
}

export interface BiomePrecipitation {
  type: string
  density: number
}

export interface Biome {
  id: string
  temperature?: number
  downfall?: number
  sky_color?: string
  fog_color?: string
  water_color?: string
  water_fog_color?: string
  water_fog_end_distance?: number
  grass_color?: string
  foliage_color?: string
  dry_foliage_color?: string
  precipitation?: BiomePrecipitation
  standalone?: boolean
}

export type Section = 'items' | 'blocks' | 'fonts' | 'biomes'
export type Entry = {
  id: string
  name: string
  namespace: string
  subtitle: string
  search: string
  icon: string
} & (
  | { kind: 'items'; item: Item; variant?: Variant }
  | { kind: 'models' | 'states'; block: Block; count: number }
  | { kind: 'fonts'; glyph: Glyph; count: number }
  | { kind: 'biomes'; biome: Biome }
)
export type Collection = Record<Entry['kind'] | 'variants', Entry[]>

export function unprefix(id: string) {
  return id.replace(/^minecraft:/, '')
}

export function code(char: string) {
  return 'U+' + char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')
}

function describe(id: string, icon: string, subtitle: string, extra = '') {
  const namespace = id.includes(':') ? id.split(':')[0] : 'minecraft'
  const name = id.split('[')[0].split(/[:/]/).pop()!.replaceAll('_', ' ')
  return { id, icon, namespace, name, subtitle, search: [id, name, subtitle, extra].join(' ').toLowerCase() }
}

export function itemEntry(item: Item, variant?: Variant): Entry {
  if (!variant) {
    const detail = item.type === 'legacy' ? `CMD ${item.custom_model_data}` : item.id
    return { kind: 'items', item, ...describe(item.id, item.icon, detail,
      item.variants.map(v => v.model).join(' ')) }
  }
  const folder = variant.model.split('/').at(-2)
  const subtitle = folder && !folder.includes(':') ? folder.replaceAll('_', ' ') : item.id
  return { kind: 'items', item, variant, ...describe(variant.model, variant.icon, subtitle, item.id) }
}

export function biomeEntry(biome: Biome): Entry {
  return {
    kind: 'biomes',
    biome,
    ...describe(biome.id, '', biome.standalone ? 'portal.json' : biome.id),
  }
}

function requireFields(valid: unknown, file: string): asserts valid {
  if (!valid) throw new Error(`Invalid entry in ${file}.json. Try exporting the pack again.`)
}
const text = (s: unknown) => typeof s === 'string' && !!s

export function catalog(items: Item[], blocks: Block[], fonts: Glyph[], biomes: Biome[] = []): Collection {
  if (![items, blocks, fonts, biomes].every(Array.isArray)) throw new Error('Expected catalog arrays.')
  const list: Collection = { items: [], variants: [], models: [], states: [], fonts: [], biomes: [] }
  for (const item of items) {
    requireFields(text(item.id) && text(item.icon) && Array.isArray(item.variants)
      && item.variants.every(v => text(v.model) && text(v.icon))
      && (item.type === 'modern' || (item.type === 'legacy' && Number.isInteger(item.custom_model_data))), 'items')
    if (item.type === 'legacy') {
      list.items.push(itemEntry(item))
      continue
    }
    // Several predicates can point to the same model. They share one editable rule.
    const unique = new Map<string, Variant>()
    for (const variant of item.variants) {
      const key = unprefix(variant.model)
      if (!unique.has(key)) unique.set(key, variant)
    }
    const definition = { ...item, variants: [...unique.values()] }
    list.items.push(itemEntry(definition))
    for (const variant of definition.variants) list.variants.push(itemEntry(definition, variant))
  }

  const counts = new Map<string, number>()
  for (const block of blocks) {
    requireFields(text(block.id) && text(block.icon) && text(block.model) && Array.isArray(block.parts), 'blocks')
    counts.set(block.model, (counts.get(block.model) ?? 0) + 1)
    const props = block.id.split('[')[1]?.slice(0, -1)
    list.states.push({ kind: 'states', block, count: 1, ...describe(block.id, block.icon, props || block.model, block.model) })
  }
  for (const block of blocks) {
    const count = counts.get(block.model)
    if (!count) continue
    list.models.push({ kind: 'models', block, count, ...describe(block.model, block.icon, block.model, block.id) })
    counts.delete(block.model)
  }

  for (const font of fonts) {
    requireFields(text(font.font) && text(font.char) && Array.from(font.char).length === 1
      && text(font.texture) && text(font.icon) && Number.isInteger(font.height)
      && Array.isArray(font.region) && font.region.length === 4 && font.region.every(Number.isInteger)
      && font.region[0] >= 0 && font.region[1] >= 0 && font.region[2] > 0 && font.region[3] > 0, 'fonts')
    counts.set(font.char, (counts.get(font.char) ?? 0) + 1)
  }
  for (const glyph of fonts) {
    const name = code(glyph.char)
    list.fonts.push({ kind: 'fonts', glyph, count: counts.get(glyph.char)!,
      ...describe(glyph.font, glyph.icon, glyph.font, name + ' ' + glyph.char), name })
  }
  for (const biome of biomes) {
    requireFields(text(biome.id), 'biomes')
    list.biomes.push(biomeEntry(biome))
  }
  return list
}
