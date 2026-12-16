export * from './auth-schema'
import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const websitePublication = sqliteTable('website_publication', {
  id: text('id').primaryKey(),
  draftRevision: integer('draft_revision').notNull().default(0),
  publishedRevision: integer('published_revision').notNull().default(0),
  snapshot: text('snapshot').notNull(),
  publishedAt: text('published_at').notNull(),
  operationId: text('operation_id').notNull().default(''),
})

export const websiteDocuments = sqliteTable('website_documents', {
  id: text('id').primaryKey(),
  value: text('value').notNull(),
  revision: integer('revision').notNull().default(1),
  mediaRevision: integer('media_revision').notNull().default(-1),
  operationId: text('operation_id').notNull(),
  updatedAt: text('updated_at').notNull(),
})

// Source-derived catalogue for Manage → Admin. A database trigger applies direct
// current_image edits to websiteImages; syncedImage distinguishes index refreshes.
export const websiteImageLibrary = sqliteTable('website_image_library', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  currentImage: text('current_image').notNull(),
  appearsOn: text('appears_on').notNull(),
  replaceImageLink: text('replace_image_link').notNull(),
  imageDescription: text('image_description').notNull(),
  collection: text('collection').notNull(),
  syncedImage: text('synced_image').notNull().default(''),
})

// Previous custom-image metadata is kept separately when the library replaces it.
export const websiteImageHistory = sqliteTable('website_image_history', {
  id: text('id').primaryKey(),
  imageId: text('image_id').notNull(),
  imageUrl: text('image_url').notNull(),
  imageDescription: text('image_description').notNull(),
  credit: text('credit').notNull().default(''),
  sourceUrl: text('source_url').notNull().default(''),
  takenOn: text('taken_on').notNull().default(''),
  archive: integer('archive', { mode: 'boolean' }).notNull().default(false),
  replacedAt: text('replaced_at').notNull(),
})

export const websiteMediaRevision = sqliteTable('website_media_revision', {
  id: text('id').primaryKey(),
  revision: integer('revision').notNull().default(0),
})

export const websiteImages = sqliteTable('website_images', {
  mediaRevision: integer('media_revision').notNull().default(0),
  id: text('id').primaryKey(),
  url: text('url').notNull(),
  alt: text('alt').notNull(),
  updatedAt: text('updated_at').notNull(),
  operationId: text('operation_id').notNull().default(''),
  credit: text('credit').notNull().default(''),
  sourceUrl: text('source_url').notNull().default(''),
  takenOn: text('taken_on').notNull().default(''),
  archive: integer('archive', { mode: 'boolean' }).notNull().default(false),
})

export const appointments = sqliteTable('appointments', {
  id: text('id').primaryKey(),
  operationId: text('operation_id').notNull().unique(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  enquiryType: text('enquiry_type').notNull(),
  category: text('category').notNull(),
  appointmentDate: text('appointment_date').notNull(),
  appointmentTime: text('appointment_time').notNull(),
  createdAt: text('created_at').notNull(),
}, (table) => [uniqueIndex('appointments_phone_slot').on(table.phone, table.appointmentDate, table.appointmentTime)])
