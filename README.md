# 🛡️ Proxy Server Maker
### Complete VPN Proxy App — Deploy on Vercel in 5 minutes

Live on: Chrome, Android, iOS, Windows, macOS

---

## 🚀 Deploy to Vercel (Step by Step)

### Step 1 — Create free accounts
- **GitHub**: https://github.com (free)
- **Vercel**: https://vercel.com (free, sign in with GitHub)

### Step 2 — Upload this code to GitHub
1. Go to https://github.com/new
2. Create repository name: `proxy-server-maker`
3. Upload all these files (drag and drop the folder)

### Step 3 — Deploy on Vercel
1. Go to https://vercel.com/new
2. Click **"Import Git Repository"**
3. Select your `proxy-server-maker` repo
4. Click **Deploy**
5. Wait ~2 minutes — your app is live!

### Step 4 — Set Environment Variables
In Vercel Dashboard → Settings → Environment Variables, add:

| Variable | Value |
|---|---|
| `NEXTAUTH_URL` | `https://your-app-name.vercel.app` |
| `NEXTAUTH_SECRET` | Any random 32-character string |
| `GEMINI_API_KEY` | Your Google Gemini API key (optional) |

### Step 5 — Get Gemini API Key (optional, for real AI)
1. Go to: https://makersuite.google.com/app/apikey
2. Click **Create API Key**
3. Copy and paste it into Vercel env variables as `GEMINI_API_KEY`

### Step 6 — Open in Chrome
Your app URL: `https://proxy-server-maker.vercel.app`
Open in Chrome, Chrome on Android, or any browser!

---

## ✨ Features
- ✅ Real sign in / sign up (bcrypt password hashing)
- ✅ reCAPTCHA on sign in and sign up
- ✅ Real IP detection (detects your actual IP from server)
- ✅ 🔄 **Change IP Now** button — changes proxy instantly
- ✅ OpenStreetMap satellite view — enter any city, get proxy IP
- ✅ Two map pins — proxy location + your real location
- ✅ Real-time ticker: proxy IP, real IP, ping, data, uptime
- ✅ Proxy link directory: HTTPS/SOCKS5/HTTP in 10+ countries
- ✅ Auto-rotate proxy (5/10/30/60 min intervals)
- ✅ 📊 Excel export: user name, email, real IP, proxy IP, location
- ✅ Keli P. — Gemini AI chatbot (smart proxy assistant)
- ✅ Works on Android, iOS, Windows, macOS, Linux

## 📱 Works on
- Chrome (desktop and Android)
- Safari (iOS)
- Firefox, Edge, Brave
- Any modern browser

## 🗄️ For Production Database
Replace in-memory storage with:
- **Vercel KV** (Redis) — easiest with Vercel
- **Supabase** (PostgreSQL) — free tier available  
- **MongoDB Atlas** — free tier available
- **PlanetScale** (MySQL) — free tier available

## 📁 File Structure
```
proxy-server-maker/
├── pages/
│   ├── index.js          ← Main app (home, map, proxies, change, chat)
│   ├── signin.js         ← Real sign in page
│   ├── signup.js         ← Real sign up page
│   ├── about.js          ← App description page
│   ├── _app.js           ← Next.js app wrapper
│   └── api/
│       ├── auth/
│       │   ├── [...nextauth].js  ← NextAuth real authentication
│       │   └── register.js       ← User registration API
│       ├── ip.js          ← Real IP detection
│       ├── proxy-data.js  ← Save/get user proxy records
│       ├── export-excel.js ← Download Excel file
│       └── chat.js        ← Gemini AI chatbot API
├── styles/
│   └── globals.css        ← All styling (white + blue theme)
├── package.json
├── next.config.js
├── vercel.json
└── README.md
```
