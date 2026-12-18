import type { ReactNode } from 'react'
import { cubicAt, curvePath, firBranch, type Curve, type FirLayers } from './fir'

const LIGHT_COLORS = ['#ffd75e', '#ff6b6b', '#7fe0ff', '#ffb347']

function Fir({ layers, width }: { layers: FirLayers; width: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeWidth={width}>
      <path d={layers.dark} stroke="#0e4430" />
      <path d={layers.mid} stroke="#1d7a4b" strokeWidth={width * 0.85} />
      <path d={layers.light} stroke="#4aae72" strokeWidth={width * 0.65} />
    </g>
  )
}

function Bauble({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g>
      <line x1={x} y1={y - r - 8} x2={x} y2={y - r} stroke="#d9c27a" strokeWidth="1" />
      <rect x={x - r * 0.3} y={y - r - 4} width={r * 0.6} height="4" rx="1" fill="#c9a43f" />
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x} cy={y} r={r} fill="url(#xm-shine)" />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.25} ry={r * 0.4} fill="#fff" opacity="0.55" transform={`rotate(25 ${x - r * 0.35} ${y - r * 0.4})`} />
    </g>
  )
}

function Cone({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 -22 C12 -18 16 -4 12 10 C8 22 -8 22 -12 10 C-16 -4 -12 -18 0 -22Z" fill="#6b4529" />
      <path d="M-12 -8 Q0 -2 12 -8 M-13 0 Q0 7 13 0 M-11 8 Q0 15 11 8 M-6 -15 Q0 -11 6 -15" fill="none" stroke="#3f2616" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M-8 -6 Q-2 -12 4 -10" fill="none" stroke="#a37a52" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

function Berries({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#c8323c">
      <circle cx={x} cy={y} r="4" /><circle cx={x + 7} cy={y + 4} r="4" /><circle cx={x - 6} cy={y + 5} r="4" />
      <circle cx={x - 1} cy={y - 1} r="1.2" fill="#fff" opacity="0.7" />
      <circle cx={x + 6} cy={y + 3} r="1.2" fill="#fff" opacity="0.7" />
    </g>
  )
}

function Bow({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 2 L-14 30 L-5 25 L-1 34 L4 6Z" fill="#a8252f" />
      <path d="M3 2 L14 30 L5 25 L1 34 L-4 6Z" fill="#b92a35" />
      <path d="M0 0 C-30 -22 -38 8 -13 12Z" fill="#c8323c" />
      <path d="M0 0 C30 -22 38 8 13 12Z" fill="#d23a44" />
      <circle r="6" fill="#e24b55" />
    </g>
  )
}

function Lights({ curve, ts, offset = 0, glow = 9 }: { curve: Curve; ts: number[]; offset?: number; glow?: number }): ReactNode {
  return ts.map((t, i) => {
    const [x, y] = cubicAt(curve, t)
    const c = LIGHT_COLORS[(i + offset) % LIGHT_COLORS.length]
    return (
      <g key={`${t}-${i}`} className="twinkle">
        <circle cx={x} cy={y} r={glow} fill={c} opacity="0.28" />
        <circle cx={x} cy={y} r={glow * 0.42} fill={c} />
      </g>
    )
  })
}

const defs = (
  <defs>
    <radialGradient id="xm-shine" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
      <stop offset="0.6" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.3" />
    </radialGradient>
  </defs>
)

// ── Гирлянда: правый верх, подвешена под шапкой, до 30% ширины экрана ──
const swagA: Curve = [[612, 4], [560, 128], [380, 140], [306, 10]]
const swagB: Curve = [[306, 10], [250, 104], [84, 112], [-12, 8]]
const swagALayers = firBranch(swagA, { steps: 46, lenStart: 20, lenEnd: 20, seed: 3 })
const swagBLayers = firBranch(swagB, { steps: 40, lenStart: 19, lenEnd: 19, seed: 9 })

export function ChristmasGarland() {
  const [ax, ay] = cubicAt(swagA, 0.5)
  const [bx, by] = cubicAt(swagB, 0.5)
  const [a1x, a1y] = cubicAt(swagA, 0.3)
  const [b1x, b1y] = cubicAt(swagB, 0.28)
  const [b2x, b2y] = cubicAt(swagB, 0.78)
  return (
    <svg className="seasonal-corner seasonal-corner--garland" viewBox="0 0 600 190" aria-hidden="true" focusable="false">
      {defs}
      <path d={curvePath(swagA)} fill="none" stroke="#5a3d25" strokeWidth="3" />
      <path d={curvePath(swagB)} fill="none" stroke="#5a3d25" strokeWidth="3" />
      <Fir layers={swagALayers} width={3.4} />
      <Fir layers={swagBLayers} width={3.4} />
      <Lights curve={swagA} ts={[0.12, 0.22, 0.38, 0.62, 0.74, 0.86]} />
      <Lights curve={swagB} ts={[0.1, 0.2, 0.36, 0.64, 0.8, 0.9]} offset={2} />
      <Bauble x={a1x} y={a1y + 30} r={12} color="#c8323c" />
      <Bauble x={ax} y={ay + 34} r={14} color="#d8b04a" />
      <Bauble x={b1x} y={b1y + 28} r={11} color="#3a78c8" />
      <Bauble x={bx} y={by + 32} r={13} color="#c8323c" />
      <Bauble x={b2x} y={b2y + 24} r={10} color="#d8b04a" />
      <Cone x={cubicAt(swagA, 0.66)[0]} y={cubicAt(swagA, 0.66)[1] + 14} rot={-12} s={0.9} />
      <Cone x={cubicAt(swagB, 0.5)[0] + 44} y={cubicAt(swagB, 0.5)[1] + 10} rot={14} s={0.8} />
      <Berries x={cubicAt(swagA, 0.45)[0] + 10} y={cubicAt(swagA, 0.45)[1] - 4} />
      <Berries x={cubicAt(swagB, 0.14)[0]} y={cubicAt(swagB, 0.14)[1] + 2} />
      <Bow x={306} y={10} s={1.05} />
      <Bow x={588} y={8} s={0.9} />
    </svg>
  )
}

// ── Нижний левый угол: живые еловые лапы с шишками и шарами ──
const branchBack: Curve = [[-30, 330], [20, 230], [70, 140], [170, 60]]
const branchLow: Curve = [[-30, 330], [90, 300], [180, 292], [292, 236]]
const branchMid: Curve = [[-30, 330], [60, 268], [120, 220], [236, 168]]
const backLayers = firBranch(branchBack, { steps: 40, lenStart: 34, lenEnd: 12, seed: 5 })
const lowLayers = firBranch(branchLow, { steps: 40, lenStart: 32, lenEnd: 11, seed: 7 })
const midLayers = firBranch(branchMid, { steps: 42, lenStart: 36, lenEnd: 12, seed: 11 })

export function ChristmasCorner() {
  const snow: [number, number, number][] = [
    [200, 262, 3.5], [250, 212, 3], [140, 276, 3], [284, 268, 3.8], [90, 120, 3], [186, 134, 2.6], [60, 200, 2.6],
  ]
  return (
    <svg className="seasonal-corner" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      {defs}
      <g stroke="#5a3d25" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d={curvePath(branchBack)} />
        <path d={curvePath(branchLow)} />
        <path d={curvePath(branchMid)} />
      </g>
      <Fir layers={backLayers} width={3.6} />
      <Fir layers={lowLayers} width={3.6} />
      <Fir layers={midLayers} width={3.8} />
      <Lights curve={branchBack} ts={[0.3, 0.52, 0.74, 0.9]} glow={10} />
      <Lights curve={branchLow} ts={[0.34, 0.56, 0.78]} offset={1} glow={10} />
      <Lights curve={branchMid} ts={[0.32, 0.5, 0.7, 0.88]} offset={2} glow={10} />
      <Cone x={cubicAt(branchMid, 0.42)[0]} y={cubicAt(branchMid, 0.42)[1] + 8} rot={-35} s={1.15} />
      <Cone x={cubicAt(branchLow, 0.62)[0]} y={cubicAt(branchLow, 0.62)[1] + 4} rot={50} s={0.95} />
      <Berries x={cubicAt(branchBack, 0.6)[0] + 6} y={cubicAt(branchBack, 0.6)[1] + 4} />
      <Berries x={cubicAt(branchMid, 0.78)[0]} y={cubicAt(branchMid, 0.78)[1] + 6} />
      <Bauble x={cubicAt(branchBack, 0.42)[0] + 12} y={cubicAt(branchBack, 0.42)[1] + 40} r={13} color="#c8323c" />
      <Bauble x={cubicAt(branchMid, 0.62)[0] + 4} y={cubicAt(branchMid, 0.62)[1] + 42} r={12} color="#d8b04a" />
      <Bauble x={cubicAt(branchLow, 0.4)[0]} y={cubicAt(branchLow, 0.4)[1] + 34} r={11} color="#3a78c8" />
      <Bow x={22} y={268} s={1.1} />
      <g fill="#fff" opacity="0.9">
        {snow.map(([x, y, r], i) => (
          <circle key={i} className="twinkle" cx={x} cy={y} r={r} />
        ))}
      </g>
    </svg>
  )
}
