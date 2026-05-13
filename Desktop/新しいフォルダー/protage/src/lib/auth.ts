import { cookies } from 'next/headers'

export async function getSession() {
  const cookieStore = await cookies()
  const role = cookieStore.get('role')?.value
  const studentName = cookieStore.get('studentName')?.value
  const userId = cookieStore.get('userId')?.value

  if (!role) return null
  return { role, studentName: studentName || null, userId: userId || null }
}
