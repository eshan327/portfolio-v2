import { createRenderer, knotNames } from './renderer'

// Keep pointer and animation state local to the canvas. Only shape changes
// need a React render to update the label.
export function attachKnot(
  button: HTMLButtonElement,
  canvas: HTMLCanvasElement,
  onChange: (index: number) => void
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  button.hidden = false
  const draw = createRenderer(ctx)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const weights = knotNames.map<number>((_, i) => (i === 0 ? 1 : 0))
  let pixelRatio = 1
  let selected = 0,
    time = 0,
    previous = 0,
    frame = 0,
    visible = false
  let yaw = 0,
    pitch = 0,
    targetX = 0,
    targetY = 0,
    vx = 0,
    vy = 0
  let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null
  let moved = false

  function render() {
    const t = reduced.matches ? 0 : time
    draw({
      weights,
      pixelRatio,
      time: t,
      yaw: -0.22 + yaw + 0.22 * Math.sin(t * 0.52),
      pitch: 0.24 + pitch + 0.15 * Math.sin(t * 0.72),
      roll: 0.15 + 0.12 * Math.sin(t * 0.39),
    })
  }

  function animate(now: number) {
    frame = requestAnimationFrame(animate)
    const idle = !drag && weights[selected] > 0.999 && Math.abs(vx) + Math.abs(vy) < 0.04
    if (idle && now - previous < 31) return
    const dt = Math.max(0, Math.min((now - previous) / 1000, 0.045))
    previous = now
    time += dt

    // A damped spring carries the motion through release, then settles back.
    const stiffness = drag ? 520 : 85
    const damping = Math.exp(-dt * (drag ? 26 : 9))
    vx = (vx + (targetX - yaw) * dt * stiffness) * damping
    vy = (vy + (targetY - pitch) * dt * stiffness) * damping
    yaw += vx * dt
    pitch += vy * dt
    const ease = 1 - Math.exp(-dt * 5)
    weights.forEach((w, i) => {
      weights[i] += ((i === selected ? 1 : 0) - w) * ease
    })
    render()
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    const ratio = Math.min(devicePixelRatio, 2.5)
    const cssWidth = canvas.clientWidth
    const cssHeight = canvas.clientHeight
    if (!cssWidth || !cssHeight) return
    const width = Math.round(cssWidth * ratio)
    const height = Math.round(cssHeight * ratio)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    pixelRatio = width / cssWidth
    if (reduced.matches) {
      weights.forEach((_, i) => {
        weights[i] = i === selected ? 1 : 0
      })
      vx = vy = 0
      yaw = drag ? targetX : 0
      pitch = drag ? targetY : 0
    } else {
      previous = performance.now()
      frame = requestAnimationFrame(animate)
    }
    render()
  }

  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    moved = false
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }
    button.setPointerCapture(e.pointerId)
  }

  function move(e: PointerEvent) {
    if (!e.isPrimary || (drag && e.pointerId !== drag.id)) return
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (!moved && Math.hypot(dx, dy) < 5) return
      moved = true
      targetX = drag.yaw + (dx / canvas.clientWidth) * Math.PI * 2
      targetY = drag.pitch - (dy / canvas.clientHeight) * Math.PI * 2
      if (reduced.matches) {
        yaw = targetX
        pitch = targetY
        render()
      }
    } else if (e.pointerType !== 'touch' && !reduced.matches) {
      const bounds = canvas.getBoundingClientRect()
      targetX = ((e.clientX - bounds.left) / bounds.width - 0.5) * 0.8
      targetY = (0.5 - (e.clientY - bounds.top) / bounds.height) * 0.7
    }
  }

  function release(e: PointerEvent) {
    if (!e.isPrimary || (drag && drag.id !== e.pointerId)) return
    drag = null
    targetX = targetY = 0
    if (reduced.matches && (yaw || pitch)) refresh()
  }

  function change(e: MouseEvent) {
    if (moved && e.detail > 0) return
    selected = (selected + 1) % knotNames.length
    onChange(selected)
    if (reduced.matches) refresh()
    else vx += 5
  }

  const resize = new ResizeObserver(refresh)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  resize.observe(canvas)
  intersection.observe(canvas)
  const events = new AbortController()
  const { signal } = events
  reduced.addEventListener('change', refresh, { signal })
  document.addEventListener('visibilitychange', refresh, { signal })
  button.addEventListener('pointerdown', down, { signal })
  button.addEventListener('pointermove', move, { signal })
  button.addEventListener('pointerleave', release, { signal })
  button.addEventListener('lostpointercapture', release, { signal })
  button.addEventListener('click', change, { signal })
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    intersection.disconnect()
    events.abort()
  }
}
