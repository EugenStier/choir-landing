import {defineField, defineType} from 'sanity'

// Пара полей «по-русски / по-немецки» для текстов объявления.
const bilingual = (name: string, title: string, type: 'string' | 'text', required = true) =>
  defineField({
    name,
    title,
    type: 'object',
    options: {columns: 2},
    fields: [
      defineField({name: 'ru', title: 'По-русски', type, ...(type === 'text' ? {rows: 4} : {})}),
      defineField({name: 'de', title: 'По-немецки (Deutsch)', type, ...(type === 'text' ? {rows: 4} : {})}),
    ],
    validation: (rule) =>
      required
        ? rule.custom((value: {ru?: string; de?: string} | undefined) =>
            value?.ru && value?.de ? true : 'Заполните оба языка (русский и немецкий)',
          )
        : rule,
  })

export const event = defineType({
  name: 'event',
  title: 'Афиша (объявление)',
  type: 'document',
  fields: [
    bilingual('title', 'Заголовок', 'string'),
    bilingual('description', 'Описание', 'text'),
    defineField({
      name: 'date',
      title: 'Дата события',
      type: 'date',
      description: 'Выберите дату в календаре. На сайте она сама выведется на русском и немецком.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'time',
      title: 'Время начала',
      type: 'string',
      description: 'Например: 18:00',
      validation: (rule) => rule.required().regex(/^\d{1,2}:\d{2}$/, {name: 'время', invert: false}).error('Формат: 18:00'),
    }),
    bilingual('place', 'Место проведения', 'string'),
    bilingual('note', 'Примечание (необязательно)', 'string', false),
    defineField({
      name: 'image',
      title: 'Афиша (картинка)',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'visibleUntil',
      title: 'Показывать до (необязательно)',
      type: 'datetime',
      description:
        'Если оставить пустым, объявление исчезнет с сайта в конце дня события. Когда сроки вышли, секция «Афиша» скрывается сама.',
    }),
  ],
  orderings: [{title: 'По дате (новые сверху)', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {
    select: {title: 'title.ru', subtitle: 'date', media: 'image'},
  },
})
