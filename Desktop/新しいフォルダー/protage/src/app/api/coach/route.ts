import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// Coach: get all students overview
export async function GET() {
  const students = await prisma.user.findMany({
    where: { role: 'student' },
    include: {
      activities: {
        include: { files: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  return NextResponse.json(students)
}

// Coach: manual XP grant
export async function POST(request: Request) {
  const { userId, xp, reason } = await request.json()

  if (!userId || !xp) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const activity = await prisma.activityLog.create({
    data: {
      userId,
      date: new Date(),
      type: 'manual_grant',
      subject: reason || 'Manual XP Grant',
      xp,
    },
  })

  return NextResponse.json(activity)
}
