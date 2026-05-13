import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    userId?: string
    role?: string
    studentName?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId?: string
    role?: string
  }
}
