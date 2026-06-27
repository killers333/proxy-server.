// pages/api/ip.js
export default async function handler(req, res) {
  // Get real IP from headers (works on Vercel)
  const forwarded = req.headers['x-forwarded-for']
  const realIp = forwarded
    ? forwarded.split(',')[0].trim()
    : req.headers['x-real-ip'] || req.socket?.remoteAddress || '127.0.0.1'

  // Get geo info from ip-api (free, no key needed)
  let geo = { city: 'Unknown', country: 'Unknown', isp: 'Unknown', region: 'Unknown', lat: 0, lon: 0 }
  try {
    const geoRes = await fetch(`http://ip-api.com/json/${realIp}?fields=status,city,country,regionName,isp,lat,lon,query`)
    const geoData = await geoRes.json()
    if (geoData.status === 'success') {
      geo = { city: geoData.city, country: geoData.country, isp: geoData.isp, region: geoData.regionName, lat: geoData.lat, lon: geoData.lon }
    }
  } catch (e) {}

  res.status(200).json({ ip: realIp, ...geo })
}
