import {defineField, defineType} from 'sanity'

export const galleryPhoto = defineType({
  name: 'galleryPhoto',
  title: 'Фото в галерее «Наш коллектив»',
  type: 'document',
  fields: [
    defineField({
      name: 'image',
      title: 'Фотография',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Порядковый номер',
      type: 'number',
      description: 'Фото идут по возрастанию номера: 1, 2, 3… Чтобы поставить фото первым, укажите наименьший номер.',
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
  orderings: [{title: 'По номеру', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {title: 'order', media: 'image'},
    prepare: ({title, media}) => ({title: `Фото № ${title ?? '?'}`, media}),
  },
})
