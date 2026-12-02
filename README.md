# 제 1회 랜딩톤 출품용

아이디어가 여러개라서 랜딩마다 `apps/<이름>/`으로 소스와 에셋을 나눠 둔 모노레포로 만들어봤습니다.

## 실행

```bash
pnpm install
```

| 목적 | 명령 | 설명 |
|------|------|------|
| 작품 하나만 개발 (HMR) | `pnpm dev` | Meridian만, `http://localhost:5173` |
|  | `pnpm dev:roamingpick` | `http://localhost:5714/roamingpick/` |
| **한 도메인·두 경로**로 로컬 확인 | `pnpm build:site` → `pnpm preview:site` | Cloudflare와 같은 **빌드 결과물**을 `http://localhost:4173` 에서 확인 |

`pnpm dev`는 Vite 개발 서버라 **한 앱씩**만 뜹니다. `/` 와 `/roamingpick/` 을 **한 포트에서 같이** 보려면 반드시 빌드 후 `preview:site` 입니다.

### 한 도메인에 두 작품 (배포)

| 경로 | 작품 |
|------|------|
| `/` | Meridian |
| `/roamingpick/` | 로밍픽 |

```bash
pnpm build:site      # dist/ + _redirects + serve.json
pnpm preview:site    # dist/serve.json 기준, 4173 포트
```

- **Cloudflare Pages** (권장 설정)

  | 항목 | 값 |
  |------|-----|
  | Build command | `pnpm build:site` |
  | Build output directory | `dist` |
  | Framework preset | None |
  | `NODE_VERSION` (환경 변수, 선택) | `22` |

  `pnpm-lock.yaml`이 있으면 pnpm으로 설치합니다.  
  `/roamingpick/` 라우팅은 빌드 시 `dist/_redirects`에 넣습니다 (200 프록시). Meridian(`/`)은 루트 `404.html`이 없으면 Pages 기본 SPA 폴백을 씁니다.

  CLI: `pnpm build:site` 후 `npx wrangler pages deploy dist` (루트 `wrangler.toml` 참고)

- **Vercel**: 루트 `vercel.json`
- **Netlify**: `dist/_redirects` (Cloudflare와 동일 파일)

## 작품

- **Meridian** — `apps/meridian` (가상의 글로벌 브랜드·프로덕트·공간 스튜디오 랜딩)
- **로밍픽** — `apps/roamingpick` (해외여행 eSIM 요금제 랜딩)


```bash
pnpm dev:roamingpick   # http://localhost:5714/roamingpick/
```

## Meridian — 지도·텍스처·사진 출처

화면 크레딧 대신 여기에 둡니다.

| 용도 | 출처 | 라이선스 |
|------|------|----------|
| 스타일 1·3 구체 텍스처 (`public/textures/world.jpg`) | [WebGL Globe](https://github.com/dataarts/webgl-globe) (Google Data Arts) | [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) |
| 스타일 2 해안·육지 (`coastline-110m.json`, `land-110m.json`) | [Natural Earth](https://www.naturalearthdata.com/) | 퍼블릭 도메인 |
| 전문 영역 02 `PRODUCT` 배경 (`public/practice/product.jpg`) | [Alexander von Schulz on Unsplash](https://unsplash.com/photos/abstract-metallic-curves-with-dramatic-lighting-mOEkHRdjgFw) | [Unsplash License](https://unsplash.com/license) |
| 전문 영역 03 `DIRECTION` 배경 (`public/practice/direction.jpg`) | [Declan Sun on Unsplash](https://unsplash.com/photos/geometric-shadow-cast-on-a-textured-wall-pBxhwTVYrgo) | [Unsplash License](https://unsplash.com/license) |
| 공간 01 `CONCOURSE` (`public/projects/concourse.jpg`) | [Levin Kohrt on Unsplash](https://unsplash.com/photos/a-close-up-of-a-metal-structure-with-sky-in-the-background-h3cmUbxe_OQ) | [Unsplash License](https://unsplash.com/license) |
| 공간 02 `PAVILION` (`public/projects/pavilion.jpg`) | [Matthieu Joannon on Unsplash](https://unsplash.com/photos/top-view-photography-of-spiral-staircase-W-KRXdgh_u0) | [Unsplash License](https://unsplash.com/license) |
| 공간 03 `HORIZON` (`public/projects/horizon.jpg`) | [Yohann Libot on Unsplash](https://unsplash.com/photos/modern-skyscraper-viewed-from-below-with-geometric-patterns-3igqHQf2NGU) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 01 `SOLACE` (`public/archive/solace.jpg`) | [Unsplash (`72aEtYlS5K0`)](https://unsplash.com/photos/a-black-and-white-photo-of-a-tunnel-72aEtYlS5K0) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 02 `PULSE` (`public/archive/pulse.jpg`) | [Egor Komarov on Unsplash](https://unsplash.com/photos/black-modular-synthesizer-on-a-wooden-surface-Co3ZCoA48Bw) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 03 `VAULT` (`public/archive/vault.jpg`) | [Paul Lichtblau on Unsplash](https://unsplash.com/photos/a-black-and-white-photo-of-a-building-with-a-skylight-dj8gcTn_01A) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 04 `LUMEN` (`public/archive/lumen.jpg`) | [Ryunosuke Kikuno on Unsplash](https://unsplash.com/photos/white-spiral-light-on-dark-room-gI3xX5z35Lo) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 05 `PRISM` (`public/archive/prism.jpg`) | [Unsplash (`2euQ8GX3owg`)](https://unsplash.com/photos/a-black-and-white-photo-of-a-light-in-a-room-2euQ8GX3owg) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 06 `FRAME` (`public/archive/frame.jpg`) | [Unsplash (`ZiQkhI7417A`)](https://unsplash.com/photos/low-angle-photography-of-metal-structure-ZiQkhI7417A) | [Unsplash License](https://unsplash.com/license) |
| 아카이브 07 `VERTEX` (`public/archive/vertex.jpg`) | [Sergio Aguirre on Unsplash](https://unsplash.com/photos/the-inside-of-a-building-with-a-glass-roof-olSEAcuChXg) | [Unsplash License](https://unsplash.com/license) |
