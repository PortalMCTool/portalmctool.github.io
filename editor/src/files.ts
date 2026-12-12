export async function readConfig(file: File) {
  if (file.size > 64 * 1024 * 1024) throw Error('Config exceeds 64 MiB.')
  return file.text()
}

export function downloadConfig(json: string) {
  const link = document.createElement('a')
  link.download = 'portal.json'
  link.href = URL.createObjectURL(new Blob([json + '\n'], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
