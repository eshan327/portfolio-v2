const tau = Math.PI * 2
const samples = 360
const threads = 40

type Point = [number, number, number]

// Rotate the cross-section around the torus axis at the winding rate.
// This keeps the strands smooth even where the path makes a very tight turn.
function curve(position: (t: number) => Point, winding: number, twist: number, radius: number) {
  return Array.from({ length: samples }, (_, i) => {
    const t = (i * tau) / samples
    const [x, y, z] = position(t)
    const angle = twist * t + 0.45 * Math.sin(3 * t + 0.5)
    const c = radius * Math.cos(angle),
      s = radius * Math.sin(angle)
    const nx = Math.sin(winding * t),
      ny = -Math.cos(winding * t)
    return [x, y, z, nx * c, ny * c, s, -nx * s, -ny * s, c]
  })
}

const strands = Array.from({ length: threads }, (_, j) => {
  const theta = (j * tau) / threads
  return [Math.cos(theta), 0.61 * Math.sin(theta)]
})

const knots = {
  Trefoil: curve(
    t => [
      2 * Math.sin(2 * t) + 1.19 * Math.sin(t),
      -2 * Math.cos(2 * t) + 1.19 * Math.cos(t),
      1.16 * Math.sin(3 * t),
    ],
    2,
    2,
    0.73
  ),
  Cinquefoil: curve(
    t => [
      (2 + 0.79 * Math.cos(5 * t)) * Math.sin(2 * t),
      -(2 + 0.79 * Math.cos(5 * t)) * Math.cos(2 * t),
      0.76 * Math.sin(5 * t),
    ],
    2,
    3,
    0.45
  ),
  'Figure-eight': curve(
    t => [
      (2 + Math.cos(2 * t)) * Math.sin(3 * t),
      -(2 + Math.cos(2 * t)) * Math.cos(3 * t),
      1.18 * Math.sin(4 * t),
    ],
    3,
    2,
    0.52
  ),
}

export const knotNames = Object.keys(knots)
const curves = Object.values(knots)

type Frame = {
  weights: readonly number[]
  pixelRatio: number
  time: number
  yaw: number
  pitch: number
  roll: number
}

export function createRenderer(ctx: CanvasRenderingContext2D) {
  const coords = new Float32Array(threads * samples * 2)
  const section = new Float64Array(9)
  const offsets = new Float64Array(threads * 2)

  return function draw({ weights, pixelRatio, time, yaw, pitch, roll }: Frame) {
    const { width, height } = ctx.canvas
    const sx = Math.sin(pitch),
      cx = Math.cos(pitch)
    const sy = Math.sin(yaw),
      cy = Math.cos(yaw)
    const sz = Math.sin(roll),
      cz = Math.cos(roll)
    const phase = 0.45 + 0.52 * Math.sin(time * 0.66)
    const c = Math.cos(phase),
      s = Math.sin(phase)
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity

    // Every sample on a strand uses the same cross-section offset.
    for (let j = 0; j < threads; j++) {
      const [a, b] = strands[j]
      offsets[2 * j] = c * a - s * b
      offsets[2 * j + 1] = s * a + c * b
    }

    for (let i = 0; i < samples; i++) {
      // Blend corresponding points so the strands stay continuous during a change.
      section.fill(0)
      for (let shape = 0; shape < curves.length; shape++) {
        const point = curves[shape][i]
        for (let k = 0; k < section.length; k++) section[k] += point[k] * weights[shape]
      }
      for (let j = 0; j < threads; j++) {
        const u = offsets[2 * j]
        const v = offsets[2 * j + 1]
        const x = section[0] + u * section[3] + v * section[6]
        const y = section[1] + u * section[4] + v * section[7]
        const z = section[2] + u * section[5] + v * section[8]
        const horizontal = x * cy + z * sy
        const depth = z * cy - x * sy
        const vertical = y * cx - depth * sx
        const perspective = 17 / (17 - y * sx - depth * cx)
        const px = (horizontal * cz - vertical * sz) * perspective
        const py = (horizontal * sz + vertical * cz) * perspective
        const offset = (j * samples + i) * 2
        coords[offset] = px
        coords[offset + 1] = py
        left = Math.min(left, px)
        right = Math.max(right, px)
        top = Math.min(top, py)
        bottom = Math.max(bottom, py)
      }
    }

    const scale = 0.95 * Math.min(width / (right - left), height / (bottom - top))
    ctx.resetTransform()
    ctx.clearRect(0, 0, width, height)
    ctx.translate(width / 2, height / 2)
    ctx.scale(scale, scale)
    ctx.translate(-(left + right) / 2, -(top + bottom) / 2)

    const ink = ctx.createLinearGradient(left, top, right, bottom)
    ink.addColorStop(0, '#1832a2')
    ink.addColorStop(0.38, '#2156ef')
    ink.addColorStop(0.69, '#13258c')
    ink.addColorStop(1, '#427afa')
    ctx.strokeStyle = ink
    ctx.lineWidth = Math.max(0.011, (pixelRatio * 0.55) / scale)
    ctx.lineJoin = 'round'
    for (let j = 0; j < threads; j++) {
      ctx.globalAlpha = 0.69 + 0.18 * Math.cos((j * tau) / threads - time * 1.8)
      ctx.beginPath()
      for (let i = 0; i < samples; i++) {
        const offset = (j * samples + i) * 2
        ctx.lineTo(coords[offset], coords[offset + 1])
      }
      ctx.closePath()
      ctx.stroke()
    }
  }
}
