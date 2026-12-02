import { copyFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')

// Cloudflare Pages: 전역 /* 200 은 정적 파일 요청까지 프록시할 수 있어 로밍픽만 처리.
// Meridian(/) 은 루트에 404.html 이 없으면 Pages SPA 폴백으로 index.html 을 씀.
const redirects = `# Cloudflare Pages / Netlify
/roamingpick    /roamingpick/  308
/roamingpick/*  /roamingpick/index.html  200
`

writeFileSync(path.join(dist, '_redirects'), redirects, 'utf8')
copyFileSync(path.join(root, 'scripts', 'serve.json'), path.join(dist, 'serve.json'))