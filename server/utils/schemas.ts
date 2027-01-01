import { z } from 'zod'

const text = (max = 255) => z.string().trim().min(1).max(max)
const optionalText = (max = 255) => z.string().trim().max(max).nullish().transform((v) => v || null)
const longText = z.string().max(100_000)
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}/)
// Photo values may be full URLs, /static paths or bare storage keys
const photo = z.string().max(2000)
/** Rendered as a link href, so only http(s): blocks javascript: URLs */
const link = z
  .string()
  .trim()
  .max(2000)
  .nullish()
  .refine((v) => !v || /^https?:\/\//i.test(v), 'Ссылка должна начинаться с http:// или https://')
  .transform((v) => v || null)

export const dogSchema = z.object({
  slug: text(),
  name: text(),
  type: z.enum(['riesenschnauzer', 'mittelschnauzer', 'zwergschnauzer', 'metis']),
  age: text(100),
  city: text(),
  curator_name: text(),
  curator_phone: text(),
  curator_email: optionalText(),
  curator_whatsapp: optionalText(),
  curator_telegram: optionalText(),
  photos: z.array(photo).max(50),
  description: longText.default(''),
  features: z.array(z.string().max(100)).max(20),
  health: text(10_000),
  character: text(10_000),
  story: longText.default(''),
  forum_topic_url: link,
  status: z.enum(['looking', 'trial', 'foster', 'pensioner']),
  age_months: z.number().int().min(0).max(600).nullish(),
  date_added: date
})

export const newsSchema = z.object({
  slug: text(),
  title: text(500),
  date,
  preview: text(5000),
  content: text(100_000),
  image: photo.nullish(),
  published: z.boolean().default(true)
})

export const storySchema = z.object({
  slug: text(),
  dog_name: text(),
  year: z.number().int().min(1900).max(2100),
  part: z.number().int().min(0).max(1000).nullish(),
  preview: text(5000),
  content: text(100_000),
  photos: z.array(photo).max(100).default([]),
  before_photo: photo.nullish(),
  after_photo: photo.nullish()
})

export const adoptedSchema = z.object({
  name: text(),
  type: text(100),
  year: z.coerce.number().int().min(1900).max(2100),
  city: text(),
  photo: text(2000),
  adoptionDate: z.union([date, z.literal('')]).nullish(),
  forumUrl: link
})

export const contactsSchema = z.object({
  phones: z.array(z.object({ number: text(50), name: text(100) })).max(20),
  email: z.string().trim().max(255).default(''),
  hours: z.string().trim().max(255).default('')
})

export const loginSchema = z.object({
  username: text(),
  password: z.string().min(1).max(200),
  // Empty for accounts without 2FA
  code: z.string().regex(/^(\d{6})?$/, 'Код из 6 цифр').default('')
})

export const requestSchema = z.object({
  animalId: z.string().max(20).optional(),
  applicantName: z.string().trim().min(1, 'Укажите имя').max(255),
  phone: z.string().trim().min(5, 'Укажите телефон').max(100),
  email: z.string().trim().max(255).optional(),
  message: z.string().trim().max(5000).optional(),
  preferredChannel: z.enum(['phone', 'whatsapp', 'telegram', 'email']).default('phone')
})

export const requestStatusSchema = z.object({ status: z.enum(['new', 'in_progress', 'done']) })

export const seoSchema = z.object({
  path: z.string().max(500).regex(/^\/[^?#\s]*$/),
  title: optionalText(200),
  description: optionalText(400),
  og_title: optionalText(200),
  og_description: optionalText(400),
  og_image: optionalText(2000),
  canonical: link,
  noindex: z.boolean().default(false)
})
