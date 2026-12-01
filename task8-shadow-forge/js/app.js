;(() => {
  'use strict'

  // ================================================================== constants
  const STORAGE_KEY = 'devlab:shadowforge:presets'
  const MAX_LAYERS = 6
  const DEFAULT_LAYER = { x: 0, y: 10, blur: 25, spread: 0, color: '#0f172a', opacity: 25, inset: false }

  const BUILTIN_PRESETS = [
    { name: 'Soft', layers: [{ x: 0, y: 4, blur: 12, spread: 0, color: '#0f172a', opacity: 10, inset: false }] },
    { name: 'Medium', layers: [{ x: 0, y: 10, blur: 25, spread: 0, color: '#0f172a', opacity: 25, inset: false }] },
    { name: 'Hard', layers: [{ x: 8, y: 8, blur: 0, spread: 0, color: '#0f172a', opacity: 100, inset: false }] },
    {
      name: 'Smooth',
      layers: [
        { x: 0, y: 1, blur: 2, spread: 0, color: '#0f172a', opacity: 7, inset: false },
        { x: 0, y: 4, blur: 8, spread: 0, color: '#0f172a', opacity: 7, inset: false },
        { x: 0, y: 12, blur: 24, spread: -4, color: '#0f172a', opacity: 10, inset: false },
        { x: 0, y: 32, blur: 64, spread: -12, color: '#0f172a', opacity: 18, inset: false },
      ],
    },
    { name: 'Lifted', layers: [{ x: 0, y: 24, blur: 48, spread: -12, color: '#0f172a', opacity: 35, inset: false }] },
    { name: 'Pressed', layers: [{ x: 0, y: 3, blur: 8, spread: 0, color: '#0f172a', opacity: 35, inset: true }] },
    {
      name: 'Neumorph',
      layers: [
        { x: 12, y: 12, blur: 24, spread: 0, color: '#a3b1c6', opacity: 70, inset: false },
        { x: -12, y: -12, blur: 24, spread: 0, color: '#ffffff', opacity: 100, inset: false },
      ],
      bg: '#e0e5ec',
      box: '#e0e5ec',
    },
    { name: 'Glow', layers: [{ x: 0, y: 0, blur: 40, spread: 4, color: '#8b5cf6', opacity: 65, inset: false }] },
    {
      name: 'Retro',
      layers: [
        { x: 6, y: 6, blur: 0, spread: 0, color: '#f472b6', opacity: 100, inset: false },
        { x: 12, y: 12, blur: 0, spread: 0, color: '#38bdf8', opacity: 100, inset: false },
      ],
    },
  ]

  // ================================================================== helpers
  const $ = (s) => document.querySelector(s)
  const clone = (v) => JSON.parse(JSON.stringify(v))
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
  const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v)

  function hexToRgba(hex, opacity) {
    const n = parseInt(hex.slice(1), 16)
    const a = Math.round(opacity) / 100
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
  }

  const px = (v) => (v === 0 ? '0' : `${v}px`)
  const layerToCss = (l) =>
    `${l.inset ? 'inset ' : ''}${px(l.x)} ${px(l.y)} ${px(l.blur)} ${px(l.spread)} ${hexToRgba(l.color, l.opacity)}`
  const shadowValue = (layers) => layers.map(layerToCss).join(',\n    ')

  const storage = {
    read() {
      try {
        const v = JSON.parse(localStorage.getItem(STORAGE_KEY))
        return Array.isArray(v) ? v : []
      } catch {
        return []
      }
    },
    write(v) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(v))
      } catch {
        toast('Could not save — storage is unavailable')
      }
    },
  }

  // ================================================================== state
  const state = {
    layers: [clone(DEFAULT_LAYER)],
    active: 0,
    format: 'css',
    bg: '#f1f5f9',
    box: '#ffffff',
    radius: 24,
    custom: storage.read(),
  }

  // ================================================================== DOM refs
  const form = $('#layer-form')
  const layersEl = $('#layers')
  const box = $('#box')
  const stage = $('#stage')
  const codeText = $('#code-text')
  const presetsEl = $('#presets')
  const colorText = $('#ctl-color-text')

  // ================================================================== render
  function renderLayers() {
    layersEl.replaceChildren(
      ...state.layers.map((layer, i) => {
        const li = document.createElement('li')
        li.className = `layer${i === state.active ? ' is-active' : ''}`

        const select = document.createElement('button')
        select.type = 'button'
        select.className = 'layer__select'
        select.setAttribute('aria-pressed', i === state.active)
        select.innerHTML = `<span class="layer__swatch" style="--c:${hexToRgba(layer.color, Math.max(layer.opacity, 20))}"></span>`
        const label = document.createElement('span')
        label.className = 'layer__label'
        label.textContent = `${layer.inset ? 'Inset · ' : ''}${layer.x}, ${layer.y}, ${layer.blur}, ${layer.spread}`
        const title = document.createElement('strong')
        title.textContent = `Layer ${i + 1}`
        const text = document.createElement('span')
        text.className = 'layer__text'
        text.append(title, label)
        select.append(text)
        select.addEventListener('click', () => {
          state.active = i
          renderAll()
        })

        const remove = document.createElement('button')
        remove.type = 'button'
        remove.className = 'layer__remove'
        remove.setAttribute('aria-label', `Remove layer ${i + 1}`)
        remove.textContent = '✕'
        remove.disabled = state.layers.length === 1
        remove.addEventListener('click', () => {
          state.layers.splice(i, 1)
          state.active = clamp(state.active >= i ? state.active - 1 : state.active, 0, state.layers.length - 1)
          renderAll()
        })

        li.append(select, remove)
        return li
      }),
    )
    $('#add-layer').disabled = state.layers.length >= MAX_LAYERS
  }

  function renderForm() {
    const layer = state.layers[state.active]
    $('#layer-number').textContent = state.active + 1
    for (const key of ['x', 'y', 'blur', 'spread', 'opacity']) {
      form.elements[key].value = layer[key]
      form.querySelector(`.num[data-for="${key}"]`).value = layer[key]
      paintRange(form.elements[key])
    }
    form.elements.color.value = layer.color
    if (document.activeElement !== colorText) colorText.value = layer.color
    form.elements.inset.checked = layer.inset
  }

  /** Fill the slider track up to the thumb (cross-browser). */
  function paintRange(input) {
    const pct = ((input.value - input.min) / (input.max - input.min)) * 100
    input.style.setProperty('--fill', `${pct}%`)
  }

  function renderPreview() {
    const value = state.layers.map(layerToCss).join(', ')
    box.style.boxShadow = value
    box.style.borderRadius = `${state.radius}px`
    box.style.background = state.box
    stage.style.background = state.bg
    $('#bg-color').value = state.bg
    $('#box-color').value = state.box
    $('#radius').value = state.radius
  }

  function renderCode() {
    let text
    if (state.format === 'css') {
      text =
        `.element {\n  box-shadow: ${shadowValue(state.layers)};\n` +
        (state.radius ? `  border-radius: ${state.radius}px;\n` : '') +
        `}`
    } else {
      // Tailwind arbitrary value: spaces → underscores, no line breaks
      const value = state.layers.map(layerToCss).join(',').replace(/,\s+/g, ',').replace(/\s/g, '_')
      text = `shadow-[${value}]` + (state.radius ? ` rounded-[${state.radius}px]` : '')
    }
    codeText.textContent = text
    document.querySelectorAll('.tabs [role="tab"]').forEach((t) => {
      t.setAttribute('aria-selected', String(t.dataset.format === state.format))
    })
  }

  function renderPresets() {
    const all = [...BUILTIN_PRESETS.map((p) => ({ ...p, builtin: true })), ...state.custom]
    presetsEl.replaceChildren(
      ...all.map((preset, i) => {
        const wrap = document.createElement('div')
        wrap.className = 'preset'
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'preset__btn'
        btn.style.setProperty('--swatch-bg', preset.bg || '#f1f5f9')
        const sample = document.createElement('span')
        sample.className = 'preset__sample'
        sample.style.boxShadow = preset.layers.map(layerToCss).join(', ')
        sample.style.background = preset.box || '#fff'
        const name = document.createElement('span')
        name.className = 'preset__name'
        name.textContent = preset.name
        btn.append(sample, name)
        btn.addEventListener('click', () => applyPreset(preset))
        wrap.append(btn)

        if (!preset.builtin) {
          const del = document.createElement('button')
          del.type = 'button'
          del.className = 'preset__delete'
          del.setAttribute('aria-label', `Delete preset ${preset.name}`)
          del.textContent = '✕'
          del.addEventListener('click', () => {
            state.custom.splice(i - BUILTIN_PRESETS.length, 1)
            storage.write(state.custom)
            renderPresets()
            toast('Preset deleted')
          })
          wrap.append(del)
        }
        return wrap
      }),
    )
  }

  function renderAll() {
    renderLayers()
    renderForm()
    renderPreview()
    renderCode()
    syncHash()
  }

  // ================================================================== URL sharing
  function syncHash() {
    const payload = { l: state.layers, b: state.bg, x: state.box, r: state.radius }
    history.replaceState(null, '', `#${btoa(JSON.stringify(payload))}`)
  }

  function loadFromHash() {
    if (location.hash.length < 2) return
    try {
      const data = JSON.parse(atob(location.hash.slice(1)))
      if (!Array.isArray(data.l) || !data.l.length) return
      state.layers = data.l.slice(0, MAX_LAYERS).map((l) => ({
        x: clamp(Number(l.x) || 0, -200, 200),
        y: clamp(Number(l.y) || 0, -200, 200),
        blur: clamp(Number(l.blur) || 0, 0, 300),
        spread: clamp(Number(l.spread) || 0, -200, 200),
        color: isHex(l.color) ? l.color : DEFAULT_LAYER.color,
        opacity: clamp(Number(l.opacity) || 0, 0, 100),
        inset: Boolean(l.inset),
      }))
      if (isHex(data.b)) state.bg = data.b
      if (isHex(data.x)) state.box = data.x
      state.radius = clamp(Number(data.r) || 0, 0, 120)
    } catch {
      /* ignore malformed links */
    }
  }

  // ================================================================== actions
  function applyPreset(preset) {
    state.layers = clone(preset.layers)
    state.active = 0
    state.bg = preset.bg || '#f1f5f9'
    state.box = preset.box || '#ffffff'
    renderAll()
    toast(`Applied “${preset.name}”`)
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text)
      toast(message)
    } catch {
      // Fallback for file:// or older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.append(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      toast(ok ? message : 'Copy failed — select the text manually')
    }
  }

  let toastTimer
  function toast(message) {
    const el = $('#toast')
    el.textContent = message
    el.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2000)
  }

  // ================================================================== events
  form.addEventListener('input', (e) => {
    const t = e.target
    const layer = state.layers[state.active]
    if (t.type === 'range') {
      layer[t.name] = Number(t.value)
    } else if (t.classList.contains('num')) {
      if (t.value === '' || Number.isNaN(Number(t.value))) return
      const range = form.elements[t.dataset.for]
      layer[t.dataset.for] = clamp(Number(t.value), t.dataset.for === 'opacity' ? 0 : -300, t.dataset.for === 'opacity' ? 100 : 300)
      if (t.dataset.for === 'blur') layer.blur = Math.max(0, layer.blur)
      // Let typed values exceed the slider range while keeping the slider in bounds.
      range.value = layer[t.dataset.for]
    } else if (t.name === 'color') {
      layer.color = t.value
      colorText.value = t.value
    } else if (t === colorText) {
      const v = t.value.startsWith('#') ? t.value : `#${t.value}`
      if (!isHex(v)) return
      layer.color = v.toLowerCase()
    } else if (t.name === 'inset') {
      layer.inset = t.checked
    }
    renderLayers()
    renderPreview()
    renderCode()
    if (t.type === 'range') {
      form.querySelector(`.num[data-for="${t.name}"]`).value = t.value
      paintRange(t)
    }
    if (t.classList.contains('num')) paintRange(form.elements[t.dataset.for])
    if (t.name === 'color') form.elements.color.value = layer.color
    syncHash()
  })

  colorText.addEventListener('blur', () => (colorText.value = state.layers[state.active].color))
  form.addEventListener('submit', (e) => e.preventDefault())

  $('#add-layer').addEventListener('click', () => {
    if (state.layers.length >= MAX_LAYERS) return
    const base = state.layers[state.active]
    state.layers.push({ ...base, y: base.y + 8, blur: base.blur + 10, opacity: Math.max(8, base.opacity - 8) })
    state.active = state.layers.length - 1
    renderAll()
  })

  $('#bg-color').addEventListener('input', (e) => {
    state.bg = e.target.value
    renderPreview()
    syncHash()
  })
  $('#box-color').addEventListener('input', (e) => {
    state.box = e.target.value
    renderPreview()
    syncHash()
  })
  $('#radius').addEventListener('input', (e) => {
    state.radius = Number(e.target.value)
    renderPreview()
    renderCode()
    syncHash()
  })

  document.querySelectorAll('.tabs [role="tab"]').forEach((tab) =>
    tab.addEventListener('click', () => {
      state.format = tab.dataset.format
      renderCode()
    }),
  )

  $('#copy-btn').addEventListener('click', () => copy(codeText.textContent, 'Code copied to clipboard'))
  $('#share-btn').addEventListener('click', () => copy(location.href, 'Shareable link copied'))

  $('#reset-btn').addEventListener('click', () => {
    state.layers = [clone(DEFAULT_LAYER)]
    state.active = 0
    state.bg = '#f1f5f9'
    state.box = '#ffffff'
    state.radius = 24
    renderAll()
    toast('Reset to default')
  })

  $('#save-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const input = $('#preset-name')
    const name = input.value.trim().slice(0, 24) || `Custom ${state.custom.length + 1}`
    input.value = ''
    state.custom.push({ name, layers: clone(state.layers), bg: state.bg, box: state.box })
    storage.write(state.custom)
    renderPresets()
    toast(`Saved “${name}”`)
  })

  // ================================================================== init
  loadFromHash()
  renderAll()
  renderPresets()
})()
