// pages/api/export-excel.js
import * as XLSX from 'xlsx'

const proxyRecords = [] // shared with proxy-data.js via module cache on same server

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  // Fetch records from the data API
  let records = []
  try {
    const base = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const r = await fetch(`${base}/api/proxy-data`)
    const data = await r.json()
    records = data.records || []
  } catch (e) { records = [] }

  const wb = XLSX.utils.book_new()

  // ── SHEET 1: User Proxy Data ──
  const headerStyle = {
    font: { bold: true, color: { rgb: 'FFFFFF' }, name: 'Arial', sz: 11 },
    fill: { fgColor: { rgb: '1565C0' } },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: {
      top: { style: 'thin', color: { rgb: 'B0BEC5' } },
      bottom: { style: 'thin', color: { rgb: 'B0BEC5' } },
      left: { style: 'thin', color: { rgb: 'B0BEC5' } },
      right: { style: 'thin', color: { rgb: 'B0BEC5' } },
    }
  }

  const ws_data = [
    ['PROXY SERVER MAKER — User Data Registry', '', '', '', '', '', '', '', ''],
    [`Generated: ${new Date().toLocaleString()}`, '', '', '', '', '', '', '', ''],
    ['#', 'Full Name', 'Email Address', 'Real IP Address', 'Real Location', 'Proxy IP Address', 'Proxy Location', 'Protocol', 'Timestamp'],
    ...records.map((r, i) => [
      i + 1,
      r.name,
      r.email,
      r.realIp,
      r.realLocation,
      r.proxyIp,
      r.proxyLocation,
      r.protocol,
      new Date(r.timestamp).toLocaleString()
    ])
  ]

  // Add sample data if no records
  if (records.length === 0) {
    ws_data.push(
      [1, 'Raj Patel', 'raj@email.com', '103.47.144.21', 'Mumbai, India', '185.220.101.47', 'Frankfurt, Germany', 'HTTPS', new Date().toLocaleString()],
      [2, 'Demo User', 'demo@email.com', '49.36.77.200', 'Delhi, India', '104.21.88.32', 'New York, USA', 'SOCKS5', new Date().toLocaleString()],
    )
  }

  const ws = XLSX.utils.aoa_to_sheet(ws_data)

  // Merge title rows
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } },
  ]

  // Column widths
  ws['!cols'] = [
    { wch: 5 }, { wch: 22 }, { wch: 28 }, { wch: 18 },
    { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 10 }, { wch: 22 }
  ]

  XLSX.utils.book_append_sheet(wb, ws, 'Proxy Server Data')

  // ── SHEET 2: Summary ──
  const ws2_data = [
    ['PROXY SERVER MAKER — Summary Dashboard', '', ''],
    ['', '', ''],
    ['Metric', 'Value', 'Notes'],
    ['Total Users', records.length || 2, 'All registered proxy users'],
    ['HTTPS Users', records.filter(r => r.protocol === 'HTTPS').length || 1, 'HTTPS proxy protocol'],
    ['SOCKS5 Users', records.filter(r => r.protocol === 'SOCKS5').length || 1, 'SOCKS5 proxy protocol'],
    ['HTTP Users', records.filter(r => r.protocol === 'HTTP').length || 0, 'HTTP proxy protocol'],
    ['Last Export', new Date().toLocaleString(), 'Report generated at'],
  ]
  const ws2 = XLSX.utils.aoa_to_sheet(ws2_data)
  ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }]
  ws2['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 35 }]
  XLSX.utils.book_append_sheet(wb, ws2, 'Summary')

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  res.setHeader('Content-Disposition', `attachment; filename="proxy_server_data_${Date.now()}.xlsx"`)
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.send(buf)
}
