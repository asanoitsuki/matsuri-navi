import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { XP_LESSON_AFTER, XP_SELF_STUDY, XP_SCHOOL_NOTE } from '@/lib/xp'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = await request.json()
  const { userId, date, type, subject, unit, keep, problem, tryText, fileUrls } = body

  if (!userId || !type) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  let xp = 0
  if (type === 'lesson_after') xp = XP_LESSON_AFTER
  if (type === 'self_study') xp = XP_SELF_STUDY
  if (type === 'school_note') xp = XP_SCHOOL_NOTE

  const activity = await prisma.activityLog.create({
    data: {
      userId,
      date: new Date(date),
      type,
      subject: subject || null,
      unit: unit || null,
      keep: keep || null,
      problem: problem || null,
      try: tryText || null,
      xp,
    },
  })

  // Create file records
  if (fileUrls && Array.isArray(fileUrls)) {
    for (const f of fileUrls) {
      await prisma.file.create({
        data: {
          userId,
          activityId: activity.id,
          fileType: f.fileType,
          url: f.url,
        },
      })
    }
  }

  return NextResponse.json({ activity, xpGained: xp })
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json({ error: 'userId required' }, { status: 400 })
  }

  const activities = await prisma.activityLog.findMany({
    where: { userId },
    include: { files: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(activities)
}
