import { PrismaClient } from '@prisma/client'
import 'dotenv/config'

const prisma = new PrismaClient()

const users = [
  { name: 'Coach', role: 'coach', passcode: 'kagawa1235' },
  { name: '麻野樹', role: 'student', passcode: 'asano111' },
  { name: '石神柚葵', role: 'student', passcode: 'ishigami222' },
  { name: '井川友誠', role: 'student', passcode: 'ikawa333' },
  { name: '森末結', role: 'student', passcode: 'mori782' },
  { name: '瀬尾隆起', role: 'student', passcode: 'seo444' },
  { name: '田岡孝英', role: 'student', passcode: 'taoka555' },
]

async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { passcode: user.passcode },
      update: {},
      create: user,
    })
  }
  console.log('Seed complete')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
