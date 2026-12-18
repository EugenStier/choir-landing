export type Pt = [number, number]
export type Curve = [Pt, Pt, Pt, Pt]

/** Точка на кубической кривой Безье. */
export function cubicAt([p0, p1, p2, p3]: Curve, t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const c = 3 * u * t * t
  const d = t * t * t
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ]
}

function tangentAt(curve: Curve, t: number): Pt {
  const [x1, y1] = cubicAt(curve, Math.max(0, t - 0.01))
  const [x2, y2] = cubicAt(curve, Math.min(1, t + 0.01))
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  return [(x2 - x1) / len, (y2 - y1) / len]
}

// Детерминированный «шум», чтобы хвоя выглядела живой, но рисунок не менялся между рендерами.
function jitter(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const r1 = (n: number) => Math.round(n * 10) / 10

export type FirLayers = { dark: string; mid: string; light: string }

/**
 * Еловая лапа вдоль кривой: хвоинки по обе стороны стебля тремя слоями
 * (тёмный — глубина, светлый — верхушки). Возвращает SVG-пути для каждого слоя.
 */
export function firBranch(
  curve: Curve,
  { steps, lenStart, lenEnd, seed = 1 }: { steps: number; lenStart: number; lenEnd: number; seed?: number },
): FirLayers {
  const layers = [
    { angle: 64, k: 1.0 },
    { angle: 48, k: 0.84 },
    { angle: 32, k: 0.66 },
  ]
  const out = ['', '', '']
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const [x, y] = cubicAt(curve, t)
    const [tx, ty] = tangentAt(curve, t)
    const nx = -ty
    const ny = tx
    // к кончику лапа сужается и закругляется
    const taper = t > 0.9 ? 1 - (t - 0.9) * 6 : 1
    const base = (lenStart + (lenEnd - lenStart) * t) * Math.max(taper, 0.35)
    for (const side of [-1, 1]) {
      layers.forEach((layer, li) => {
        const a = (layer.angle * Math.PI) / 180
        const wobble = (jitter(i, seed + li + side * 3) - 0.5) * 0.18
        const aa = a + wobble
        const dx = tx * Math.cos(aa) + nx * side * Math.sin(aa)
        const dy = ty * Math.cos(aa) + ny * side * Math.sin(aa)
        const len = base * layer.k * (0.82 + 0.36 * jitter(i * 3 + li, seed + side))
        out[li] += `M${r1(x)} ${r1(y)}L${r1(x + dx * len)} ${r1(y + dy * len)}`
      })
    }
  }
  return { dark: out[0], mid: out[1], light: out[2] }
}

export function curvePath([p0, p1, p2, p3]: Curve): string {
  return `M${p0[0]} ${p0[1]}C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`
}
