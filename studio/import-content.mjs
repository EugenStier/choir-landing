// Разовый импорт текущего контента сайта (афиша + 10 фото галереи) в Sanity.
// Запуск (токен с правом Editor создаётся в sanity.io/manage → API → Tokens):
//   PowerShell:  $env:SANITY_WRITE_TOKEN="..."; pnpm import
//   Git Bash:    SANITY_WRITE_TOKEN=... pnpm import
// Скрипт можно запускать повторно: документы перезаписываются, а не дублируются.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@sanity/client'

const token = process.env.SANITY_WRITE_TOKEN
if (!token) {
  console.error('Не задан SANITY_WRITE_TOKEN')
  process.exit(1)
}

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/images')
const client = createClient({
  projectId: 'hacqjfqb',
  dataset: 'production',
  apiVersion: '2025-01-01',
  token,
  useCdn: false,
})

const upload = async (file) => {
  const asset = await client.assets.upload('image', fs.createReadStream(path.join(pub, file)), {
    filename: path.basename(file),
  })
  return { _type: 'image', asset: { _type: 'reference', _ref: asset._id } }
}

const tx = client.transaction()

tx.createOrReplace({
  _id: 'event-jubilee-30',
  _type: 'event',
  title: { ru: 'Юбилейный концерт — нам 30 лет!', de: 'Jubiläumskonzert — Wir werden 30!' },
  description: {
    ru: 'Приглашаем вас отпраздновать этот праздник вместе с нами, послушать прекрасные песни и подпевать!',
    de: 'Wir laden Sie herzlich ein, gemeinsam mit uns zu feiern, zuzuhören und mitzusingen.',
  },
  date: '2026-11-06',
  time: '18:00',
  place: {
    ru: 'Евангелическая церковь в Хорвайлере, Pariser Platz 32, 50765 Köln',
    de: 'Evangelische Kirche Chorweiler, Pariser Platz 32, 50765 Köln',
  },
  note: {
    ru: 'Вход свободный. Концерт пройдёт на русском и немецком языках.',
    de: 'Freier Eintritt. Auf Russisch und Deutsch.',
  },
  image: await upload('events/jubilee-30.jpg'),
})
console.log('афиша: загружена')

for (let i = 1; i <= 10; i++) {
  tx.createOrReplace({
    _id: `gallery-photo-${i}`,
    _type: 'galleryPhoto',
    order: i,
    image: await upload(`gallery/gallery${i}.jpg`),
  })
  console.log(`галерея: фото ${i} загружено`)
}

await tx.commit()
console.log('Готово.')
