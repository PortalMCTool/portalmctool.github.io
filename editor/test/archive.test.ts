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
