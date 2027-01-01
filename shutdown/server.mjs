import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const page = readFileSync(new URL('./index.html', import.meta.url))
const logo = readFileSync(new URL('../public/logo.webp', import.meta.url))
const gone = Buffer.from('{"error":"service_ended"}')

export function createClosureServer() {
  return createServer((request, response) => {
    const method = request.method
    const readable = method === 'GET' || method === 'HEAD'
    const url = request.url ?? '/'
    let pathname
    try {
      pathname = new URL(url, 'http://localhost').pathname
    } catch {
      pathname = ''
    }

    const isLogo = readable && pathname === '/logo.webp'
    const isHome = readable && pathname === '/'
    const htmlNavigation = readable && /^text\/html(?:[;,]|$)|,\s*text\/html(?:[;,]|$)/i.test(request.headers.accept ?? '')
    // Even retired URLs that ask for HTML cannot invoke any legacy code.
    const isPage = !isLogo && (isHome || htmlNavigation)
    const body = isLogo ? logo : isPage ? page : gone
    const status = isLogo || isHome ? 200 : 410
    response.writeHead(status, {
      'Content-Type': isLogo ? 'image/webp' : isPage ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    })
    response.end(method === 'HEAD' ? undefined : body)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createClosureServer().listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? '0.0.0.0')
}
