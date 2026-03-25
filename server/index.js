const express = require('express')
const cors = require('cors')
const crypto = require('crypto')
const path = require('path')
const db = require('./db')

const app = express()
app.use(cors())
app.use(express.json())

// --- Helpers ---

function generateShortCode(length = 6) {
  return crypto.randomBytes(length).toString('base64url').slice(0, length)
}

function isValidUrl(str) {
  try {
    const url = new URL(str)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// --- API Routes ---

// Create short URL
app.post('/api/urls', (req, res) => {
  const { url, customCode } = req.body

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'A valid HTTP/HTTPS URL is required' })
  }

  if (customCode) {
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(customCode)) {
      return res.status(400).json({
        error: 'Custom code must be 3-20 characters (letters, numbers, hyphens, underscores)'
      })
    }
    const existing = db.prepare('SELECT id FROM urls WHERE short_code = ?').get(customCode)
    if (existing) {
      return res.status(409).json({ error: 'That custom code is already taken' })
    }
  }

  const shortCode = customCode || generateShortCode()

  try {
    const stmt = db.prepare('INSERT INTO urls (short_code, original_url) VALUES (?, ?)')
    const result = stmt.run(shortCode, url)

    res.status(201).json({
      id: result.lastInsertRowid,
      short_code: shortCode,
      original_url: url
    })
  } catch {
    res.status(500).json({ error: 'Failed to create short URL' })
  }
})

// List all URLs with click counts
app.get('/api/urls', (_req, res) => {
  const urls = db.prepare(`
    SELECT u.id, u.short_code, u.original_url, u.created_at,
           COUNT(c.id) as click_count
    FROM urls u
    LEFT JOIN clicks c ON u.id = c.url_id
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `).all()

  res.json(urls)
})

// Get analytics for a specific URL
app.get('/api/urls/:id/analytics', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid ID' })
  }

  const url = db.prepare('SELECT * FROM urls WHERE id = ?').get(id)
  if (!url) return res.status(404).json({ error: 'URL not found' })

  const totalClicks = db.prepare('SELECT COUNT(*) as count FROM clicks WHERE url_id = ?').get(id).count

  const clicksByDay = db.prepare(`
    SELECT date(clicked_at) as date, COUNT(*) as count
    FROM clicks WHERE url_id = ?
    GROUP BY date(clicked_at)
    ORDER BY date ASC
  `).all(id)

  const recentClicks = db.prepare(`
    SELECT clicked_at, referrer, user_agent
    FROM clicks WHERE url_id = ?
    ORDER BY clicked_at DESC
    LIMIT 50
  `).all(id)

  res.json({ url, totalClicks, clicksByDay, recentClicks })
})

// Delete a URL and its clicks
app.delete('/api/urls/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid ID' })
  }

  db.prepare('DELETE FROM clicks WHERE url_id = ?').run(id)
  const result = db.prepare('DELETE FROM urls WHERE id = ?').run(id)

  if (result.changes === 0) return res.status(404).json({ error: 'URL not found' })
  res.json({ success: true })
})

// --- Redirect Handler ---

app.get('/s/:code', (req, res) => {
  const url = db.prepare('SELECT * FROM urls WHERE short_code = ?').get(req.params.code)
  if (!url) return res.status(404).json({ error: 'Short URL not found' })

  // Track click
  db.prepare(
    'INSERT INTO clicks (url_id, referrer, user_agent) VALUES (?, ?, ?)'
  ).run(url.id, req.get('referrer') || null, req.get('user-agent') || null)

  res.redirect(301, url.original_url)
})

// --- Production: serve built frontend ---

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'))
  })
}

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
