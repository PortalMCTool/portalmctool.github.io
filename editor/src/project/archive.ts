import { BlobReader, BlobWriter, TextWriter, ZipReader, configure, type FileEntry } from '@zip.js/zip.js'
import { catalog, type Manifest } from '../catalog/catalog.ts'
import { parseConfig } from '../config/config.ts'

configure({ useWebWorkers: false, maxWorkers: 4 })
const limit = 64 * 1024 * 1024

// The central directory and the five JSON files are enough to open the catalog.
// Read PNGs only while a tile or the preview needs them.
class Images {
  private files: Map<string, FileEntry>
  private urls = new Map<string, { pending: Promise<string>; users: number }>()

  constructor(files: Map<string, FileEntry>) {
    this.files = files
  }

  private async decode(name: string) {
    const file = this.files.get(name)
    if (!file || file.uncompressedSize > limit || !name.endsWith('.png')) throw Error('Missing or oversized image.')
    const blob = await file.getData(new BlobWriter('image/png'), { checkSignature: true })
    return URL.createObjectURL(blob)
  }

  acquire(name: string) {
    let entry = this.urls.get(name)
    if (!entry) {
      entry = { pending: this.decode(name), users: 0 }
      this.urls.set(name, entry)
    }
    entry.users++
    return entry.pending
  }

  release(name: string) {
    const entry = this.urls.get(name)
    if (entry && --entry.users === 0) {
      this.urls.delete(name)
      entry.pending.then(url => URL.revokeObjectURL(url), () => {})
    }
  }
}

export async function openProject(blob: Blob) {
  const zip = new ZipReader(new BlobReader(blob))
  try {
    const files = new Map<string, FileEntry>()
    for await (const file of zip.getEntriesGenerator()) {
      if (file.directory) continue
      if (files.has(file.filename)) throw Error('Duplicate archive entry: ' + file.filename)
      files.set(file.filename, file)
    }
    const read = async (name: string) => {
      const file = files.get(name)
      if (!file) throw Error(`Missing ${name}. Open the .portal file created by Portal export.`)
      if (file.uncompressedSize > limit) throw Error(name + ' exceeds 64 MiB.')
      return file.getData(new TextWriter('utf-8'), { checkSignature: true })
    }
    const manifest: Manifest = JSON.parse(await read('manifest.json'))
    if (manifest?.format_version !== 1 || typeof manifest.pack?.name !== 'string') {
      throw Error('Unsupported Portal archive. Expected format version 1.')
    }
    const config = parseConfig(await read('portal.json'))
    const biomes = files.has('biomes.json') ? JSON.parse(await read('biomes.json')) : []
    const entries = catalog(JSON.parse(await read('items.json')),
      JSON.parse(await read('blocks.json')), JSON.parse(await read('fonts.json')), biomes)
    return { manifest, config, entries, images: new Images(files), close: () => zip.close() }
  } catch (error) {
    await zip.close()
    throw error
  }
}

export type Project = Awaited<ReturnType<typeof openProject>>
