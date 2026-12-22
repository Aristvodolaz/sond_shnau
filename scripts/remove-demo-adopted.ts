#!/usr/bin/env node
/**
 * One-off: removes the demo dogs that old db:init runs added to "Шнауцеры дома".
 * Saves the whole table to logs/ first. Run on the server:
 *   npx tsx --env-file=.env scripts/remove-demo-adopted.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pool } from '../server/database/db'

const demo: { name: string; photo: string }[] = JSON.parse(readFileSync('data/adopted.json', 'utf-8'))

const client = await pool.connect()
try {
  await client.query('BEGIN')
  await client.query('LOCK TABLE adopted IN SHARE ROW EXCLUSIVE MODE')

  const all = await client.query('SELECT * FROM adopted ORDER BY id')
  mkdirSync('logs', { recursive: true })
  const backup = `logs/adopted-backup-${Date.now()}.json`
  writeFileSync(backup, JSON.stringify(all.rows, null, 2), { flag: 'wx' })
  console.log(`Копия таблицы: ${backup} (${all.rows.length} записей)`)

  // Name and photo must both match, so a demo row someone turned into a real dog stays
  const removed = await client.query(
    `DELETE FROM adopted
     WHERE forum_url IS NULL
       AND (name, photo) IN (SELECT * FROM unnest($1::text[], $2::text[]))`,
    [demo.map(d => d.name), demo.map(d => d.photo)]
  )
  await client.query('COMMIT')
  console.log(`Удалено тестовых: ${removed.rowCount}, осталось: ${all.rows.length - (removed.rowCount ?? 0)}`)
} catch (error) {
  await client.query('ROLLBACK')
  console.error('Ничего не удалено:', error)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
