import { useEffect, useState } from 'react'
import './SeasonalCorner.css'
import { ChristmasCorner, ChristmasGarland } from './Christmas'
import { getSeason, type Season } from './season'

// Пасхальный рисунок в левом нижнем углу: viewBox 300×300. Рождественские — в Christmas.tsx.

function Easter() {
  const egg = (cx: number, cy: number, rot: number, base: string, band: string, dots: string, key: string) => (
    <g key={key} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <path d="M0 -26 C16 -26 24 -2 24 10 C24 24 14 32 0 32 C-14 32 -24 24 -24 10 C-24 -2 -16 -26 0 -26 Z" fill={base} />
      <path d="M-23 4 Q-12 -4 0 4 T23 4 L24 12 Q12 4 0 12 T-24 12 Z" fill={band} />
      <circle cx="-9" cy="-8" r="2.6" fill={dots} /><circle cx="8" cy="-12" r="2.6" fill={dots} />
      <circle cx="-4" cy="22" r="2.6" fill={dots} /><circle cx="12" cy="22" r="2.6" fill={dots} />
      <ellipse cx="-9" cy="-14" rx="4" ry="7" fill="#fff" opacity="0.3" transform="rotate(-20 -9 -14)" />
    </g>
  )
  const flower = (x: number, y: number, petal: string, key: string, s = 1) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`} className="twinkle">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-9" rx="5.5" ry="9" fill={petal} transform={`rotate(${a})`} />
      ))}
      <circle r="4.5" fill="#ffd75e" />
    </g>
  )
  return (
    <svg className="seasonal-corner" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      {/* трава */}
      <g fill="#5fae5a" stroke="#3f8a43" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M0 300 L0 236 Q10 262 18 232 Q26 266 38 226 Q46 266 58 238 Q64 266 78 232 Q86 268 100 244 Q106 270 122 250 Q130 272 146 258 Q154 276 172 266 Q182 282 204 276 Q216 290 240 288 Q256 296 276 300 Z" />
        <path d="M0 300 L0 150 Q12 190 18 140 Q28 196 36 150 Q46 200 54 164 Q62 208 72 180 Q82 216 90 198 Q100 232 106 218 Q114 248 124 238 Q130 270 140 262 Q150 292 160 300 Z" fill="#74c06c" />
      </g>
      {/* вербные ветки */}
      <g fill="none" stroke="#7a5a3c" strokeWidth="3" strokeLinecap="round">
        <path d="M6 296 C40 220 70 130 120 70" />
        <path d="M30 240 C60 214 70 190 96 176" strokeWidth="2.4" />
        <path d="M60 170 C86 160 100 140 120 138" strokeWidth="2.4" />
      </g>
      <g fill="#e9e4d6">
        {[[120, 70, 9], [108, 88, 7], [96, 108, 8], [86, 128, 7], [96, 176, 8], [84, 184, 6.5], [120, 138, 8], [106, 146, 6.5]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r * 0.8} ry={r * 1.25} transform={`rotate(-25 ${x} ${y})`} />
        ))}
      </g>
      {/* яйца */}
      {egg(70, 262, -14, '#f7b7c8', '#ffffff', '#e4577e', 'e1')}
      {egg(128, 268, 10, '#8fd3e8', '#ffe27a', '#3a8fb0', 'e2')}
      {egg(184, 276, -8, '#ffd75e', '#e4577e', '#ffffff', 'e3')}
      {egg(38, 214, 22, '#b9a3e6', '#ffffff', '#6a4fb3', 'e4')}
      {/* цветы */}
      {flower(24, 190, '#ffffff', 'f1', 1.1)}
      {flower(150, 236, '#f7a6c0', 'f2')}
      {flower(220, 266, '#ffffff', 'f3', 0.9)}
      {flower(100, 222, '#ffd75e', 'f4', 0.8)}
      {flower(14, 120, '#f7a6c0', 'f5', 0.9)}
    </svg>
  )
}

// Только при разработке (npm run dev): адрес вроде /?season=easter или /?season=christmas
// принудительно показывает нужное оформление. В готовом сайте это отключено.
function getDevOverride(): Season | undefined {
  if (!import.meta.env.DEV) return undefined
  const value = new URLSearchParams(window.location.search).get('season')
  return value === 'easter' || value === 'christmas' ? value : undefined
}

export function SeasonalCorner() {
  const [season, setSeason] = useState<Season>(() => getDevOverride() ?? getSeason(new Date()))

  // Раз в час перепроверяем дату: украшение появится/исчезнет само,
  // даже если вкладка открыта давно.
  useEffect(() => {
    const timer = window.setInterval(() => setSeason(getDevOverride() ?? getSeason(new Date())), 60 * 60 * 1000)
    return () => window.clearInterval(timer)
  }, [])

  if (season === 'christmas') {
    return (
      <>
        <ChristmasGarland />
        <ChristmasCorner />
      </>
    )
  }
  if (season === 'easter') return <Easter />
  return null
}
