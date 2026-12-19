import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BlobWriter, TextReader, ZipWriter } from '@zip.js/zip.js'
import { openProject } from '../src/project/archive.ts'
import { catalogView } from '../src/catalog/catalog-view.ts'
import { EditorSession } from '../src/config/session.ts'

async function pack(version = 1) {
  const zip = new ZipWriter(new BlobWriter())
  const manifest = { format_version: version, pack: { name: 'Example' } }
  const items = ['a:gem', 'a:apple', 'b:apple'].map(id => ({
    type: 'modern', id, icon: 'icons/shared.png', variants: [],
  }))
  const files = { manifest, items, blocks: [], fonts: [], portal: { items: { modern: { 'b:*': { exclude: true } } } } }
  for (const [name, data] of Object.entries(files)) {
    await zip.add(name + '.json', new TextReader(JSON.stringify(data)))
  }
  return zip.close()
}

test('a catalog opens before decoding images and supports filters independently of Lit', async () => {
  const project = await openProject(await pack())
  try {
    const s = new EditorSession(project.config)
    const view = catalogView(project, s.resolve, s.config)
    assert.equal(view.total, 3)
    assert.equal(view.groups.get('a'), 2)
    const result = catalogView(project, s.resolve, s.config, {
      ...view.filters, query: 'APPLE', filter: 'Excluded',
    })
    assert.deepEqual(result.rows.map(e => e.id), ['b:apple'])
    assert.equal(result.statusOf(result.rows[0]), 'Excluded')
    await assert.rejects(project.images.acquire('icons/shared.png'), /Missing/)
    project.images.release('icons/shared.png')
  } finally {
    await project.close()
  }
})

test('unsupported archive versions are rejected', async () => {
  await assert.rejects(openProject(await pack(2)), /Unsupported Portal archive/)
})

test('opens biome-only archives and merges standalone portal.json biomes into the catalog view', async () => {
  const zip = new ZipWriter(new BlobWriter())
  await zip.add('manifest.json', new TextReader(JSON.stringify({ format_version: 1, pack: { name: 'Biomes' } })))
  await zip.add('items.json', new TextReader('[]'))
  await zip.add('blocks.json', new TextReader('[]'))
  await zip.add('fonts.json', new TextReader('[]'))
  await zip.add('biomes.json', new TextReader(JSON.stringify([
    { id: 'stellarity:crystal_crags', sky_color: '#1a0a2e', water_color: '#6b4ce6' },
  ])))
  await zip.add('portal.json', new TextReader(JSON.stringify({
    format_version: 1,
    biomes: {
      'stellarity:*': { tags: ['the_end'] },
      'custom:nebula': { sky_color: '#102030' },
    },
  })))

  const project = await openProject(await zip.close())
  try {
    const s = new EditorSession(project.config)
    const view = catalogView(project, s.resolve, s.config)
    assert.equal(view.filters.section, 'biomes')
    assert.equal(view.biomeCount, 2)
    assert.deepEqual(view.rows.map(r => r.id), ['stellarity:crystal_crags', 'custom:nebula'])
    assert.equal(view.statusOf(view.rows[0]), 'Configured')

    const datapackTab = catalogView(project, s.resolve, s.config, { ...view.filters, tab: 1 })
    assert.deepEqual(datapackTab.rows.map(r => r.id), ['stellarity:crystal_crags'])
    const standaloneTab = catalogView(project, s.resolve, s.config, { ...view.filters, tab: 2 })
    assert.deepEqual(standaloneTab.rows.map(r => r.id), ['custom:nebula'])
  } finally {
    await project.close()
  }
})
