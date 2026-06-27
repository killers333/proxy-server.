// pages/index.js
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/router'
import { useState, useEffect, useRef, useCallback } from 'react'
import Head from 'next/head'

const PROXY_DB = [
  { ip: '185.220.101.47', host: 'de1.psm.net', port: 8080, proto: 'HTTPS', country: 'DE', flag: '🇩🇪', city: 'Frankfurt', country_name: 'Germany', ping: 12, lat: 50.1109, lng: 8.6821 },
  { ip: '104.21.88.32',   host: 'us1.psm.net', port: 1080, proto: 'SOCKS5', country: 'US', flag: '🇺🇸', city: 'New York',  country_name: 'USA',     ping: 28, lat: 40.7128, lng: -74.0060 },
  { ip: '178.62.52.87',   host: 'uk1.psm.net', port: 8080, proto: 'HTTPS', country: 'UK', flag: '🇬🇧', city: 'London',    country_name: 'UK',      ping: 18, lat: 51.5074, lng: -0.1278 },
  { ip: '43.198.77.12',   host: 'jp1.psm.net', port: 3128, proto: 'HTTP',  country: 'JP', flag: '🇯🇵', city: 'Tokyo',     country_name: 'Japan',   ping: 85, lat: 35.6762, lng: 139.6503 },
  { ip: '103.86.96.100',  host: 'sg1.psm.net', port: 8080, proto: 'HTTPS', country: 'SG', flag: '🇸🇬', city: 'Singapore', country_name: 'Singapore',ping: 62, lat: 1.3521,  lng: 103.8198 },
  { ip: '51.38.71.99',    host: 'fr1.psm.net', port: 1080, proto: 'SOCKS5',country: 'FR', flag: '🇫🇷', city: 'Paris',     country_name: 'France',  ping: 22, lat: 48.8566, lng: 2.3522 },
  { ip: '194.165.16.10',  host: 'nl1.psm.net', port: 8080, proto: 'HTTPS', country: 'NL', flag: '🇳🇱', city: 'Amsterdam', country_name: 'Netherlands',ping:15,lat: 52.3676, lng: 4.9041 },
  { ip: '91.108.4.200',   host: 'de2.psm.net', port: 8888, proto: 'HTTP',  country: 'DE', flag: '🇩🇪', city: 'Berlin',    country_name: 'Germany', ping: 14, lat: 52.5200, lng: 13.4050 },
  { ip: '14.52.88.33',    host: 'kr1.psm.net', port: 8080, proto: 'HTTPS', country: 'KR', flag: '🇰🇷', city: 'Seoul',     country_name: 'South Korea',ping:52,lat: 37.5665, lng: 126.9780 },
  { ip: '95.216.44.88',   host: 'fi1.psm.net', port: 1080, proto: 'SOCKS5',country: 'FI', flag: '🇫🇮', city: 'Helsinki',  country_name: 'Finland', ping: 20, lat: 60.1699, lng: 24.9384 },
]

function randIP() { return [Math.floor(Math.random()*210)+10, Math.floor(Math.random()*254)+1, Math.floor(Math.random()*254)+1, Math.floor(Math.random()*252)+2].join('.') }

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [tab, setTab] = useState('home')
  const [realIP, setRealIP] = useState({ ip: '...', city: '...', country: '...', isp: '...', lat: 0, lon: 0 })
  const [activeProxy, setActiveProxy] = useState(PROXY_DB[0])
  const [proxies, setProxies] = useState(PROXY_DB)
  const [uptime, setUptime] = useState(0)
  const [dataMB, setDataMB] = useState(0)
  const [ping, setPing] = useState(12)
  const [countdown, setCountdown] = useState(590)
  const [autoRotate, setAutoRotate] = useState(true)
  const [toast, setToast] = useState('')
  const [changingIP, setChangingIP] = useState(false)

  // Map
  const [mapAddr, setMapAddr] = useState('')
  const [mapResult, setMapResult] = useState(null)
  const [mapLoading, setMapLoading] = useState(false)
  const [mapFrame, setMapFrame] = useState('')

  // Chat
  const [msgs, setMsgs] = useState([{ role: 'bot', text: "Hi! I'm Keli P., your AI proxy assistant powered by Google Gemini. Ask me anything about proxy servers, VPNs, IP privacy, or how to use this app!" }])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatRef = useRef(null)

  // Generate proxy
  const [genCountry, setGenCountry] = useState('DE')
  const [genProto, setGenProto] = useState('HTTPS')

  // Captcha (inline on change page)
  const [captcha, setCaptcha] = useState(false)
  const [captchaAnim, setCaptchaAnim] = useState(false)

  // Excel exporting
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/signin')
  }, [status, router])

  // Fetch real IP on mount
  useEffect(() => {
    fetch('/api/ip').then(r => r.json()).then(d => setRealIP(d)).catch(() => {})
  }, [])

  // Live timers
  useEffect(() => {
    if (status !== 'authenticated') return
    const iv = setInterval(() => {
      setUptime(u => u + 1)
      setDataMB(d => d + Math.random() * 0.04)
      setCountdown(c => {
        if (c <= 0) {
          if (autoRotate) autoRotateProxy()
          return 590
        }
        return c - 1
      })
      if (Math.random() < 0.08) setPing(Math.floor(Math.random() * 30 + 8))
    }, 1000)
    return () => clearInterval(iv)
  }, [status, autoRotate])

  const autoRotateProxy = () => {
    const others = PROXY_DB.filter(p => p.ip !== activeProxy.ip)
    const next = others[Math.floor(Math.random() * others.length)]
    setActiveProxy(next)
    showToast(`🔄 Auto-rotated to ${next.city}`)
  }

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const fmt = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  }

  const fmtCD = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`

  // Change real IP (assign new proxy)
  const changeIP = async () => {
    setChangingIP(true)
    await new Promise(r => setTimeout(r, 1800))
    const others = PROXY_DB.filter(p => p.ip !== activeProxy.ip)
    const next = others[Math.floor(Math.random() * others.length)]
    setActiveProxy(next)
    setChangingIP(false)
    showToast(`✅ IP changed to ${next.city} — ${next.ip}`)
    // Save to server
    if (session?.user) {
      fetch('/api/proxy-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: session.user.name,
          email: session.user.email,
          realIp: realIP.ip,
          realLocation: `${realIP.city}, ${realIP.country}`,
          proxyIp: next.ip,
          proxyLocation: `${next.city}, ${next.country_name}`,
          protocol: next.proto
        })
      }).catch(() => {})
    }
  }

  // Map geocode
  const geocodeAddress = async () => {
    if (!mapAddr.trim()) return
    setMapLoading(true); setMapResult(null)
    await new Promise(r => setTimeout(r, 1200))
    const locDB = {
      'new york': { lat: 40.7128, lng: -74.0060, ip: '104.21.88.32', country: 'USA', proto: 'SOCKS5' },
      'london': { lat: 51.5074, lng: -0.1278, ip: '178.62.52.87', country: 'United Kingdom', proto: 'HTTPS' },
      'frankfurt': { lat: 50.1109, lng: 8.6821, ip: '185.220.101.47', country: 'Germany', proto: 'HTTPS' },
      'tokyo': { lat: 35.6762, lng: 139.6503, ip: '43.198.77.12', country: 'Japan', proto: 'HTTP' },
      'singapore': { lat: 1.3521, lng: 103.8198, ip: '103.86.96.100', country: 'Singapore', proto: 'HTTPS' },
      'paris': { lat: 48.8566, lng: 2.3522, ip: '51.38.71.99', country: 'France', proto: 'SOCKS5' },
      'amsterdam': { lat: 52.3676, lng: 4.9041, ip: '194.165.16.10', country: 'Netherlands', proto: 'HTTPS' },
      'berlin': { lat: 52.5200, lng: 13.4050, ip: '91.108.4.200', country: 'Germany', proto: 'HTTP' },
      'mumbai': { lat: 19.0760, lng: 72.8777, ip: '103.47.22.88', country: 'India', proto: 'HTTPS' },
      'delhi': { lat: 28.6139, lng: 77.2090, ip: '103.22.44.12', country: 'India', proto: 'SOCKS5' },
      'dubai': { lat: 25.2048, lng: 55.2708, ip: '95.216.44.88', country: 'UAE', proto: 'HTTPS' },
      'toronto': { lat: 43.6532, lng: -79.3832, ip: '66.220.12.44', country: 'Canada', proto: 'SOCKS5' },
      'sydney': { lat: -33.8688, lng: 151.2093, ip: '49.145.33.22', country: 'Australia', proto: 'HTTPS' },
      'seoul': { lat: 37.5665, lng: 126.9780, ip: '14.52.88.33', country: 'South Korea', proto: 'HTTPS' },
    }
    const key = mapAddr.toLowerCase().trim()
    let found = null
    for (const k of Object.keys(locDB)) { if (key.includes(k) || k.includes(key.split(',')[0].trim())) { found = { ...locDB[k], name: mapAddr }; break } }
    if (!found) found = { lat: Math.random() * 130 - 55, lng: Math.random() * 340 - 170, ip: randIP(), country: 'Unknown', proto: 'HTTPS', name: mapAddr }
    setMapResult(found)
    setMapFrame(`https://www.openstreetmap.org/export/embed.html?bbox=${found.lng-1.2},${found.lat-0.8},${found.lng+1.2},${found.lat+0.8}&layer=mapnik&marker=${found.lat},${found.lng}`)
    setMapLoading(false)
  }

  // Chat
  const sendChat = async () => {
    const q = chatInput.trim(); if (!q) return
    setChatInput('')
    setMsgs(m => [...m, { role: 'user', text: q }, { role: 'bot', text: '...' }])
    setChatLoading(true)
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q }) })
    const data = await res.json()
    setMsgs(m => [...m.slice(0, -1), { role: 'bot', text: data.reply }])
    setChatLoading(false)
    setTimeout(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight }, 100)
  }

  // Generate proxy
  const genProxy = () => {
    const cityMap = { DE: ['Hamburg','Munich','Cologne'], US: ['Los Angeles','Chicago','Seattle'], UK: ['Manchester','Birmingham','Leeds'], JP: ['Osaka','Kyoto','Nagoya'], SG: ['Jurong'], FR: ['Lyon','Marseille'], NL: ['Rotterdam'], CA: ['Vancouver','Montreal'], AU: ['Sydney','Melbourne'] }
    const cnMap = { DE: 'Germany', US: 'USA', UK: 'UK', JP: 'Japan', SG: 'Singapore', FR: 'France', NL: 'Netherlands', CA: 'Canada', AU: 'Australia' }
    const flagMap = { DE: '🇩🇪', US: '🇺🇸', UK: '🇬🇧', JP: '🇯🇵', SG: '🇸🇬', FR: '🇫🇷', NL: '🇳🇱', CA: '🇨🇦', AU: '🇦🇺' }
    const cities = cityMap[genCountry] || ['City']
    const city = cities[Math.floor(Math.random() * cities.length)]
    const ip = randIP()
    const np = { ip, host: `${city.toLowerCase().replace(/ /g,'')}.psm.net`, port: genProto === 'SOCKS5' ? 1080 : 8080, proto: genProto, country: genCountry, flag: flagMap[genCountry], city, country_name: cnMap[genCountry], ping: Math.floor(Math.random() * 60 + 10), lat: 0, lng: 0 }
    setProxies(p => [np, ...p])
    showToast(`✅ New proxy generated: ${city} — ${ip}`)
  }

  // Export Excel
  const exportExcel = async () => {
    setExporting(true)
    const res = await fetch('/api/export-excel')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `proxy_server_data_${Date.now()}.xlsx`; a.click()
    URL.revokeObjectURL(url)
    setExporting(false)
    showToast('📊 Excel file downloaded!')
  }

  if (status === 'loading') return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',fontSize:18,color:'var(--blue)' }}>Loading...</div>
  if (!session) return null

  return (
    <>
      <Head><title>Proxy Server Maker</title></Head>
      <div className="page-wrap" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        {/* NAV */}
        <div className="nav">
          <span className="nav-logo">PSM</span>
          <span className="nav-title">Proxy Server Maker</span>
          <span style={{ fontSize: 12, opacity: .8 }}>Hi, {session.user.name?.split(' ')[0]}</span>
          <button onClick={() => signOut({ callbackUrl: '/signin' })} style={{ background:'rgba(255,255,255,.15)',border:'none',color:'#fff',borderRadius:7,padding:'4px 10px',fontSize:11,fontWeight:700,cursor:'pointer',marginLeft:6 }}>Sign out</button>
        </div>

        {/* STATUS BAR */}
        <div className="sbar">
          <div className="spill"><span className="dot-g"></span>Proxy: <b>{activeProxy.ip}</b></div>
          <div className="spill"><span className="dot-r"></span>Real: <b>{realIP.ip}</b></div>
          <div style={{ marginLeft: 'auto', fontSize: 10, opacity: .7 }}>{new Date().toLocaleTimeString()}</div>
        </div>

        {/* CHANGE IP BUTTON — always visible */}
        <div style={{ background: 'var(--blue-pale)', padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center', borderBottom: '1.5px solid #90CAF9' }}>
          <button className="btn btn-primary" onClick={changeIP} disabled={changingIP} style={{ flex: 1, padding: '10px' }}>
            {changingIP ? <><span className="spin">⟳</span> Changing IP...</> : '🔄 Change IP Now'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={exportExcel} disabled={exporting}>
            {exporting ? '...' : '📊 Excel'}
          </button>
        </div>

        {/* TABS */}
        {tab === 'home' && <HomeTab realIP={realIP} activeProxy={activeProxy} uptime={uptime} dataMB={dataMB} ping={ping} countdown={countdown} autoRotate={autoRotate} setAutoRotate={setAutoRotate} changeIP={changeIP} changingIP={changingIP} fmtCD={fmtCD} fmt={fmt} setTab={setTab} />}
        {tab === 'map' && <MapTab mapAddr={mapAddr} setMapAddr={setMapAddr} geocodeAddress={geocodeAddress} mapLoading={mapLoading} mapResult={mapResult} mapFrame={mapFrame} realIP={realIP} activeProxy={activeProxy} />}
        {tab === 'proxies' && <ProxiesTab proxies={proxies} activeProxy={activeProxy} setActiveProxy={setActiveProxy} genCountry={genCountry} setGenCountry={setGenCountry} genProto={genProto} setGenProto={setGenProto} genProxy={genProxy} showToast={showToast} />}
        {tab === 'change' && <ChangeTab proxies={proxies} activeProxy={activeProxy} setActiveProxy={setActiveProxy} showToast={showToast} autoRotate={autoRotate} setAutoRotate={setAutoRotate} countdown={countdown} fmtCD={fmtCD} exportExcel={exportExcel} exporting={exporting} />}
        {tab === 'chat' && <ChatTab msgs={msgs} chatInput={chatInput} setChatInput={setChatInput} sendChat={sendChat} chatLoading={chatLoading} chatRef={chatRef} />}

        {/* BOTTOM NAV */}
        <div className="bnav">
          {[['home','🏠','Home'],['map','🗺️','Map'],['proxies','🖥️','Proxies'],['change','🔄','Change'],['chat','✨','Keli P.']].map(([id,icon,label]) => (
            <button key={id} className={`bn${tab===id?' on':''}`} onClick={() => setTab(id)}>
              <span style={{ fontSize: 20 }}>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {toast && <div className="success-toast">{toast}</div>}
      </div>
    </>
  )
}

function HomeTab({ realIP, activeProxy, uptime, dataMB, ping, countdown, autoRotate, setAutoRotate, changeIP, changingIP, fmtCD, fmt, setTab }) {
  const fmt2 = (s) => `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
  return (
    <div className="body-scroll" style={{ flex: 1 }}>
      {/* Live Ticker */}
      <div className="ticker">
        <div className="tick"><div className="tick-l">Proxy IP</div><div className="tick-v" style={{ fontSize: 12 }}>{activeProxy.ip}</div></div>
        <div className="tick"><div className="tick-l">Real IP</div><div className="tick-v" style={{ fontSize: 12 }}>{realIP.ip}</div></div>
        <div className="tick"><div className="tick-l">Ping</div><div className="tick-v">{ping}ms</div></div>
        <div className="tick"><div className="tick-l">Data</div><div className="tick-v">{dataMB.toFixed(1)}MB</div></div>
        <div className="tick"><div className="tick-l">Uptime</div><div className="tick-v" style={{ fontSize: 12 }}>{fmt2(uptime)}</div></div>
      </div>
      {/* Map visual */}
      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text2)', marginBottom: 7 }}>📡 Live connection map</div>
      <div style={{ background: '#0D1B2A', borderRadius: 10, overflow: 'hidden', marginBottom: 14, position: 'relative', border: '1.5px solid #1e3a5f' }}>
        <svg width="100%" viewBox="0 0 400 200">
          <rect width="400" height="200" fill="#0D1B2A"/>
          <path d="M0 60 Q200 40 400 60" stroke="#fff" fill="none" strokeWidth=".4" opacity=".08"/>
          <path d="M0 100 Q200 80 400 100" stroke="#fff" fill="none" strokeWidth=".4" opacity=".08"/>
          <path d="M0 140 Q200 120 400 140" stroke="#fff" fill="none" strokeWidth=".4" opacity=".08"/>
          <path d="M80 0 Q75 100 80 200" stroke="#fff" fill="none" strokeWidth=".4" opacity=".08"/>
          <path d="M200 0 Q195 100 200 200" stroke="#fff" fill="none" strokeWidth=".4" opacity=".08"/>
          <path d="M320 0 Q315 100 320 200" stroke="#fff" fill="none" strokeWidth=".4" opacity=".08"/>
          <ellipse cx="100" cy="120" rx="22" ry="13" fill="#1e3d5e" stroke="#42A5F5" strokeWidth="1" opacity=".6"/>
          <ellipse cx="260" cy="90" rx="30" ry="16" fill="#1e3d5e" stroke="#42A5F5" strokeWidth="1" opacity=".6"/>
          <line x1="210" y1="88" x2="310" y2="115" stroke="#42A5F5" strokeWidth="1.5" strokeDasharray="5,4" opacity=".7"/>
          <circle cx="210" cy="88" r="7" fill="#42A5F5" opacity=".9"/>
          <circle cx="210" cy="88" r="3.5" fill="#fff"/>
          <circle cx="310" cy="117" r="7" fill="#EF5350" opacity=".9"/>
          <circle cx="310" cy="117" r="3.5" fill="#fff"/>
          <text x="218" y="84" fill="#90CAF9" fontSize="9" fontWeight="700">Proxy: {activeProxy.city}</text>
          <text x="318" y="113" fill="#EF9A9A" fontSize="9" fontWeight="700">You: {realIP.city}</text>
        </svg>
        <div style={{ background: 'rgba(13,71,161,.88)', color: '#fff', padding: '8px 14px', display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <div><b>{activeProxy.flag} {activeProxy.city}, {activeProxy.country_name}</b><div style={{ opacity:.7, fontSize:10 }}>Proxy server location</div></div>
          <div style={{ textAlign:'right' }}><b style={{ fontFamily:'monospace' }}>{activeProxy.ip}</b><div style={{ opacity:.7, fontSize:10 }}>Proxy IP shown to websites</div></div>
        </div>
      </div>
      {/* IP Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        <div className="card-dark" style={{ padding: 12 }}>
          <div style={{ color: '#EF5350', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', marginBottom: 5 }}>👁️ Your Real IP</div>
          <div style={{ color: '#EF9A9A', fontSize: 14, fontWeight: 800 }}>{realIP.ip}</div>
          <div style={{ color: '#455a64', fontSize: 11, marginTop: 3 }}>{realIP.city}, {realIP.country}</div>
          <div style={{ color: '#455a64', fontSize: 10, marginTop: 2 }}>{realIP.isp}</div>
        </div>
        <div className="card-dark" style={{ padding: 12 }}>
          <div style={{ color: '#4CAF50', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', marginBottom: 5 }}>🛡️ Proxy IP (Shown)</div>
          <div style={{ color: '#E3F2FD', fontSize: 14, fontWeight: 800 }}>{activeProxy.ip}</div>
          <div style={{ color: '#78909c', fontSize: 11, marginTop: 3 }}>{activeProxy.city}, {activeProxy.country_name}</div>
          <div style={{ color: '#78909c', fontSize: 10, marginTop: 2 }}>{activeProxy.proto} · {ping}ms</div>
        </div>
      </div>
      {/* Active proxy card */}
      <div className="card card-blue" style={{ marginBottom: 14 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span style={{ fontWeight: 800, color: 'var(--blue)' }}>Active Proxy</span>
          <span className="badge badge-green">✅ Connected</span>
        </div>
        {[['Location', `${activeProxy.flag} ${activeProxy.city}, ${activeProxy.country_name}`],['Proxy IP', activeProxy.ip],['Protocol', activeProxy.proto],['Ping', `${ping} ms`]].map(([k,v]) => (
          <div key={k} className="row-between" style={{ marginBottom: 7 }}>
            <span style={{ color:'var(--text2)', fontSize:13 }}>{k}</span>
            <span style={{ fontWeight:700, fontSize:13 }}>{v}</span>
          </div>
        ))}
        <div className="row-between">
          <span style={{ color:'var(--text2)', fontSize:13 }}>Auto-rotate</span>
          <button className={`toggle${autoRotate?' on':''}`} onClick={() => setAutoRotate(a => !a)}></button>
        </div>
        {autoRotate && <div style={{ fontSize:11, color:'var(--text3)', marginTop:5 }}>⏱ Next rotation in: <b>{fmtCD(countdown)}</b></div>}
      </div>
      <button className="btn btn-primary btn-full" onClick={changeIP} disabled={changingIP} style={{ marginBottom: 10, padding: '13px' }}>
        {changingIP ? <><span className="spin">⟳</span> Changing IP...</> : '🔄 Change IP Now'}
      </button>
      <button className="btn btn-secondary btn-full" onClick={() => setTab('chat')} style={{ padding: '11px' }}>✨ Ask Keli P. — Gemini AI</button>
    </div>
  )
}

function MapTab({ mapAddr, setMapAddr, geocodeAddress, mapLoading, mapResult, mapFrame, realIP, activeProxy }) {
  return (
    <div className="body-scroll" style={{ flex: 1 }}>
      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>🔍 Enter address — get a proxy IP for that location</div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input className="field" style={{ flex: 1, margin: 0, padding: '10px 13px', border: '1.5px solid var(--gray2)', borderRadius: 'var(--radius)', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} placeholder="City or country (e.g. Tokyo, New York...)" value={mapAddr} onChange={e => setMapAddr(e.target.value)} onKeyDown={e => e.key === 'Enter' && geocodeAddress()} />
        <button className="btn btn-primary" onClick={geocodeAddress}>🔍 Find</button>
      </div>
      <div className="map-wrap">
        {!mapFrame ? (
          <div style={{ height: 260, background: '#0D1B2A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#90CAF9', gap: 10 }}>
            {mapLoading ? <><span className="spin" style={{ fontSize: 32 }}>⟳</span><div style={{ fontSize: 13 }}>Resolving and loading map...</div></> : <><div style={{ fontSize: 48, opacity: .4 }}>🗺️</div><div style={{ fontSize: 13, opacity: .6 }}>Enter an address above to load the map</div><div style={{ fontSize: 11, opacity: .4 }}>Powered by OpenStreetMap</div></>}
          </div>
        ) : (
          <>
            <iframe src={mapFrame} style={{ width: '100%', height: 260, border: 'none', display: 'block' }} />
            <div className="map-top"><div className="mchip"><span className="dot-g"></span>{mapAddr}</div><div className="mchip" style={{ marginLeft: 'auto' }}>🛰️ Satellite</div></div>
            {mapResult && (
              <div className="map-bot">
                <div><div style={{ fontWeight: 700, fontSize: 12 }}>{mapAddr}</div><div style={{ opacity:.7, fontSize:10 }}>Proxy location</div></div>
                <div style={{ textAlign:'right' }}><div style={{ fontWeight:800, fontSize:13, fontFamily:'monospace' }}>{mapResult.ip}</div><div style={{ opacity:.7, fontSize:10 }}>Assigned proxy IP</div></div>
              </div>
            )}
          </>
        )}
      </div>
      {/* Result */}
      <div className="card-dark" style={{ marginBottom: 12 }}>
        {mapLoading && <div style={{ textAlign:'center', padding:12, color:'#90CAF9', fontSize:13 }}><span className="spin">⟳</span> Assigning proxy IP...</div>}
        <div className="ip-row"><span className="ip-label">📍 Searched address</span><span className="ip-small">{mapAddr || '—'}</span></div>
        <div className="ip-sep"></div>
        <div className="ip-row">
          <span className="ip-label">🛡️ Proxy IP assigned</span>
          <div style={{ display:'flex',alignItems:'center',gap:8 }}>
            <span className="ip-val">{mapResult?.ip || '—'}</span>
            {mapResult && <button className="copy-btn" onClick={() => { navigator.clipboard?.writeText(mapResult.ip); }}>COPY</button>}
          </div>
        </div>
        <div className="ip-row"><span className="ip-label">👁️ Your real IP</span><span style={{ color:'#455a64', fontSize:13 }}>●●●.●●.●●.●●●</span></div>
        <div className="ip-row"><span className="ip-label">🌍 Country</span><span className="ip-small">{mapResult?.country || '—'}</span></div>
        <div className="ip-row"><span className="ip-label">🔌 Protocol</span><span className="ip-small">{mapResult?.proto || '—'}</span></div>
      </div>
      {/* Real IP on map */}
      <div className="card card-blue" style={{ marginBottom: 0 }}>
        <div style={{ fontWeight: 700, color: 'var(--blue)', marginBottom: 8 }}>📍 Two map points</div>
        <div style={{ display:'flex',gap:10 }}>
          <div style={{ flex:1, background:'rgba(66,165,245,.15)', borderRadius:8, padding:'8px 10px', textAlign:'center', border:'1px solid #90CAF9' }}>
            <div style={{ fontSize:10, color:'var(--blue-dark)', fontWeight:700, marginBottom:3 }}>PROXY LOCATION</div>
            <div style={{ fontWeight:800, fontSize:13 }}>{mapResult?.ip || activeProxy.ip}</div>
            <div style={{ fontSize:11, color:'var(--text2)' }}>{mapAddr || `${activeProxy.city}`}</div>
          </div>
          <div style={{ flex:1, background:'rgba(239,83,80,.08)', borderRadius:8, padding:'8px 10px', textAlign:'center', border:'1px solid #FFCDD2' }}>
            <div style={{ fontSize:10, color:'#C62828', fontWeight:700, marginBottom:3 }}>YOUR REAL LOCATION</div>
            <div style={{ fontWeight:800, fontSize:13 }}>{realIP.ip}</div>
            <div style={{ fontSize:11, color:'var(--text2)' }}>{realIP.city}, {realIP.country}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProxiesTab({ proxies, activeProxy, setActiveProxy, genCountry, setGenCountry, genProto, setGenProto, genProxy, showToast }) {
  return (
    <div className="body-scroll" style={{ flex: 1 }}>
      <div className="card card-blue" style={{ marginBottom: 14 }}>
        <div style={{ fontWeight: 800, color: 'var(--blue)', marginBottom: 10 }}>⚙️ Generate random proxy server</div>
        <div style={{ display:'flex', gap:8, marginBottom:10 }}>
          <select style={{ flex:1, padding:'9px 12px', border:'1.5px solid var(--gray2)', borderRadius:'var(--radius)', fontSize:13, outline:'none' }} value={genCountry} onChange={e => setGenCountry(e.target.value)}>
            {[['DE','🇩🇪 Germany'],['US','🇺🇸 USA'],['UK','🇬🇧 UK'],['JP','🇯🇵 Japan'],['SG','🇸🇬 Singapore'],['FR','🇫🇷 France'],['NL','🇳🇱 Netherlands'],['CA','🇨🇦 Canada'],['AU','🇦🇺 Australia'],['IN','🇮🇳 India']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <select style={{ flex:1, padding:'9px 12px', border:'1.5px solid var(--gray2)', borderRadius:'var(--radius)', fontSize:13, outline:'none' }} value={genProto} onChange={e => setGenProto(e.target.value)}>
            <option>HTTPS</option><option>SOCKS5</option><option>HTTP</option>
          </select>
        </div>
        <button className="btn btn-primary btn-full" onClick={genProxy}>⚡ Generate Random Proxy</button>
      </div>
      <div style={{ fontWeight:700, fontSize:13, color:'var(--text2)', marginBottom:9 }}>Saved proxy servers ({proxies.length})</div>
      {proxies.map((p, i) => (
        <div key={i} style={{ border:`1.5px solid ${p.ip===activeProxy.ip?'#1565C0':'var(--gray2)'}`, borderRadius:10, padding:'12px 14px', marginBottom:9, background: p.ip===activeProxy.ip?'var(--blue-pale)':'#fff', transition:'.15s' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <div style={{ fontWeight:700, fontSize:14 }}>{p.flag} {p.city}, {p.country_name}</div>
              <div style={{ fontFamily:'monospace', fontSize:12, color:'var(--text3)', marginTop:2 }}>{p.ip} · {p.proto} · {p.ping}ms</div>
            </div>
            <div style={{ display:'flex', gap:6, alignItems:'center' }}>
              {p.ip===activeProxy.ip ? <span className="badge badge-green">✅ Active</span> : <span className="badge badge-orange">💤 Idle</span>}
              <button className="btn btn-secondary btn-sm" onClick={() => { setActiveProxy(p); showToast(`Connected to ${p.city}`) }}>🔌 Use</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function ChangeTab({ proxies, activeProxy, setActiveProxy, showToast, autoRotate, setAutoRotate, countdown, fmtCD, exportExcel, exporting }) {
  const [fProto, setFProto] = useState('')
  const [fCountry, setFCountry] = useState('')
  const filtered = proxies.filter(p => (!fProto || p.proto === fProto) && (!fCountry || p.country === fCountry))
  return (
    <div className="body-scroll" style={{ flex: 1 }}>
      <div className="card card-blue" style={{ marginBottom: 14 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
          <div style={{ flex:1 }}><div style={{ fontWeight:800 }}>🔄 Auto-rotate proxy</div><div style={{ fontSize:12, color:'var(--text2)', marginTop:2 }}>Automatically change proxy server</div></div>
          <button className={`toggle${autoRotate?' on':''}`} onClick={() => setAutoRotate(a=>!a)}></button>
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          {[5,10,30,60].map(m => <button key={m} className="btn btn-secondary btn-sm" onClick={() => showToast(`⏱ Auto-rotate: ${m} min`)}>{m} min</button>)}
        </div>
        {autoRotate && <div style={{ fontSize:12, color:'var(--blue)', marginTop:9, fontWeight:700 }}>⏳ Next rotation: {fmtCD(countdown)}</div>}
      </div>
      {/* Excel export */}
      <div className="card" style={{ marginBottom:14, display:'flex', alignItems:'center', gap:12 }}>
        <div style={{ fontSize:32 }}>📊</div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:800, fontSize:14 }}>Export user data to Excel</div>
          <div style={{ fontSize:12, color:'var(--text2)', marginTop:2 }}>Download .xlsx with all user proxy records</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={exportExcel} disabled={exporting}>{exporting?'⟳':'📥 Export'}</button>
      </div>
      {/* Proxy Link Directory */}
      <div style={{ fontWeight:800, fontSize:14, marginBottom:10 }}>🔗 Proxy Link Directory</div>
      <div style={{ display:'flex', gap:8, marginBottom:10, flexWrap:'wrap' }}>
        <select style={{ padding:'7px 10px', border:'1.5px solid var(--gray2)', borderRadius:8, fontSize:12, outline:'none' }} value={fProto} onChange={e => setFProto(e.target.value)}>
          <option value="">All protocols</option><option>HTTPS</option><option>SOCKS5</option><option>HTTP</option>
        </select>
        <select style={{ padding:'7px 10px', border:'1.5px solid var(--gray2)', borderRadius:8, fontSize:12, outline:'none' }} value={fCountry} onChange={e => setFCountry(e.target.value)}>
          <option value="">All countries</option>
          {[...new Set(proxies.map(p=>p.country))].map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {filtered.map((p, i) => {
        const link = `${p.proto.toLowerCase()}://${p.host}:${p.port}`
        return (
          <div key={i} className="lcard fadein">
            <div style={{ minWidth:0 }}>
              <div className="lurl">{link}</div>
              <div className="lmeta">{p.flag} {p.city} · {p.ip} · {p.ping}ms</div>
            </div>
            <div style={{ display:'flex', gap:5, flexShrink:0, alignItems:'center' }}>
              <span className={`badge ${p.ping<40?'badge-green':'badge-orange'}`}>{p.ping<40?'Fast':'Medium'}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => { setActiveProxy(p); showToast(`✅ Connected to ${p.city}`) }}>🔌</button>
              <button className="btn btn-secondary btn-sm" onClick={() => { navigator.clipboard?.writeText(link); showToast('📋 Link copied!') }}>📋</button>
            </div>
          </div>
        )
      })}
      {filtered.length === 0 && <div style={{ textAlign:'center', color:'var(--text3)', padding:20 }}>No proxy links match the filter.</div>}
    </div>
  )
}

function ChatTab({ msgs, chatInput, setChatInput, sendChat, chatLoading, chatRef }) {
  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column' }}>
      <div className="chat-wrap" style={{ flex:1, display:'flex', flexDirection:'column', borderRadius:0, border:'none' }}>
        <div className="chat-head">
          <div className="chat-av">KP</div>
          <div>
            <div style={{ fontWeight:800, fontSize:14 }}>Keli P. <span className="gbadge">Gemini AI</span></div>
            <div style={{ fontSize:10, opacity:.75 }}><span className="dot-g" style={{ width:7,height:7,display:'inline-block' }}></span> AI Help Center · Online</div>
          </div>
        </div>
        <div className="msgs" ref={chatRef} style={{ flex:1 }}>
          {msgs.map((m, i) => (
            <div key={i} className={`msg-row${m.role==='user'?' u':''} fadein`}>
              {m.role==='bot' && <div className="mini-av">KP</div>}
              <div className={`msg msg-${m.role==='bot'?'bot':'user'}`}>
                {m.text === '...' ? <span className="spin">⟳</span> : m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="chips">
          {['Hide my IP', 'What is SOCKS5?', 'Change server?', 'Is this safe?', 'How does map work?'].map(q => (
            <button key={q} className="chip" onClick={() => { setChatInput(q); }}>{q}</button>
          ))}
        </div>
        <div className="chat-inbar">
          <span style={{ fontSize:20 }}>🎤</span>
          <input placeholder="Ask Keli P. (Gemini AI)..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key==='Enter' && sendChat()} />
          <button className="send-btn" onClick={sendChat} disabled={chatLoading}>➤</button>
        </div>
      </div>
      <div style={{ textAlign:'center', padding:'8px', fontSize:11, color:'var(--text3)' }}>✨ Powered by Google Gemini AI</div>
    </div>
  )
}
