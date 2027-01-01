import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { createClosureServer } from './server.mjs'

test('closure runtime only displays the announcement and logo; old actions/assets are gone', async (t) => {
  const server = createClosureServer().listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const home = await fetch(base)
  assert.equal(home.status, 200)
  assert.equal(home.headers.get('cache-control'), 'no-store')
  assert.match(home.headers.get('content-security-policy'), /default-src 'none'/)
  const body = await home.text()
  assert.match(body, /2026年12月31日/)
  assert.match(body, /src="\/logo\.webp"/)
  assert.doesNotMatch(body, /<script|<form|href="https?:/i)
  const logo = await fetch(base + '/logo.webp')
  assert.equal(logo.status, 200)
  assert.equal(logo.headers.get('content-type'), 'image/webp')
  assert.deepEqual(Buffer.from(await logo.arrayBuffer()), readFileSync(new URL('../public/logo.webp', import.meta.url)))
  for (const path of ['/cars/1', '/managements', '/api/v1/cars', '/sitemaps/sitemap.xml', '/_nuxt/old.js', '/_ipx/foo', '/robots.txt', '/favicon.ico', '/%2e%2e/api/v1/cars']) {
    const response = await fetch(base + path)
    assert.equal(response.status, 410, path)
    assert.deepEqual(await response.json(), { error: 'service_ended' }, path)
    const navigation = await fetch(base + path, { headers: { accept: 'text/html,application/xhtml+xml' } })
    assert.equal(navigation.status, 410, path)
    assert.equal(await navigation.text(), body, path)
  }
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
    for (const path of ['/', '/logo.webp', '/api/v1/cars']) {
      const response = await fetch(base + path, { method, headers: { accept: 'text/html' } })
      assert.equal(response.status, 410, method + path)
      assert.deepEqual(await response.json(), { error: 'service_ended' })
      assert.equal(response.headers.get('access-control-allow-origin'), null)
    }
  }
  for (const [path, status] of [['/', 200], ['/logo.webp', 200], ['/api/v1/cars', 410]]) {
    const response = await fetch(base + path, { method: 'HEAD' })
    assert.equal(response.status, status)
    assert.equal(await response.text(), '')
  }
})
