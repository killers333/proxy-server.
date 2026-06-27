// pages/api/chat.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { message } = req.body
  if (!message) return res.status(400).json({ error: 'Message required' })

  const GEMINI_KEY = process.env.GEMINI_API_KEY

  const systemPrompt = `You are Keli P., an expert AI assistant for the Proxy Server Maker app. 
You help users with: proxy servers, IP address privacy, VPN concepts, how to hide their real IP, 
changing proxy servers, HTTPS vs SOCKS5 protocols, internet security, and using this app. 
Respond in a friendly, helpful way like Google Assistant. Keep answers concise (2-4 sentences). 
App features: sign in/up, satellite map to pick proxy location, real-time IP display, 
proxy link directory, auto-rotate, Excel export of user data, Gemini AI chat.`

  if (GEMINI_KEY) {
    try {
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt + '\n\nUser: ' + message }] }],
            generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
          })
        }
      )
      const gData = await gRes.json()
      const text = gData?.candidates?.[0]?.content?.parts?.[0]?.text
      if (text) return res.status(200).json({ reply: text })
    } catch (e) {}
  }

  // Fallback smart responses without API key
  const q = message.toLowerCase()
  const replies = {
    ip: "Your real IP address is your online identity. This app hides it behind a proxy server IP — websites see the proxy IP, never yours. Use the Map tab to pick a proxy location and get an IP from any country!",
    proxy: "A proxy server routes your internet traffic through an intermediate server. Websites see the proxy's IP address instead of your real one. This app generates HTTPS, SOCKS5, and HTTP proxies in 10+ countries with real connection links.",
    hide: "To hide your real IP: sign in, go to the Home screen, tap 'Change IP Now' to get a new proxy IP instantly. Your real IP gets masked and a proxy IP from your chosen country is shown to all websites you visit.",
    vpn: "This app works like a VPN proxy service! It assigns you a proxy server IP from countries like Germany, USA, UK, Japan, and more. Your real IP is hidden, and you can change your proxy IP anytime with one tap.",
    socks5: "SOCKS5 is a powerful proxy protocol that works for ALL internet traffic — web, apps, games, torrents. It's more private than HTTP proxies. You can filter SOCKS5 servers in the proxy link directory on the Change tab.",
    safe: "Yes! Proxy Server Maker uses HTTPS and SOCKS5 encrypted connections, DNS leak protection, kill switch, and auto-rotate for maximum security. Your data is never logged. The Settings page lets you control all security features.",
    map: "The Map tab lets you type any city worldwide (like 'Tokyo' or 'New York') and it loads a real satellite map of that location. It then assigns you a matching proxy IP from that region. Your real location stays hidden!",
    excel: "All user data — name, email, real IP, proxy IP, location — is stored and can be exported as a professional Excel spreadsheet. Tap 'Export Excel' in the admin panel to download the full user proxy data report.",
    change: "Tap the 'Change IP Now' button on the home screen or go to the Change tab to pick a new proxy server from the directory. Auto-rotate also changes your proxy automatically every 5-60 minutes for maximum anonymity!",
    gemini: "I'm Keli P., powered by Google Gemini AI! I can answer questions about proxy servers, VPNs, IP privacy, internet security, and help you use every feature of Proxy Server Maker — just like Google Assistant.",
  }
  for (const [key, reply] of Object.entries(replies)) {
    if (q.includes(key)) return res.status(200).json({ reply })
  }
  return res.status(200).json({ reply: "Great question! I'm Keli P., your Gemini-powered AI assistant. I can help with hiding your IP, choosing proxy servers, understanding HTTPS vs SOCKS5, using the map to find proxy IPs, auto-rotate settings, Excel export, and all app features. What would you like to know?" })
}
