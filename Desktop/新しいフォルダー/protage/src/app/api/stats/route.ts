import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json({ error: 'userId required' }, { status: 400 })
  }

  const activities = await prisma.activityLog.findMany({
    where: { userId },
    select: { xp: true, date: true },
  })

  const totalXp = activities.reduce((sum, a) => sum + a.xp, 0)
  const uniqueDays = new Set(activities.map((a) => a.date.toISOString().split('T')[0])).size

  return NextResponse.json({ totalXp, totalDays: uniqueDays })
}
