import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const users = await prisma.user.findMany({
    where: { role: 'student' },
    include: {
      activities: {
        select: { xp: true },
      },
    },
  })

  const ranking = users
    .map((u) => ({
      id: u.id,
      name: u.name,
      totalXp: u.activities.reduce((sum, a) => sum + a.xp, 0),
    }))
    .sort((a, b) => b.totalXp - a.totalXp)

  return NextResponse.json(ranking)
}
