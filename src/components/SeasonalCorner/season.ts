export type Season = 'christmas' | 'easter' | null

const DAY = 24 * 60 * 60 * 1000

// Западная (григорианская) Пасха — алгоритм Meeus/Jones/Butcher. Даты: 22.03–25.04.
function westernEaster(year: number): number {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return Date.UTC(year, month - 1, day)
}

// Православная Пасха — юлианский расчёт (Meeus) + 13 дней разницы календарей
// (верно для 1900–2099). По новому стилю это 4.04–8.05.
function orthodoxEaster(year: number): number {
  const a = year % 4
  const b = year % 7
  const c = year % 19
  const d = (19 * c + 15) % 30
  const e = (2 * a + 4 * b - d + 34) % 7
  const month = Math.floor((d + e + 114) / 31)
  const day = ((d + e + 114) % 31) + 1
  return Date.UTC(year, month - 1, day + 13)
}

/**
 * Какое праздничное оформление сейчас показывать.
 * Рождество: с 1 декабря по 7 января (включительно) каждого года.
 * Пасха: от недели до ранней из двух Пасх (западной/православной) и до недели
 * после поздней — окно подстраивается под год и покрывает любые возможные даты.
 */
export function getSeason(now: Date): Season {
  const month = now.getMonth() // 0 = январь
  const day = now.getDate()

  if (month === 11 || (month === 0 && day <= 7)) return 'christmas'

  const year = now.getFullYear()
  const today = Date.UTC(year, month, day)
  const w = westernEaster(year)
  const o = orthodoxEaster(year)
  const from = Math.min(w, o) - 7 * DAY
  const to = Math.max(w, o) + 7 * DAY
  if (today >= from && today <= to) return 'easter'

  return null
}
