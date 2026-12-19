import { html, nothing } from 'lit'
import { live } from 'lit/directives/live.js'
import { unprefix, type Biome, type Entry } from '../catalog/catalog.ts'
import type { Options, UpdateOptions } from '../config/config.ts'
import { field, numberField, select } from '../ui/fields.ts'
import { icon } from '../ui/icons.ts'
import { biomePalette, defaultBedrockId, hexColor } from './biome-visuals.ts'
import './biome-scene.ts'

function colorField(label: string, raw: unknown, activeHex: string, fallback: string | undefined, change: (value?: string) => void) {
  const custom = raw !== undefined
  const text = custom ? (hexColor(raw) ?? String(raw)) : ''
  return html`<div class="field">${label}
    <div class="color-input">
      <input type="color" aria-label=${label + ' picker'} .value=${live(activeHex)}
        @input=${(e: Event) => change((e.target as HTMLInputElement).value.toLowerCase())}>
      <input type="text" placeholder=${fallback ? `${fallback} (source)` : 'Default'} .value=${live(text)}
        @change=${(e: Event) => {
          const v = (e.target as HTMLInputElement).value.trim()
          if (!v) { change(undefined); return }
          const normalized = hexColor(v.startsWith('#') ? v : '#' + v)
          if (normalized) change(normalized)
          else (e.target as HTMLInputElement).value = text
        }}>
      ${custom ? html`<button class="tool" title="Clear override" @click=${() => change(undefined)}>${icon('close')}</button>` : nothing}
    </div>
  </div>`
}

const defaultDensities: Record<string, number> = {
  'minecraft:ash': 0.05,
  'minecraft:white_ash': 2.0,
  'minecraft:red_spores': 0.25,
  'minecraft:blue_spores': 0.25,
}

export function biomeFields(biome: Biome, opts: Options, patch: UpdateOptions) {
  const p = biomePalette(biome, opts)
  const tags = Array.isArray(opts.tags) ? opts.tags.join(', ') : ''
  const rawPrecip = opts.precipitation
  const precipObj = rawPrecip && typeof rawPrecip === 'object' && !Array.isArray(rawPrecip) ? rawPrecip as Options : undefined
  const precipMode = rawPrecip === null || rawPrecip === false ? 'none'
    : precipObj ? (String(precipObj.type ?? '').startsWith('minecraft:') ? String(precipObj.type) : 'minecraft:' + String(precipObj.type))
    : ''
  const inheritedPrecip = biome.precipitation ? unprefix(biome.precipitation.type) : 'none'

  return html`
    <section>
      <h3>Geyser</h3>
      ${field('Bedrock identifier', opts.bedrock_identifier, defaultBedrockId(biome.id),
        bedrock_identifier => patch({ bedrock_identifier }))}
      ${field('Tags', tags, 'overworld, monster', value => {
        const list = (value ?? '').split(',').map(s => s.trim()).filter(Boolean)
        patch({ tags: list.length ? list : undefined })
      })}
    </section>
    <section>
      <h3>Atmosphere & water</h3>
      ${colorField('Sky color', opts.sky_color, p.sky, biome.sky_color, sky_color => patch({ sky_color }))}
      ${colorField('Fog color', opts.fog_color, p.fog, biome.fog_color, fog_color => patch({ fog_color }))}
      ${colorField('Water color', opts.water_color, p.water, biome.water_color, water_color => patch({ water_color }))}
      ${numberField('Water surface opacity', opts.water_surface_opacity, 'Default (0.0 – 1.0)', 0, 1, 0.05,
        water_surface_opacity => patch({ water_surface_opacity }))}
      ${colorField('Water fog color', opts.water_fog_color, p.waterFog, biome.water_fog_color,
        water_fog_color => patch({ water_fog_color }))}
      ${numberField('Water fog end distance', opts.water_fog_end_distance,
        biome.water_fog_end_distance !== undefined ? `${biome.water_fog_end_distance} (source)` : '96 (Java default)',
        0, undefined, 1, water_fog_end_distance => patch({ water_fog_end_distance }))}
    </section>
    <section>
      <h3>Vegetation</h3>
      ${colorField('Grass color', opts.grass_color, p.grass, biome.grass_color, grass_color => patch({ grass_color }))}
      ${colorField('Foliage color', opts.foliage_color, p.foliage, biome.foliage_color,
        foliage_color => patch({ foliage_color }))}
      ${colorField('Dry foliage color', opts.dry_foliage_color, p.dryFoliage, biome.dry_foliage_color,
        dry_foliage_color => patch({ dry_foliage_color }))}
    </section>
    <section>
      <h3>Precipitation</h3>
      ${select('Ambient particles', precipMode,
        ['none', 'minecraft:ash', 'minecraft:white_ash', 'minecraft:red_spores', 'minecraft:blue_spores'],
        mode => {
          if (!mode) patch({ precipitation: undefined })
          else if (mode === 'none') patch({ precipitation: null as unknown })
          else patch({ precipitation: { type: mode, density: Number(precipObj?.density ?? defaultDensities[mode] ?? 0.25) } })
        }, `Inherit (${inheritedPrecip})`)}
      ${precipObj ? numberField('Density', precipObj.density, '0.25', 0, undefined, 0.05,
        density => patch({ precipitation: { type: precipMode, density: density ?? defaultDensities[precipMode] ?? 0.25 } })) : nothing}
    </section>`
}

export function biomePreview(entry: Extract<Entry, { kind: 'biomes' }>, opts: Options) {
  const { biome } = entry
  const p = biomePalette(biome, opts)
  const bedrockId = typeof opts.bedrock_identifier === 'string' && opts.bedrock_identifier
    ? opts.bedrock_identifier : defaultBedrockId(biome.id)
  const swatches = [
    ['Sky', p.sky], ['Fog', p.fog], ['Grass', p.grass], ['Foliage', p.foliage],
    ['Dry foliage', p.dryFoliage], ['Water', p.water], ['Water fog', p.waterFog],
  ] as const
  return html`<div class="model">
    <div class="model-stage biome-stage">
      <div class="biome-scene">
        <biome-scene role="img" aria-label="Biome color preview" .palette=${p}></biome-scene>
        ${p.precipitation ? html`<span class="biome-chip">${unprefix(p.precipitation.type)} ·
          ${Number(p.precipitation.density.toPrecision(3))}</span>` : nothing}
      </div>
    </div>
    <div class="details">
      <h2>${entry.name}</h2><code>${biome.id}</code>
      <p>Bedrock identifier <code>${bedrockId}</code>${biome.temperature !== undefined
        ? html` · Temperature <code>${biome.temperature}</code> · Downfall <code>${biome.downfall ?? 0}</code>` : nothing}</p>
      <div class="biome-swatches">
        ${swatches.map(([name, hex]) => html`<span class="swatch"><i style=${`background:${hex}`}></i>${name} <code>${hex}</code></span>`)}
      </div>
    </div>
  </div>`
}
