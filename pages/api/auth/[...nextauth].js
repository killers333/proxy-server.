// pages/api/auth/[...nextauth].js
import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'

// In-memory user store (replace with DB like MongoDB/Postgres for production)
// For Vercel: use Vercel KV or Supabase
const users = []

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const user = users.find(u => u.email === credentials.email.toLowerCase())
        if (!user) return null
        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) return null
        return { id: user.id, name: user.name, email: user.email }
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET || 'proxy-server-maker-secret-2024',
  pages: { signIn: '/signin', error: '/signin' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.id = user.id; token.name = user.name }
      return token
    },
    async session({ session, token }) {
      if (token) { session.user.id = token.id; session.user.name = token.name }
      return session
    },
  },
}

// Export users array so register API can access it
export { users }
export default NextAuth(authOptions)
