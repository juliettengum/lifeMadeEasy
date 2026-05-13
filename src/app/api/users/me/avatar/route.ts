import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '@/db'
import { user } from '@/db/schema'
import { requireApiAuth } from '@/lib/auth-utils'

const MAX_AVATAR_DATA_URL_LENGTH = 1_000_000

const avatarSchema = z.object({
  image: z
    .string()
    .max(MAX_AVATAR_DATA_URL_LENGTH)
    .refine(
      (value) => /^data:image\/(png|jpe?g|webp);base64,[a-z0-9+/]+=*$/i.test(value),
      'Avatar must be a PNG, JPEG, or WebP image',
    )
    .nullable(),
})

export async function PUT(request: Request) {
  let session
  try {
    session = await requireApiAuth()
  } catch (res) {
    return res as Response
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 })
  }

  const parsed = avatarSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION', issues: parsed.error.flatten() },
      { status: 400 },
    )
  }

  try {
    const [updated] = await db
      .update(user)
      .set({ image: parsed.data.image })
      .where(eq(user.id, session.user.id))
      .returning({ image: user.image })

    return NextResponse.json({ image: updated?.image ?? null })
  } catch (err) {
    console.error('PUT /api/users/me/avatar failed:', err)
    return NextResponse.json({ error: 'INTERNAL' }, { status: 500 })
  }
}
