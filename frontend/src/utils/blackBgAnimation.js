/*
  Starfield background animation for dark login screens
  - Layered parallax stars (slow/medium/fast)
  - Soft twinkle
  - Bottom purple glow gradient like the reference
*/

let animationState = null

export function initBlackBgAnimation(options = {}) {
  if (animationState) return destroyBlackBgAnimation()

  const container = options.container || document.body

  const canvas = document.createElement('canvas')
  canvas.className = 'bg-canvas'
  canvas.style.position = 'fixed'
  canvas.style.inset = '0'
  canvas.style.zIndex = '0'
  canvas.style.pointerEvents = 'none'
  canvas.style.background = '#0a1224'
  container.appendChild(canvas)

  const ctx = canvas.getContext('2d', { alpha: false })

  let width = 0
  let height = 0
  let dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1))

  const layers = [
    { count: 120, speed: 0.02, size: [0.6, 1.2], stars: [] }, // far
    { count: 80,  speed: 0.05, size: [0.8, 1.6], stars: [] }, // mid
    { count: 40,  speed: 0.12, size: [1.0, 2.2], stars: [] }, // near
  ]

  let rafId = null
  let lastTs = 0

  function resize() {
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    seedStars()
  }

  function rand(min, max) { return Math.random() * (max - min) + min }

  function seedStars() {
    for (const layer of layers) {
      layer.stars.length = 0
      for (let i = 0; i < layer.count; i++) {
        layer.stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: rand(layer.size[0], layer.size[1]),
          baseAlpha: rand(0.25, 0.6),
          phase: Math.random() * Math.PI * 2
        })
      }
    }
  }

  function drawGradientBackdrop() {
    // Vertical deep blue to purple glow bottom
    const grad = ctx.createLinearGradient(0, 0, 0, height)
    grad.addColorStop(0, '#0a1224')
    grad.addColorStop(0.65, '#0c1630')
    grad.addColorStop(1, '#4b2fd6')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)

    // Vignette
    const vignette = ctx.createRadialGradient(width/2, height/2, Math.min(width, height)*0.4, width/2, height/2, Math.max(width, height)*0.8)
    vignette.addColorStop(0, 'rgba(0,0,0,0)')
    vignette.addColorStop(1, 'rgba(0,0,0,0.35)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, width, height)
  }

  function step(ts) {
    const dt = Math.min(33, ts - (lastTs || ts)) / 1000
    lastTs = ts

    drawGradientBackdrop()

    // Draw stars per layer (parallax drift downward + slight horizontal sway)
    for (const layer of layers) {
      const speedY = layer.speed * height
      for (const s of layer.stars) {
        s.y += speedY * dt
        s.x += Math.sin((s.y + s.phase * 50) * 0.002) * layer.speed * 8
        if (s.y > height + 5) { s.y = -5; s.x = Math.random() * width }
        const alpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(s.phase + ts * 0.0008))
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    rafId = requestAnimationFrame(step)
  }

  function onVisibilityChange() {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = null
    } else if (!rafId) {
      lastTs = 0
      rafId = requestAnimationFrame(step)
    }
  }

  // init
  resize()
  rafId = requestAnimationFrame(step)
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', onVisibilityChange)

  animationState = { canvas, resize, onVisibilityChange, rafId }

  return destroyBlackBgAnimation
}

export function destroyBlackBgAnimation() {
  if (!animationState) return () => {}
  const { canvas, resize, onVisibilityChange, rafId } = animationState
  if (rafId) cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
  animationState = null
  return () => {}
}
