import type { Biome, BiomePrecipitation } from '../catalog/catalog.ts'
import type { Options } from '../config/config.ts'

export function hexColor(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase()
  } else if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffffff) {
    return '#' + value.toString(16).padStart(6, '0')
  }
  return undefined
}

export function defaultBedrockId(javaId: string) {
  const [ns, path = ''] = javaId.split(':')
  return ns !== 'minecraft' && ns !== 'geyser_auto' && !path.includes('/') ? javaId : 'geyser_auto:(sha256)'
}

export function biomePalette(biome: Biome, opts: Options) {
  // Preview-only approximations when the archive has no vegetation colormap.
  const snowy = (biome.temperature ?? 1) < 0.15 && (biome.downfall ?? 0) > 0
  const arid = (biome.temperature ?? 0) >= 1 && (biome.downfall ?? 1) < 0.2
  const color = (key: keyof Biome, fallback: string) => hexColor(opts[key]) ?? hexColor(biome[key]) ?? fallback
  const rawPrecip = opts.precipitation
  const precipitation: BiomePrecipitation | undefined = rawPrecip === null || rawPrecip === false
    ? undefined
    : rawPrecip && typeof rawPrecip === 'object' && !Array.isArray(rawPrecip)
      ? {
          type: String((rawPrecip as Options).type ?? 'minecraft:ash'),
          density: Number((rawPrecip as Options).density ?? 0.25),
        }
      : biome.precipitation

  return {
    snowy,
    sky: color('sky_color', '#78a7ff'),
    fog: color('fog_color', '#c0d8ff'),
    water: color('water_color', '#3f76e4'),
    waterFog: color('water_fog_color', '#050533'),
    grass: color('grass_color', snowy ? '#75a28c' : arid ? '#c7bd66' : '#79c05a'),
    foliage: color('foliage_color', snowy ? '#55978a' : arid ? '#a9a045' : '#59ae30'),
    dryFoliage: color('dry_foliage_color', '#a37546'),
    waterOpacity: typeof opts.water_surface_opacity === 'number' ? opts.water_surface_opacity : undefined,
    waterFogDistance: typeof opts.water_fog_end_distance === 'number'
      ? opts.water_fog_end_distance
      : biome.water_fog_end_distance,
    precipitation,
  }
}

export type BiomePalette = ReturnType<typeof biomePalette>

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

// Many pixels share the same material, light and depth. Index those samples
// once per resolution, then shade each distinct sample only once per palette.
export function createBiomeRenderer(map: Uint8ClampedArray, pixels: Uint8ClampedArray) {
  // Use 32-bit views to copy whole RGBA pixels without assuming byte order.
  const source = new Int32Array(map.buffer, map.byteOffset, map.length / 4)
  const frame = new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.length / 4)
  const indices = new Uint32Array(source.length)
  const samples = new Map<number, number>()
  for (let i = 0; i < source.length; i++) {
    const key = source[i]
    let index = samples.get(key)
    if (index === undefined) {
      index = samples.size
      samples.set(key, index)
    }
    indices[i] = index
  }
  const unique = new Uint8ClampedArray(Int32Array.from(samples.keys()).buffer)
  const colors = new Uint32Array(samples.size)
  const rgba = new Uint8ClampedArray(colors.buffer)
  return (palette: BiomePalette) => {
    tintBiome(unique, rgba, palette)
    for (let i = 0; i < indices.length; i++) frame[i] = colors[indices[i]]
  }
}

// biome-scene.png stores data, not display colors. R selects a material, G is
// light (128 = full light), B is fog coverage. Sky uses G for sun glow and
// water uses B for the distance through water to the riverbed, in blocks.
export function tintBiome(map: Uint8ClampedArray, pixels: Uint8ClampedArray, p: BiomePalette) {
  const fog = rgb(p.fog)
  const waterFog = rgb(p.waterFog)
  const water = rgb(p.water)
  const opacity = Math.min(1, Math.max(0, p.waterOpacity ?? 0.78))
  const distance = Math.max(1, p.waterFogDistance ?? 96)
  const river = (bed: string) => rgb(bed).map((value, c) => value * (1 - opacity) + water[c] * opacity)
  const materials = [
    rgb(p.sky), rgb(p.snowy ? '#edf4ff' : p.grass), rgb('#fffef9'), rgb(p.grass),
    rgb(p.foliage), rgb(p.dryFoliage), rgb('#997051'), rgb('#87643f'), // dirt, oak
    rgb('#f2e5b4'), rgb('#969595'), rgb('#ff2c23'), rgb('#ffd530'), // sand, stone, flowers
    rgb('#74bb34'), river('#c2b790'), river('#787777'), rgb('#e9e6dc'), // stems, shallows, deep water, birch
  ]
  for (let i = 0; i < map.length; i += 4) {
    const id = map[i]
    const base = materials[id]
    const riverbed = id === 13 || id === 14
    const haze = riverbed ? waterFog : fog
    const amount = riverbed ? Math.min(1, map[i + 2] / distance) : map[i + 2] / 255
    const light = map[i + 1]
    for (let c = 0; c < 3; c++) {
      const value = base[c] + (haze[c] - base[c]) * amount
      pixels[i + c] = id === 0 ? value + (255 - value) * light / 255 : value * light / 128
    }
    pixels[i + 3] = 255
  }
}
