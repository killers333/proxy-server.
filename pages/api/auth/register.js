// pages/api/auth/register.js
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { users } from './[...nextauth]'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { name, email, password } = req.body
  if (!name || !email || !password)
    return res.status(400).json({ error: 'All fields required' })
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' })
  if (users.find(u => u.email === email.toLowerCase()))
    return res.status(400).json({ error: 'Email already registered' })

  const hashed = await bcrypt.hash(password, 12)
  const user = { id: uuidv4(), name: name.trim(), email: email.toLowerCase(), password: hashed, createdAt: new Date().toISOString() }
  users.push(user)

  return res.status(201).json({ success: true, message: 'Account created' })
}
