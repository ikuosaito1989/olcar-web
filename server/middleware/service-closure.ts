export default defineEventHandler((event) => {
  const request = event.node.req
  if (
    Date.now() < Date.parse('2026-12-31T15:00:00Z') ||
    request.method !== 'GET' ||
    !request.headers.accept?.includes('text/html')
  ) {
    return
  }

  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setHeader(event, 'Cache-Control', 'no-store')
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>サービス終了のお知らせ</title>
  </head>
  <body style="margin:0;font-family:sans-serif;line-height:1.8;color:#333;background:#fffaf3">
    <main style="max-width:40rem;margin:12vh auto;padding:2rem">
      <h1>サービス終了のお知らせ</h1>
      <p>本サービスは2026年12月31日をもちまして終了いたしました。</p>
      <p>これまでご利用いただき、誠にありがとうございました。</p>
    </main>
  </body>
</html>`
})
