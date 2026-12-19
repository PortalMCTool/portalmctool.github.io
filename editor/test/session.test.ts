import { test } from 'node:test'
import assert from 'node:assert/strict'
import { biomePalette, defaultBedrockId } from '../src/biomes/biome-visuals.ts'
import { catalog, type Glyph } from '../src/catalog/catalog.ts'
import { parseConfig } from '../src/config/config.ts'
import { EditorSession } from '../src/config/session.ts'

const icon = 'icon.png'
const glyph: Glyph = {
  font: 'demo:gui', char: '\uAAAA', height: 170, ascent: 47,
  texture: 'sheet.png', region: [192, 0, 192, 170], icon,
}
const { items: [modern, legacy], fonts: [first, second], models: [model], states: [state] } = catalog([
  { type: 'modern', id: 'demo:gem', variants: [], icon },
  { type: 'legacy', id: 'minecraft:paper', base_item: 'paper', custom_model_data: 42,
    variants: [{ model: 'demo:item/gem', icon }], icon },
], [{ id: 'minecraft:note_block[note=1,powered=false]', model: 'demo:block/gem', parts: [], icon }],
[glyph, { ...glyph, font: 'minecraft:uniform' }])

test('exact overrides leave patterns and unknown fields intact', () => {
  const config = { items: { modern: { 'demo:*': { exclude: true } } }, extra: { keep: 1 } }
  const session = new EditorSession(config)
  session.patch(modern, { exclude: false, display_name: 'Gem' })
  assert.deepEqual(session.resolve(modern).exact, { exclude: false, display_name: 'Gem' })
  assert.equal(session.config.extra, config.extra)
  assert.equal(config.items.modern['demo:*'].exclude, true)
  session.reset(modern)
  assert.deepEqual(session.config, config)
  assert.equal(session.resolve(modern).rule, 'demo:*')
})

test('legacy CMD overrides take priority over matching models', () => {
  const session = new EditorSession({ items: { legacy: { 'minecraft:paper': {
    '*': { exclude: true }, 'demo:item/gem': { allow_offhand: false },
  } } } })
  assert.equal(session.resolve(legacy).rule, 'demo:item/gem')
  session.patch(legacy, { display_name: 'Paper' })
  assert.deepEqual(session.resolve(legacy).path, ['items', 'legacy', 'minecraft:paper', '42'])
  assert.equal(session.resolve(legacy).rule, '42')
})

test('block model rules shadow specific states until removed', () => {
  const session = new EditorSession({ blocks: { states: { 'note_block[note=1]': { light_emission: 4 } } } })
  session.patch(model, { exclude: true })
  assert.equal(session.resolve(state).shadow, model.id)
  session.reset(model)
  assert.equal(session.resolve(state).options.light_emission, 4)
  assert.equal(session.resolve(state).shadow, undefined)
})

test('same character in separate fonts keeps independent GUI options and exclusions across history', () => {
  const session = new EditorSession(parseConfig(JSON.stringify({ fonts: {
    [glyph.font]: { [glyph.char]: { exclude: false, gui: { extra: 'keep' } } },
    'minecraft:uniform': { [glyph.char]: { exclude: true } },
  } })))
  session.changeGui(first, { enable: true })
  assert.equal(JSON.parse(session.json()).fonts[glyph.font][glyph.char].gui.rows, undefined)
  assert.equal(JSON.parse(session.json()).fonts[glyph.font][glyph.char].gui.offset, undefined)
  session.changeGui(first, { offset: [-8, 2] })
  session.changeGui(second, { enable: true, rows: 6 })
  session.patch(second, { exclude: false })
  assert.equal(session.resolve(first).options.exclude, true)
  assert.equal(session.resolve(second).options.exclude, true)
  assert.deepEqual(session.resolve(first).options.gui, {
    enable: true, extra: 'keep', offset: [-8, 2], size: [192, 170], hide_title: false,
  })
  const saved = JSON.parse(session.json()).fonts
  assert.equal(saved[glyph.font][glyph.char].gui.rows, undefined)
  assert.equal(saved['minecraft:uniform'][glyph.char].gui.rows, 6)
  assert.equal(saved['minecraft:uniform'][glyph.char].gui.offset, undefined)
  session.changeGui(first, { autoOffset: true })
  assert.equal(JSON.parse(session.json()).fonts[glyph.font][glyph.char].gui.offset, undefined)
  session.applyJSON('{"format_version":1}')
  session.undo()
  session.changeGui(second, { enable: false })
  assert.equal(session.resolve(second).options.exclude, true)
  assert.equal(session.resolve(first).options.exclude, true)
  session.changeGui(first, { enable: false })
  assert.equal(session.resolve(first).options.exclude, false)
  assert.equal(session.canRedo, false)
})

test('auto-detected GUI glyphs default to enabled with auto rows and offset and can be disabled', () => {
  const autoGlyph: Glyph = {
    ...glyph, char: '\uE101', auto_gui: { detected: true, rows: 4, offset: [-40, 4] },
  }
  const { fonts: [autoEntry] } = catalog([], [], [autoGlyph])
  const session = new EditorSession({})
  // Out of the box, no JSON override is written yet.
  assert.deepEqual(session.resolve(autoEntry).options, {})
  // Dragging or customizing offset writes explicit override; switching back to Auto clears offset.
  session.changeGui(autoEntry, { offset: [-38, 4] })
  assert.deepEqual(JSON.parse(session.json()).fonts[autoGlyph.font][autoGlyph.char].gui, {
    enable: true, offset: [-38, 4], size: [192, 170], hide_title: false,
  })
  session.changeGui(autoEntry, { autoOffset: true })
  assert.equal(JSON.parse(session.json()).fonts[autoGlyph.font][autoGlyph.char].gui.offset, undefined)
  // Toggling off writes gui.enable = false and unlocks exclude without leaving exclude = true stuck.
  session.changeGui(autoEntry, { enable: false })
  assert.deepEqual(JSON.parse(session.json()).fonts[autoGlyph.font][autoGlyph.char], {
    gui: { enable: false, size: [192, 170], hide_title: false },
  })
  session.reset(autoEntry)
  assert.deepEqual(session.config, {})
})

test('font fallback is per character, an exact rule wins whole and reset restores the fallback', () => {
  const s = new EditorSession({ fonts: { '*': { [glyph.char]: { exclude: true } } } })
  assert.equal(s.resolve(first).rule, 'fonts.*')
  s.patch(first, { exclude: false })
  assert.deepEqual(s.resolve(first).path, ['fonts', glyph.font, glyph.char])
  assert.equal(s.resolve(first).options.exclude, false)
  assert.equal(s.resolve(second).options.exclude, true)
  s.applyJSON('{}', first)
  assert.deepEqual(s.resolve(first).options, {})
  s.reset(first)
  assert.equal(s.resolve(first).options.exclude, true)
  assert.throws(() => s.applyJSON('{"fonts":{"A":{"exclude":true}}}'), /font ID/)
  assert.throws(() => s.applyJSON('{"fonts":{"minecraft:default":{"AB":{}}}}'), /BMP/)
})

test('a saved config is clean again after undo, and a new change clears redo', () => {
  let updates = 0
  const s = new EditorSession({}, () => { updates++ })
  s.applyJSON('{"exclude":true}', modern)
  s.markSaved()
  s.reset(modern)
  assert.ok(s.dirty)
  s.undo()
  assert.ok(!s.dirty && s.canRedo)
  s.redo()
  assert.ok(s.dirty)
  s.undo()
  s.patch(modern, { exclude: false })
  assert.ok(!s.canRedo)
  assert.equal(updates, 6)
})

test('invalid JSON cannot commit a partial change', () => {
  const s = new EditorSession({ format_version: 1 })
  assert.throws(() => s.applyJSON('{"fonts": []}'))
  assert.throws(() => s.applyJSON('{"gui":{"size":[0,22]}}', first))
  assert.throws(() => s.applyJSON('null', legacy))
  assert.ok(!s.dirty && !s.canUndo)
})

test('GUI exclusion is mandatory for imports and JSON edits but optional for bitmap glyphs', () => {
  const s = new EditorSession({})
  s.applyJSON(JSON.stringify({ fonts: { [glyph.font]: { [glyph.char]: { gui: { enable: true }, exclude: false } } } }))
  assert.equal(s.resolve(first).options.exclude, true)
  s.applyJSON('{"gui":{"enable":true,"rows":6}}', first)
  assert.equal(JSON.parse(s.json()).fonts[glyph.font][glyph.char].exclude, true)
  s.applyJSON('{"gui":{"enable":false},"exclude":false}', first)
  assert.equal(s.resolve(first).options.exclude, false)
})

test('fishing rod models have independent rules, scoped by definition and normalized model', () => {
  const rod = 'minecraft:fishing_rod'
  const heart = '_iainternal:item_context/elitecreatures/heart_of_sea_animated_weapon_set/fishing_rod'
  const egypt = heart.replace('heart_of_sea', 'egyptanubis')
  const models = ['minecraft:item/fishing_rod', 'minecraft:item/fishing_rod_cast',
    heart, heart + '_cast', egypt, egypt + '_cast', 'item/fishing_rod', 'minecraft:item/fishing_rod_cast']
  const definitions = catalog([{
    type: 'modern', id: rod, icon, variants: models.map(model => ({ model, icon })),
  }, { type: 'modern', id: 'minecraft:paper', icon, variants: [{ model: heart, icon }] }], [], [])
  const [vanilla, cast, sea, seaCast, anubis, anubisCast, paper] = definitions.variants
  assert.equal(definitions.variants.length, 7)
  const config = { items: { modern: { [rod]: { base_item: 'fishing_rod', display_name: 'Rod' } } } }
  const s = new EditorSession(config)
  s.patch(sea, { display_name: 'Heart' })
  s.patch(anubis, { exclude: true })
  const saved = new EditorSession(parseConfig(s.json()))
  assert.deepEqual(saved.resolve(sea).path, ['items', 'variants', rod, heart])
  assert.deepEqual(saved.resolve(sea).exact, { display_name: 'Heart' })
  assert.equal(saved.resolve(anubis).options.exclude, true)
  assert.deepEqual(saved.resolve(paper).options, {})
  for (const entry of [vanilla, cast, seaCast, anubisCast]) {
    assert.equal(saved.resolve(entry).options.display_name, 'Rod')
    assert.equal(saved.resolve(entry).exact, undefined)
  }
  s.undo()
  s.reset(sea)
  assert.deepEqual(s.config, config)
})

test('editing a variant respects existing unqualified keys', () => {
  const { variants: [entry] } = catalog([{ type: 'modern', id: 'minecraft:fishing_rod', icon,
    variants: [{ model: 'minecraft:item/fishing_rod', icon }] }], [], [])
  const s = new EditorSession({ items: { variants: { fishing_rod: { 'item/fishing_rod': { exclude: true } } } } })
  s.patch(entry, { exclude: false })
  assert.deepEqual(s.resolve(entry).path, ['items', 'variants', 'fishing_rod', 'item/fishing_rod'])
  assert.equal(s.resolve(entry).options.exclude, false)
})

test('biome rules resolve specificity, support clearing precipitation, and allow adding standalone biomes', () => {
  const { biomes: [crags] } = catalog([], [], [], [{
    id: 'stellarity:cave/crystal_crags',
    sky_color: '#1a0a2e',
    water_color: '#6b4ce6',
    precipitation: { type: 'minecraft:blue_spores', density: 0.25 },
  }])
  const s = new EditorSession(parseConfig(JSON.stringify({
    biomes: {
      '*': { water_surface_opacity: 0.4 },
      'stellarity:*': { water_surface_opacity: 0.65, tags: ['the_end'] },
    },
  })))
  assert.equal(s.resolve(crags).rule, 'stellarity:*')
  assert.equal(s.resolve(crags).options.water_surface_opacity, 0.65)
  assert.equal(defaultBedrockId(crags.id), 'geyser_auto:(sha256)')
  assert.equal(defaultBedrockId('stellarity:crystal_crags'), 'stellarity:crystal_crags')

  // Override sky_color and explicitly clear datapack precipitation with null
  s.patch(crags, { sky_color: '#223344', precipitation: null })
  assert.deepEqual(s.resolve(crags).exact, {
    water_surface_opacity: 0.65,
    tags: ['the_end'],
    sky_color: '#223344',
    precipitation: null,
  })
  assert.equal(crags.kind, 'biomes')
  const palette = biomePalette(crags.biome, s.resolve(crags).options)
  assert.equal(palette.sky, '#223344')
  assert.equal(palette.water, '#6b4ce6')
  assert.equal(palette.precipitation, undefined)

  // Add a standalone biome and verify undo restores cleanly
  const addedId = s.addBiome('plains')
  assert.equal(addedId, 'minecraft:plains')
  assert.deepEqual((s.config.biomes as Record<string, unknown>)['minecraft:plains'], {})
  s.undo()
  assert.equal((s.config.biomes as Record<string, unknown>)['minecraft:plains'], undefined)

  assert.throws(() => s.addBiome('Bad Biome!'), /biome ID/)
  assert.throws(() => s.applyJSON('{"biomes":{"BadKey":{}}}'), /biome ID/)
})
