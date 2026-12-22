/** Self-check of SEO text helpers. Usage: npm test */
import assert from 'node:assert/strict'
import { ageText, dogMeta, jsonLd, normalizeCity } from '../utils/seo'

assert.equal(ageText('4,5'), '4,5 года')
assert.equal(ageText('12'), '12 лет')
assert.equal(ageText('1'), '1 год')
assert.equal(ageText('больше 8'), 'больше 8 лет')
assert.equal(ageText('8 лет'), '8 лет')

assert.deepEqual(normalizeCity('Санкт-Петербуг'), { slug: 'sankt-peterburg', name: 'Санкт-Петербург' })
assert.equal(normalizeCity('Москва, возможен переезд')?.slug, 'moskva')
assert.equal(normalizeCity('Домодедовский р-н, МО')?.name, 'Московская область')
assert.equal(normalizeCity('Тверская обл..')?.name, 'Тверская область')
assert.equal(normalizeCity('Тамбов')?.slug, 'tambov')
assert.equal(normalizeCity(' '), null)
assert.equal(normalizeCity('г. Тверь')?.slug, 'tver')
assert.equal(normalizeCity('Мск')?.slug, 'moskva')
assert.equal(normalizeCity('Омск - Москва')?.slug, 'omsk')
assert.equal(normalizeCity('Московский')?.name, 'Московский')
assert.equal(ageText('до 1'), 'до 1 года')
assert.equal(ageText('2010'), '2010')

const dog = { name: 'Рига', type: 'riesenschnauzer', age: '4,5', city: 'Тамбов', status: 'looking' }
assert.equal(dogMeta(dog).title, 'Рига — ризеншнауцер в добрые руки, Тамбов')
// A dog that is not simply "looking" must not be advertised as free to take
assert(!dogMeta({ ...dog, status: 'trial' }).title.includes('в добрые руки'))
assert(!dogMeta({ ...dog, status: 'trial' }).description.includes('Ищет дом'))

const ld = jsonLd([{ '@type': 'Thing', name: '</script><script>alert(1)</script>' }])
assert(!ld.includes('<'))
assert.equal(JSON.parse(ld)['@graph'][2].name, '</script><script>alert(1)</script>')

console.log('✅ seo checks passed')
