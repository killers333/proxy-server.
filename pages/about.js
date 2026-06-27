// pages/about.js
import Head from 'next/head'
import Link from 'next/link'

export default function About() {
  const features = [
    { icon: '🗺️', title: 'Satellite Map', desc: 'Enter any address and get a proxy IP pinned on an OpenStreetMap view' },
    { icon: '📡', title: 'Real-time IP Monitor', desc: 'Live display of your real IP and proxy IP updating every second' },
    { icon: '🔗', title: 'Proxy Link Directory', desc: 'Generated proxy links for HTTPS, SOCKS5, HTTP in 10+ countries' },
    { icon: '✨', title: 'Keli P. — Gemini AI', desc: 'AI chatbot powered by Google Gemini for proxy support' },
    { icon: '🔄', title: 'Auto-rotate IP', desc: 'Automatically change proxy server every 5–60 minutes' },
    { icon: '📊', title: 'Excel Export', desc: 'Export user proxy data to professional .xlsx spreadsheet' },
    { icon: '🔒', title: 'Secure Sign In', desc: 'Real authentication with bcrypt password hashing' },
    { icon: '📱', title: 'Cross-platform', desc: 'Works on Android, iOS, Windows, macOS, Linux, and all browsers' },
  ]
  return (
    <>
      <Head><title>About — Proxy Server Maker</title></Head>
      <div className="page-wrap">
        <div style={{ background: 'var(--blue)', color: '#fff', padding: '40px 20px 30px', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 8 }}>🛡️</div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>Proxy Server Maker</div>
          <div style={{ fontSize: 13, opacity: .75, marginTop: 5, maxWidth: 280, margin: '8px auto 0' }}>Hide your real IP. Browse privately from anywhere in the world.</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
            <span className="badge badge-blue" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>Android</span>
            <span className="badge badge-blue" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>iOS</span>
            <span className="badge badge-blue" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>Windows</span>
            <span className="badge badge-blue" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>macOS</span>
          </div>
        </div>
        <div style={{ padding: 18 }}>
          <div className="card" style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 800, color: 'var(--blue)', marginBottom: 8 }}>ℹ️ What is this app?</div>
            <div style={{ color: 'var(--text2)', lineHeight: 1.75, fontSize: 13 }}>
              Proxy Server Maker is a complete VPN proxy service that hides your real IP address and routes your traffic through secure proxy servers in 10+ countries. Websites only see the proxy IP — your real identity stays completely private.
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
            {features.map((f, i) => (
              <div key={i} className="card" style={{ padding: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 26, marginBottom: 5 }}>{f.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{f.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
            <Link href="/signup" className="btn btn-primary btn-full" style={{ padding: '13px' }}>🚀 Get Started Free</Link>
            <Link href="/signin" className="btn btn-outline btn-full" style={{ padding: '13px' }}>🔐 Sign In</Link>
          </div>
        </div>
      </div>
    </>
  )
}
