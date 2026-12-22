/** Self-check of security primitives. Usage: npm test */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { hashPassword, verifyPassword } from '../server/utils/password'
import { matchTotp, totpCode } from '../server/utils/totp'
import { sniffImage } from '../server/utils/imageType'
import { addScriptNonce } from '../server/utils/nonce'
import { adoptedSchema, newsSchema } from '../server/utils/schemas'

const password = 'correct horse battery'
assert(await verifyPassword(password, hashPassword(password)))
assert(await verifyPassword(password, createHash('sha256').update(password).digest('hex')))
assert(!(await verifyPassword('wrong', hashPassword(password))))
assert(!(await verifyPassword('no-such-user', undefined)))
assert.throws(() => hashPassword('short'))

// RFC 6238 test vector: secret "12345678901234567890", T = 59 s
const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
assert.equal(totpCode(secret, 1), '287082')
assert.equal(matchTotp(secret, '287082', 59_000), 1)
assert.equal(matchTotp(secret, '287082', 600_000), null)

assert.equal(sniffImage(Buffer.from('<?php system($_GET[1]); ?>')), null)
assert.equal(sniffImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.ext, 'jpg')

const adopted = { name: 'a', type: 'b', year: 2024, city: 'c', photo: 'p' }
assert(!adoptedSchema.safeParse({ ...adopted, forumUrl: 'javascript:alert(1)' }).success)
assert(adoptedSchema.safeParse({ ...adopted, forumUrl: '', adoptionDate: '' }).success)
// The admin form sends image: null for news without a picture
assert(newsSchema.safeParse({ slug: 's', title: 't', date: '2024-01-01', preview: 'p', content: 'c', image: null }).success)

// User text in an attribute must stay inert when the CSP nonce is added
const meta = '<meta content="&quot;><script>alert(1)</script>">'
assert.equal(addScriptNonce(meta, 'n'), meta)
assert.equal(addScriptNonce('<script src="/a.js"></script>', 'n'), '<script nonce="n" src="/a.js"></script>')

console.log('✅ security checks passed')
