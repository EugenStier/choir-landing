import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Heimatklänge — управление сайтом',
  projectId: 'hacqjfqb',
  dataset: 'production',
  plugins: [structureTool()],
  schema: {types: schemaTypes},
})
