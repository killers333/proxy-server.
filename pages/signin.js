// pages/signin.js
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'

export default function SignIn() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState(false)
  const [captchaAnim, setCaptchaAnim] = useState(false)

  const handleCaptcha = () => {
    if (captchaAnim) return
    setCaptchaAnim(true)
    setTimeout(() => { setCaptcha(true); setCaptchaAnim(false) }, 1200)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!captcha) { setError('Please complete the reCAPTCHA check.'); return }
    setLoading(true); setError('')
    const res = await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    setLoading(false)
    if (res?.ok) { router.push('/') }
    else { setError('Invalid email or password. Please try again.') }
  }

  return (
    <>
      <Head><title>Sign In — Proxy Server Maker</title></Head>
      <div className="page-wrap" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'linear-gradient(160deg,#0D47A1 0%,#1565C0 55%,#1976D2 100%)' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 20px' }}>
          <div style={{ textAlign: 'center', marginBottom: 28, color: '#fff' }}>
            <div style={{ fontSize: 54, marginBottom: 8 }}>🛡️</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>Proxy Server Maker</div>
            <div style={{ fontSize: 13, opacity: .75, marginTop: 5 }}>Sign in to your secure proxy account</div>
          </div>
          <div className="card" style={{ width: '100%', maxWidth: 380, padding: 28 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--blue)', marginBottom: 20, textAlign: 'center' }}>Welcome back</div>
            {error && <div style={{ background: '#FFEBEE', color: '#C62828', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13, fontWeight: 600 }}>{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Email address</label>
                <input type="email" placeholder="you@email.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="field">
                <label>Password</label>
                <input type="password" placeholder="Your password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              </div>
              {/* reCAPTCHA */}
              <div className="rcbox">
                <div className={`rccheck${captcha ? ' ok' : ''}`} onClick={handleCaptcha} style={{ position: 'relative' }}>
                  {captchaAnim ? <span className="spin" style={{ fontSize: 16 }}>⟳</span> : captcha ? '✓' : ''}
                </div>
                <span style={{ flex: 1, fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>I am not a robot</span>
                <div className="rclogo">🔒<br />reCAPTCHA<br />Privacy · Terms</div>
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: 4, padding: '13px' }}>
                {loading ? <><span className="spin">⟳</span> Signing in...</> : '🔐 Sign In'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text2)' }}>
              No account? <Link href="/signup" style={{ color: 'var(--blue)', fontWeight: 700 }}>Create one free</Link>
            </div>
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <Link href="/about" style={{ color: 'var(--blue)', fontSize: 12 }}>About the app</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
