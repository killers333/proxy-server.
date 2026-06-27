// pages/signup.js
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'

export default function SignUp() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState(false)
  const [captchaAnim, setCaptchaAnim] = useState(false)

  const handleCaptcha = () => {
    if (captchaAnim) return
    setCaptchaAnim(true)
    setTimeout(() => { setCaptcha(true); setCaptchaAnim(false) }, 1400)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!captcha) { setError('Please complete the reCAPTCHA check.'); return }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true); setError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password })
    })
    const data = await res.json()
    if (!res.ok) { setLoading(false); setError(data.error || 'Registration failed'); return }
    // Auto sign in after registration
    const signInRes = await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    setLoading(false)
    if (signInRes?.ok) { router.push('/') }
    else { router.push('/signin') }
  }

  return (
    <>
      <Head><title>Create Account — Proxy Server Maker</title></Head>
      <div className="page-wrap" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'linear-gradient(160deg,#0D47A1 0%,#1565C0 55%,#1976D2 100%)' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: 24, color: '#fff' }}>
            <div style={{ fontSize: 48, marginBottom: 6 }}>🛡️</div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>Join Proxy Server Maker</div>
            <div style={{ fontSize: 13, opacity: .75, marginTop: 4 }}>Create your free secure account</div>
          </div>
          <div className="card" style={{ width: '100%', maxWidth: 380, padding: 26 }}>
            {error && <div style={{ background: '#FFEBEE', color: '#C62828', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13, fontWeight: 600 }}>{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Full name</label>
                <input type="text" placeholder="Your full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="field">
                <label>Email address</label>
                <input type="email" placeholder="you@email.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="input-row">
                <div className="field">
                  <label>Password</label>
                  <input type="password" placeholder="Min 6 chars" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                </div>
                <div className="field">
                  <label>Confirm</label>
                  <input type="password" placeholder="Repeat" value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} required />
                </div>
              </div>
              <div className="rcbox">
                <div className={`rccheck${captcha ? ' ok' : ''}`} onClick={handleCaptcha}>
                  {captchaAnim ? <span className="spin" style={{ fontSize: 16 }}>⟳</span> : captcha ? '✓' : ''}
                </div>
                <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>I am not a robot</span>
                <div className="rclogo">🔒<br />reCAPTCHA<br />Privacy · Terms</div>
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ padding: '13px' }}>
                {loading ? <><span className="spin">⟳</span> Creating account...</> : '✅ Create Account'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 14, fontSize: 13, color: 'var(--text2)' }}>
              Already have an account? <Link href="/signin" style={{ color: 'var(--blue)', fontWeight: 700 }}>Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
