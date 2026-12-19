import { test } from 'node:test'
import assert from 'node:assert/strict'
import { biomePalette, createBiomeRenderer, tintBiome } from '../src/biomes/biome-visuals.ts'

test('indexed rendering matches per-pixel tinting across repeated samples and palette changes', () => {
  const map = new Uint8ClampedArray([
    4, 128, 0, 255, 4, 88, 0, 255, 4, 128, 0, 255, 4, 128, 32, 255,
    0, 24, 80, 255, 13, 118, 8, 255, 14, 118, 8, 255, 0, 24, 80, 255,
  ])
  const expected = new Uint8ClampedArray(map.length)
  const pixels = new Uint8ClampedArray(map.length)
  const draw = createBiomeRenderer(map, pixels)
  const base = biomePalette({ id: 'test:forest' }, {})
  for (const p of [base, { ...base, foliage: '#ff8844', waterOpacity: 0, sky: '#001122' }, base]) {
    tintBiome(map, expected, p)
    draw(p)
    assert.deepEqual(pixels, expected)
  }
})

test('snow covers only exposed ground and leaves explicit vegetation colors intact', () => {
  const source = { id: 'test:alpine', temperature: -0.2, downfall: 0.8, foliage_color: '#112233' }
  const palette = biomePalette(source, { grass_color: '#88cc66', dry_foliage_color: 0xff8844 })
  const map = new Uint8ClampedArray([
    1, 128, 0, 255, 3, 128, 0, 255, 4, 128, 0, 255, 5, 128, 0, 255,
  ])
  const pixels = new Uint8ClampedArray(map.length)
  tintBiome(map, pixels, palette)
  assert.deepEqual([...pixels], [
    237, 244, 255, 255, 136, 204, 102, 255, 17, 34, 51, 255, 255, 136, 68, 255,
  ])
  tintBiome(map, pixels, { ...palette, snowy: false })
  assert.deepEqual(pixels.slice(0, 4), pixels.slice(4, 8))
})

test('sky and water use independent fog, with opacity and depth affecting only the river', () => {
  const p = biomePalette({ id: 'test:river' }, {
    sky_color: '#112233', fog_color: '#abcdef', water_color: '#0000ff',
    water_fog_color: '#ff0000', water_fog_end_distance: 40, water_surface_opacity: 1,
  })
  const map = new Uint8ClampedArray([
    0, 0, 0, 255, 0, 0, 255, 255, 13, 128, 8, 255, 14, 128, 40, 255,
  ])
  const pixels = new Uint8ClampedArray(map.length)
  tintBiome(map, pixels, p)
  assert.deepEqual([...pixels], [
    17, 34, 51, 255, 171, 205, 239, 255, 51, 0, 204, 255, 255, 0, 0, 255,
  ])
  const original = pixels.slice()
  tintBiome(map, pixels, { ...p, waterOpacity: 0 })
  assert.notDeepEqual(pixels.slice(8, 12), original.slice(8, 12))
  tintBiome(map, pixels, { ...p, waterFogDistance: 0 })
  assert.deepEqual(pixels.slice(0, 8), original.slice(0, 8))
  assert.deepEqual(pixels.slice(8, 12), original.slice(12))
})
