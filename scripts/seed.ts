/**
 * Seed script — wipes mock rows and reinserts them.
 *
 * Scope (by design, see Phase B plan):
 *   - Users, profiles, and reviews only.
 *   - Messages and requests are not seeded; those surfaces stay empty until
 *     Phase E/F lands, because they need a real "me" user to be meaningful.
 *
 * Wipe policy: targeted delete on the 7 mock user IDs. Profile and review rows
 * cascade via the FK constraints in schema.ts, so one DELETE on `user` clears
 * all seed-managed data without touching any real signup rows you've created.
 *
 * Run: pnpm db:seed  (requires DATABASE_URL in .env.local)
 *
 * NOTE: This opens its own Postgres connection instead of importing `src/db`,
 * so we can print a friendly error before connecting when DATABASE_URL is
 * missing.
 */

import { inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import * as schema from '../src/db/schema'

import { mockProfiles, mockUsers } from '../src/features/discovery/mock-data'
import { mockReviews } from '../src/features/profile-view/mock-data'

const MOCK_USER_IDS = mockUsers.map((u) => u.id)

const main = async () => {
  const dbUrl = process.env.DATABASE_URL
  if (!dbUrl) {
    console.error('DATABASE_URL is not set. Add it to .env.local and retry.')
    process.exit(1)
  }

  const sql = postgres(dbUrl)
  const db = drizzle(sql, { schema })
  const { user, profile, review } = schema

  console.log(`Seed target: ${MOCK_USER_IDS.length} mock users`)

  console.log('— Clearing existing mock rows...')
  const deleted = await db
    .delete(user)
    .where(inArray(user.id, MOCK_USER_IDS))
    .returning({ id: user.id })
  console.log(`  removed ${deleted.length} user rows (profiles and reviews cascade)`)

  console.log('— Inserting users...')
  await db.insert(user).values(mockUsers)
  console.log(`  inserted ${mockUsers.length} users`)

  console.log('— Inserting profiles...')
  await db.insert(profile).values(mockProfiles)
  console.log(`  inserted ${mockProfiles.length} profiles`)

  console.log('— Inserting reviews...')
  await db.insert(review).values(mockReviews)
  console.log(`  inserted ${mockReviews.length} reviews`)

  console.log('\nDone.')
  await sql.end()
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
