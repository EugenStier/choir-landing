// Забирает контент из Sanity перед сборкой сайта:
//  - пишет src/data/cms.json (афиша и фото галереи);
//  - скачивает картинки в public/images/cms/, чтобы посетители
//    не обращались к серверам Sanity (важно для DSGVO).
// Если Sanity недоступен: локально сайт соберётся из встроенных данных,
// а в CI (CONTENT_STRICT=1) сборка падает, чтобы не выкатить устаревший сайт.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PROJECT_ID = 'hacqjfqb'
const DATASET = 'production'
const API = `https://${PROJECT_ID}.api.sanity.io/v2025-01-01/data/query/${DATASET}`
const token = process.env.SANITY_READ_TOKEN
const strict = process.env.CONTENT_STRICT === '1'
const outJson = path.join(root, 'src/data/cms.json')
const imgDir = path.join(root, 'public/images/cms')

const headers = token ? { Authorization: `Bearer ${token}` } : {}

async function query(groq) {
  const res = await fetch(`${API}?query=${encodeURIComponent(groq)}&perspective=published`, { headers })
  if (!res.ok) throw new Error(`Sanity API ${res.status}: ${await res.text()}`)
  return (await res.json()).result
}

async function download(url, name) {
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`Image ${res.status}: ${url}`)
  fs.writeFileSync(path.join(imgDir, name), Buffer.from(await res.arrayBuffer()))
  return `images/cms/${name}`
}

const fmtDate = (iso, lang) => {
  const d = new Date(`${iso}T12:00:00`)
  const s = new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'de-DE', {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(d)
  return lang === 'ru' ? s.replace(/\s?г\.$/, ' года') : s
}

// «Показывать до» хранится в UTC; сайт сравнивает локальное время посетителя,
// поэтому переводим в берлинское время (хор в Кёльне).
function berlinLocalIso(utcIso) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(utcIso)).map((p) => [p.type, p.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`
}

async function main() {
  const [events, photos] = await Promise.all([
    query(`*[_type=="event"]|order(date asc){_id,title,description,date,time,place,note,visibleUntil,"img":image.asset->{url,_id}}`),
    query(`*[_type=="galleryPhoto"]|order(order asc){_id,order,"img":image.asset->{url,_id}}`),
  ])

  fs.rmSync(imgDir, { recursive: true, force: true })
  fs.mkdirSync(imgDir, { recursive: true })

  const outEvents = []
  for (const e of events) {
    if (!e.img || !e.title?.ru || !e.title?.de) continue
    const image = await download(`${e.img.url}?w=1200&q=85&fm=jpg`, `${e.img._id}.jpg`)
    outEvents.push({
      id: e._id,
      image,
      expires: e.visibleUntil ? berlinLocalIso(e.visibleUntil) : `${e.date}T23:59:59`,
      title: e.title,
      description: { ru: e.description?.ru ?? '', de: e.description?.de ?? '' },
      date: { ru: fmtDate(e.date, 'ru'), de: fmtDate(e.date, 'de') },
      time: { ru: e.time, de: `${e.time} Uhr` },
      place: e.place,
      note: { ru: e.note?.ru ?? '', de: e.note?.de ?? '' },
      imageAlt: {
        ru: `Афиша: ${e.title.ru}`,
        de: `Plakat: ${e.title.de}`,
      },
    })
  }

  const outGallery = []
  const seenAssets = new Set() // одинаковые фото (один и тот же файл в Sanity) показываем один раз
  for (const p of photos) {
    if (!p.img || seenAssets.has(p.img._id)) continue
    seenAssets.add(p.img._id)
    outGallery.push(await download(`${p.img.url}?w=1800&q=82&fm=jpg`, `${p.img._id}.jpg`))
  }

  fs.writeFileSync(outJson, JSON.stringify({ source: 'sanity', events: outEvents, gallery: outGallery }, null, 2) + '\n')
  console.log(`Sanity: событий ${outEvents.length}, фото ${outGallery.length}`)
}

main().catch((err) => {
  console.error('Не удалось получить контент из Sanity:', err.message)
  if (strict) process.exit(1)
  console.warn('Сайт будет собран из встроенных данных (src/data).')
})
