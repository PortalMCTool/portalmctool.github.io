// Use the same saved palette and toggle order as Zensical at /docs/.
(() => {
  const key = '/docs/.__palette'
  const system = matchMedia('(prefers-color-scheme: light)')
  const modes = [
    { name: 'system preference', media: '(prefers-color-scheme)', path: 'M12 2v2M2 12h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M12 7a5 5 0 1 0 5 5 4 4 0 0 1-5-5ZM18 10h4M20 8v4' },
    { name: 'light mode', media: '(prefers-color-scheme: light)', path: 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z' },
    { name: 'dark mode', media: '(prefers-color-scheme: dark)', path: 'M20.9 13A9 9 0 1 1 11 3.1 7 7 0 0 0 20.9 13Z' },
  ]

  function read() {
    try {
      const index = JSON.parse(localStorage.getItem(key))?.index
      if (Number.isInteger(index) && modes[index]) return index
    } catch { /* Storage may be unavailable. */ }
    return 2
  }

  let index = read()
  const light = () => index === 1 || (index === 0 && system.matches)

  function apply() {
    document.documentElement.dataset.theme = light() ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]').content = light() ? '#ffffff' : '#141518'
    for (const toggle of document.querySelectorAll('portal-theme')) toggle.update()
  }

  function cycle() {
    index = (index + 1) % modes.length
    apply()
    const color = {
      media: modes[index].media, scheme: light() ? 'default' : 'slate',
      primary: 'custom', accent: 'custom',
    }
    try { localStorage.setItem(key, JSON.stringify({ index, color })) } catch { /* Session only. */ }
  }

  customElements.define('portal-theme', class extends HTMLElement {
    connectedCallback() {
      if (!this.firstChild) {
        this.innerHTML = '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button>'
        this.firstChild.addEventListener('click', cycle)
      }
      this.update()
    }

    update() {
      const label = 'Switch to ' + modes[(index + 1) % modes.length].name
      this.firstChild.title = label
      this.firstChild.setAttribute('aria-label', label)
      this.querySelector('path').setAttribute('d', modes[index].path)
    }
  })

  function sync() {
    index = read()
    apply()
  }
  system.addEventListener('change', apply)
  window.addEventListener('storage', event => { if (event.key === key) sync() })
  window.addEventListener('pageshow', event => { if (event.persisted) sync() })
  apply()
})()
