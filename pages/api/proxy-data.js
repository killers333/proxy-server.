// pages/api/proxy-data.js
// In-memory store — swap for Vercel KV / Supabase / MongoDB in production
const proxyRecords = []

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { name, email, realIp, realLocation, proxyIp, proxyLocation, protocol } = req.body
    if (!email) return res.status(400).json({ error: 'Email required' })
    const record = {
      id: Date.now(),
      name: name || 'Unknown',
      email,
      realIp,
      realLocation,
      proxyIp,
      proxyLocation,
      protocol,
      timestamp: new Date().toISOString(),
    }
    proxyRecords.push(record)
    return res.status(200).json({ success: true, record })
  }

  if (req.method === 'GET') {
    return res.status(200).json({ records: proxyRecords })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
