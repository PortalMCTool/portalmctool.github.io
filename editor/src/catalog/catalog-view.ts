import type { Project } from '../project/archive.ts'
import type { Entry, Section } from './catalog.ts'
import { biomeEntries, type resolver, type Options } from '../config/config.ts'

function status(options: Options, configured: boolean, autoGui = false) {
  const gui = options.gui as Options | undefined
  if (gui?.enable === true || (gui?.enable === undefined && autoGui && !options.exclude)) return 'GUI'
  if (options.exclude) return 'Excluded'
  return configured ? 'Configured' : 'Default'
}

type Resolve = ReturnType<typeof resolver>

function stateOf(entry: Entry, resolve: Resolve, config: Options) {
  const match = resolve(entry)
  if (match.shadow) {
    const models = (config.blocks as Options).models as Options
    return status(models[match.shadow] as Options, true)
  }
  const autoGui = entry.kind === 'fonts' && entry.glyph.auto_gui?.detected === true
  return status(match.options, !!match.rule, autoGui)
}

export interface Filters {
  section: Section
  tab: number
  query: string
  group: string
  filter: string
  order: string
}

export const clearFilters = { group: '', query: '', filter: 'All statuses' }

function groupName(entry: Entry) {
  return entry.kind === 'fonts' ? entry.glyph.font : entry.namespace
}

export function catalogView(project: Project, resolve: Resolve, config: Options, filters?: Filters) {
  const { entries } = project
  const biomes = biomeEntries(entries.biomes, config)
  const initial: Section = entries.items.length ? 'items' : entries.models.length ? 'blocks'
    : entries.fonts.length ? 'fonts' : biomes.length ? 'biomes' : 'items'
  const active: Filters = filters ?? { section: initial, tab: 0, order: 'Pack order', ...clearFilters }
  const { section, tab, group, filter, order } = active
  const data = section === 'biomes' ? biomes
    : section === 'blocks' ? entries[tab ? 'states' : 'models']
    : section === 'items' && tab === 3 ? entries.variants : entries[section]
  const groups = new Map<string, number>()
  const statusOf = (entry: Entry) => stateOf(entry, resolve, config)
  const query = active.query.toLowerCase().trim()
  const rows = data.filter(e => {
    const key = groupName(e)
    groups.set(key, (groups.get(key) ?? 0) + 1)
    if ((group && key !== group) || !e.search.includes(query)) return false
    if (e.kind === 'items' && !e.variant && tab && (e.item.type === 'legacy' ? 2 : 1) !== tab) return false
    if (e.kind === 'biomes' && tab && (e.biome.standalone ? 2 : 1) !== tab) return false
    if (filter === 'All statuses' && !(e.kind === 'fonts' && tab)) return true
    const state = statusOf(e)
    if (e.kind === 'fonts' && tab && (state === 'GUI' ? 2 : 1) !== tab) return false
    return filter === 'All statuses' || state === filter || (filter === 'Configured' && state !== 'Default')
  })
  if (order !== 'Pack order') {
    const sign = order === 'Name A–Z' ? 1 : -1
    rows.sort((a, b) => sign * a.name.localeCompare(b.name))
  }
  // Keep thumbnail colors and status badges on the same snapshot during edits.
  return { project, filters: active, rows, groups, statusOf, resolve, total: data.length, biomeCount: biomes.length }
}

export type CatalogView = ReturnType<typeof catalogView>
