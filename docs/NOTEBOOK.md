# Amunat Web — Build Notebook

A record of **how this site was built**: every command, every Next.js / React / Tailwind / three.js API used, and which syntax belongs to which platform. Keep it as a lookup sheet.

> Built 2026-11-23 · Node 24.22.1 · npm 11.19.1 · Next.js 16.4.6 · React 19.3 · Tailwind CSS 4.3.3 · three 0.187 · TypeScript 5
> Source design: `../index (7).html` (single-file HTML/CSS/JS), ported to Next.js. Font: Chillax (Fontshare, ITF Free Font License, self-hosted).

---

## Contents

1. [Step-by-step log](#1-step-by-step-log)
2. [Project map](#2-project-map)
3. [Next.js syntax used (App Router)](#3-nextjs-syntax-used-app-router)
4. [React syntax used](#4-react-syntax-used)
5. [Tailwind CSS v4 syntax used](#5-tailwind-css-v4-syntax-used)
6. [three.js syntax used](#6-threejs-syntax-used)
7. [TypeScript patterns used](#7-typescript-patterns-used)
8. [Shell syntax: Bash vs PowerShell vs CMD](#8-shell-syntax-bash-vs-powershell-vs-cmd)
9. [Platform cheat-sheet: npm, Git, Vercel, Hostinger DNS](#9-platform-cheat-sheet)
10. [Vanilla JS → React: translation table](#10-vanilla-js--react-translation-table)
11. [Gotchas hit during the build](#11-gotchas-hit-during-the-build)
12. [How to… (common future edits)](#12-how-to-common-future-edits)

---

## 1. Step-by-step log

| # | Step | Command / action | Platform |
|---|------|------------------|----------|
| 1 | Check tools | `node -v` → v24.22.1, `npm -v` → 11.19.1 | any terminal |
| 2 | Create the app | `npx create-next-app@latest amunat-web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --turbopack --yes --disable-git` | npm / Node |
| 3 | Read the bundled docs | `node_modules/next/dist/docs/` (Next 16 ships its own docs; `AGENTS.md` says to read them because APIs changed) | — |
| 4 | Extract CSS + logo from the old HTML | small Node script: read `<style>…</style>` → `src/styles/site.css`; decode `data:image/png;base64,…` → `src/app/icon.png`, `src/app/apple-icon.png`, `public/logo.png` | Node (`fs`, `Buffer.from(b64,'base64')`) |
| 5 | Remove boilerplate | deleted `public/*.svg`, `src/app/favicon.ico` | Bash `rm` |
| 6 | Install three.js | `npm install three` and `npm install -D @types/three` | npm |
| 7 | Hook CSS into Tailwind | `globals.css`: `@import "tailwindcss";` + `@import "../styles/site.css" layer(components);` + `@theme { … }` | Tailwind v4 |
| 8 | Write data files | `src/lib/site.ts` (business details), `content.ts` (copy + image URLs), `validation.ts`, `motion.ts` | TypeScript |
| 9 | Port markup → components | Server Components for static sections; `"use client"` components for interactive parts | Next.js / React |
| 10 | Port JS behaviour | each `addEventListener`/`querySelector` block → a `useEffect` in the component that owns it | React |
| 11 | Contact form backend | `src/app/api/enquiry/route.ts` (`export async function POST`) | Next.js Route Handler |
| 12 | 3D hero (later removed, step 23) | `src/components/three/HeroScene.tsx` + `next/dynamic(…, { ssr:false })` loader | three.js + Next |
| 13 | SEO files | `app/robots.ts`, `app/sitemap.ts`, `metadata` + `viewport` exports in `layout.tsx` | Next.js Metadata API |
| 14 | Type-check | `npx tsc --noEmit` | TypeScript |
| 15 | Lint | `npm run lint` (fixed: `react-hooks/set-state-in-effect`) | ESLint 9 |
| 16 | Build | `npm run build` → `/` static (○), `/api/enquiry` dynamic (ƒ) | Next.js |
| 17 | Run production locally | `npx next start -p 3123` | Next.js |
| 18 | Test API | `curl -X POST http://localhost:3123/api/enquiry -H "Content-Type: application/json" -d '{…}'` → `422` bad / `200 {"ok":true,"demo":true}` good | curl (Bash) |
| 19 | Visual check | headless Chrome screenshots (`chrome --headless=new --screenshot=out.png --window-size=1440,900 URL`) | Chrome CLI |
| 20 | Synced a later edit of `index (7).html` | diffed old vs new HTML; pulled in new headline, photos and CSS | `diff` |
| 21 | Synced again: font Inter → **Chillax**, footer wordmark sized in container units (`container-type:inline-size` + `font-size:13.4cqi`) | re-extracted `site.css`; downloaded Chillax from Fontshare (`curl -L -o chillax.zip https://api.fontshare.com/v2/fonts/download/chillax`), copied `Chillax-Variable.woff2` + licence to `src/fonts/` | curl / unzip / next/font/local |
| 22 | Page-wide parallax | `[data-speed="0.08"]` (scroll) and `[data-depth="12"]` (pointer) attributes, driven by `Effects.tsx`, styled in `globals.css` via the CSS `translate` property | React + CSS |
| 23 | Removed the 3D blob; added a **three.js cursor trail** | deleted `HeroScene.tsx` / `HeroSceneLoader.tsx`; new `src/components/three/CursorTrail.tsx`, loaded from `Cursor.tsx` with `dynamic(…, { ssr:false })` only for mouse users | three.js + Next |
| 24 | Tested the trail with a real mouse path | Node script drives headless Chrome over the DevTools Protocol (`--remote-debugging-port`, `Input.dispatchMouseEvent`, `Page.captureScreenshot`) | Node 24 `WebSocket` + Chrome CDP |
| 25 | **Touch effect for phones**: tap → ripple ring + burst of brand-coloured dots | `src/components/effects/TouchBurst.tsx`, mounted in `layout.tsx`; `pointerdown` filtered by `e.pointerType === "touch"`; animated with `element.animate()` (Web Animations API) | Browser API + React |
| 26 | Tested on an emulated phone | CDP `Emulation.setDeviceMetricsOverride({ mobile:true })`, `Emulation.setTouchEmulationEnabled`, `Emulation.setEmulatedMedia({ features:[{ name:"pointer", value:"coarse" }] })`, `Input.dispatchTouchEvent` | Chrome CDP |

---

## 2. Project map

```
amunat-web/
├─ src/
│  ├─ app/                         ← App Router: folders = URLs
│  │  ├─ layout.tsx                ← <html>/<body>, fonts, metadata, global widgets
│  │  ├─ page.tsx                  ← "/" home page (Server Component)
│  │  ├─ not-found.tsx             ← 404 page (pure Tailwind)
│  │  ├─ globals.css               ← Tailwind + design CSS + @theme tokens
│  │  ├─ icon.png / apple-icon.png ← favicons (file convention, auto <link>)
│  │  ├─ robots.ts / sitemap.ts    ← /robots.txt and /sitemap.xml
│  │  └─ api/enquiry/route.ts      ← POST /api/enquiry
│  ├─ components/
│  │  ├─ layout/   Header, Footer
│  │  ├─ sections/ Marquee, BrandStatement, BrowserMock, Services, Process, Work
│  │  ├─ contact/  ContactProvider (context), ContactButton, ContactDialog
│  │  ├─ effects/  Preloader, Cursor, Effects (reveals/counters/magnetic), BackToTop
│  │  ├─ three/    CursorTrail (WebGL ribbon that follows the mouse)
│  │  └─ Split.tsx, Dialog.tsx, Icons.tsx, Logo.tsx
│  ├─ lib/  site.ts · content.ts · validation.ts · motion.ts
│  └─ styles/site.css              ← original design CSS (verbatim)
├─ public/logo.png                 ← served at /logo.png
├─ docs/NOTEBOOK.md · docs/DEPLOYMENT.md
├─ .env.example                    ← env vars for the contact form
└─ next.config.ts · eslint.config.mjs · tsconfig.json · package.json
```

**Rule of thumb:** `src/app/**` = routes and route files; `src/components/**` = UI pieces; `src/lib/**` = plain TS (data + helpers).

---

## 3. Next.js syntax used (App Router)

| Feature | Syntax | Where | Notes |
|---|---|---|---|
| Page | `export default function Home() { return <main/> }` in `app/page.tsx` | page.tsx | Folder path = URL. `app/about/page.tsx` → `/about` |
| Root layout | `export default function RootLayout({ children }: LayoutProps<"/">)` | layout.tsx | `LayoutProps<"/">` is a **global type generated by Next 16** (no import) |
| Server Component | any component **without** `"use client"` | page.tsx, Footer, Split, Icons | Runs at build/request time on the server; ships no JS |
| Client Component | `"use client";` as the **first line** of the file | Header, Work, … | Needed for `useState`, `useEffect`, `onClick`, `window` |
| Server → Client props | `<WorkGrid head={<SplitHeading …/>} />` | page.tsx | Server-rendered JSX can be passed into a client component as a prop/children |
| Metadata | `export const metadata: Metadata = { title, description, openGraph, … }` | layout.tsx | `import type { Metadata } from "next"` |
| Title template | `title: { default: "…", template: "%s — Amunat Webs" }` | layout.tsx | Child pages set `title: "About"` → "About — Amunat Webs" |
| metadataBase | `metadataBase: new URL("https://amunat.com")` | layout.tsx | Makes relative OG/canonical URLs absolute |
| Viewport | `export const viewport: Viewport = { width, initialScale, viewportFit, themeColor }` | layout.tsx | Separate from `metadata` since Next 14 |
| Fonts (local file) | `const chillax = localFont({ src:"../fonts/Chillax-Variable.woff2", weight:"200 700", variable:"--font-chillax", display:"swap" })` → `<html className={chillax.variable}>` | layout.tsx | `import localFont from "next/font/local"` — for fonts not on Google Fonts (Chillax is from Fontshare). `weight:"200 700"` = range of a variable font |
| Fonts (Google) | `const inter = Inter({ subsets:["latin"], weight:["400","700"], variable:"--font-inter" })` | (used first, replaced by Chillax) | `import { Inter } from "next/font/google"`; downloaded at build, self-hosted |
| Image | `<Image src={logo} alt="" width={54} height={54} loading="eager" />` | Logo.tsx | `import Image from "next/image"`; static import `import logo from "../../public/logo.png"`. **`priority` is deprecated in v16** → use `loading="eager"` / `fetchPriority="high"` / `preload` |
| Link | `<Link href="/">…</Link>` | not-found.tsx | `import Link from "next/link"` — client-side navigation |
| Lazy load, no SSR | `const CursorTrail = dynamic(() => import("../three/CursorTrail"), { ssr: false })` + `{trail && <CursorTrail />}` | Cursor.tsx | `import dynamic from "next/dynamic"`. **`ssr:false` only allowed inside a Client Component** |
| Route Handler | `export async function POST(request: Request) { return Response.json({ ok:true }, { status:200 }) }` | api/enquiry/route.ts | Also `GET, PUT, PATCH, DELETE, HEAD, OPTIONS`. Can't sit next to a `page.tsx` in the same folder |
| Read JSON body | `const body = await request.json()` | route.ts | Web standard `Request` |
| Env vars (server) | `process.env.RESEND_API_KEY` | route.ts | Only server code sees these. To expose to browser, prefix `NEXT_PUBLIC_` |
| robots.txt | `export default function robots(): MetadataRoute.Robots { return { rules, sitemap } }` | app/robots.ts | `import type { MetadataRoute } from "next"` |
| sitemap.xml | `export default function sitemap(): MetadataRoute.Sitemap { return [{ url, changeFrequency, priority }] }` | app/sitemap.ts | |
| Favicons | drop `icon.png` / `apple-icon.png` in `app/` | app/ | File convention — Next adds `<link rel="icon">` |
| 404 page | `app/not-found.tsx` default export | | |
| Public files | anything in `public/` → `/<filename>` | public/logo.png → `/logo.png` | |
| Path alias | `import { site } from "@/lib/site"` | everywhere | `@/*` → `src/*` (tsconfig `paths`) |
| Config | `next.config.ts` → `cacheComponents: true`, `partialPrefetching: true`, `turbopack.rules` | | Generated by create-next-app 16.4 |

**Build symbols** (`npm run build` output): `○` static (prerendered HTML) · `ƒ` dynamic (runs per request, a Vercel Function).

---

## 4. React syntax used

| Hook / API | Syntax | Used for |
|---|---|---|
| `useState` | `const [open, setOpen] = useState(0)` | selected service, filter, menu open, form status |
| Updater fn | `setSession((s) => s + 1)` | when the next value depends on the previous |
| `useEffect` | `useEffect(() => { …subscribe…; return () => { …cleanup… } }, [deps])` | scroll / resize listeners, IntersectionObserver, rAF loops, WebGL |
| Empty deps | `useEffect(fn, [])` | run once after first render (on the client only) |
| `useRef` (DOM) | `const ref = useRef<HTMLDivElement>(null)` → `<div ref={ref}>` → `ref.current` | measuring, `showModal()`, writing styles each frame without re-rendering |
| `useCallback` | `const openContact = useCallback(() => {…}, [])` | stable function passed through context |
| Context | `const Ctx = createContext(default)` · `<Ctx.Provider value={…}>` · `useContext(Ctx)` | any button opens the contact dialog |
| `key` to remount | `<ContactDialog key={session} />`, `<span key={`n${open}`} className="swap">` | reset a form; replay a CSS animation |
| Fragment | `<>…</>` or `<Fragment key={i}>…</Fragment>` | group without an extra DOM element (keyed version inside `.map`) |
| Lists | `items.map((x, i) => <li key={x.id}>…</li>)` | every repeated block |
| Conditional | `{cond && <X/>}` · `{a ? <X/> : <Y/>}` | dialogs, form states |
| CSS variable inline | `style={{ "--d": "200ms" } as React.CSSProperties}` | stagger delays read by the CSS |
| Native animation | `el.animate([{ transform:"scale(.4)", opacity:.9 }, { transform:"scale(5)", opacity:0 }], { duration:650, easing:"…" }).finished.then(() => el.remove())` | TouchBurst: fire-and-forget animations with no render loop |
| Mouse vs touch | `e.pointerType === "touch" | "pen" | "mouse"` on a `PointerEvent`; `matchMedia("(pointer: fine)")` / `"(pointer: coarse)"` for the device | trail for mouse, burst for touch |
| Events | `onClick`, `onKeyDown`, `onPointerMove`, `onPointerEnter/Leave`, `onBlur`, `onSubmit`, `onClose` (dialog) | |
| Booleans → attributes | `aria-pressed={active === i}`, `hidden={!show}`, `inert={!menuOpen}` | |
| `class` → `className`, `for` → `htmlFor`, `<i></i>` → `<i />` | | HTML → JSX rules |
| Escaping | `We&apos;ll` | `react/no-unescaped-entities` lint rule |

**Lint rule learned:** `react-hooks/set-state-in-effect` — don't call `setX()` directly in the effect body; call it inside a callback (rAF, timer, event, observer).

---

## 5. Tailwind CSS v4 syntax used

Tailwind v4 is **CSS-first**: no `tailwind.config.js`. Everything is in `globals.css`.

```css
@import "tailwindcss";                                  /* loads preflight + utilities  */
@import "../styles/site.css" layer(components);         /* put legacy CSS in a layer    */

@theme {                                                /* design tokens → utilities    */
  --color-terra: #e07a47;      /* → bg-terra, text-terra, border-terra, ring-terra … */
  --font-sans: var(--font-chillax), "Chillax", sans-serif; /* → font-sans             */
  --ease-brand: cubic-bezier(.22,1,.36,1);               /* → ease-brand               */
}
```

**Layer order:** `theme → base → components → utilities`. Because the old design CSS lives in `components`, any utility class (`mt-8`, `hidden`…) overrides it. Unlayered CSS would beat all layers — that's why `layer(components)` matters.

| Utility used | Meaning |
|---|---|
| `absolute inset-0 z-0` | full-cover positioned layer |
| `pointer-events-none` | clicks pass through (3D canvas) |
| `opacity-0 transition-opacity duration-[1.6s] ease-brand` | fade; `[…]` = arbitrary value; `ease-brand` from `@theme` |
| `[&.is-ready]:opacity-100` | **arbitrary variant**: when this element also has class `is-ready` |
| `[&>canvas]:block [&>canvas]:w-full` | style direct `<canvas>` child |
| `motion-reduce:hidden` | `@media (prefers-reduced-motion: reduce)` |
| `md:text-7xl` | ≥ 768 px breakpoint (`sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536`) |
| `hover:bg-terra hover:text-ink` | hover state |
| `text-ink/70` | colour at 70 % opacity |
| `tracking-[0.14em]` | arbitrary letter-spacing |
| `min-h-svh` | `min-height: 100svh` (small viewport height — mobile-safe) |
| `grid place-items-center` | centre content |
| `hidden` | `display:none` (honeypot field) |

Build integration in this template: `next.config.ts → turbopack.rules["*.css"].loaders = ["@tailwindcss/turbopack"]` (the classic alternative is `postcss.config.mjs` with `@tailwindcss/postcss`).

---

## 6. three.js syntax used

File: `src/components/three/CursorTrail.tsx`: a ribbon that follows the mouse. The first version used three.js for a 3D blob in the hero. It was removed in step 23, and its techniques are listed at the end of this section for reference.

```ts
import * as THREE from "three";

// 1. renderer → canvas (transparent, full screen, click-through via CSS)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));   // cap for performance
renderer.setClearColor(0x000000, 0);
el.appendChild(renderer.domElement);

// 2. 2D camera in screen pixels: left 0, right width, top 0, bottom height (same axes as clientX/Y)
const camera = new THREE.OrthographicCamera(0, innerWidth, 0, innerHeight, -1, 1);

// 3. geometry you rewrite every frame
const positions = new Float32Array(POINTS * 2 * 3);              // 2 vertices (left/right edge) per point
const posAttr = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
geo.setAttribute("position", posAttr);
geo.setAttribute("aT", new THREE.BufferAttribute(ts, 1));        // custom attribute: 0 head → 1 tail
geo.setIndex([a, b, c,  b, d, c /* … */]);                        // two triangles per segment
// each frame: write positions[...], then
posAttr.needsUpdate = true;

// 4. shader material for colour gradient + fade
new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, side: THREE.DoubleSide });
mesh.frustumCulled = false;                                       // vertices move; skip culling

// 5. loop only while something moves
renderer.setAnimationLoop(frame);   // start
renderer.setAnimationLoop(null);    // stop (sleeps when the cursor rests)

// 6. cleanup
geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove();
```

| Concept | Syntax / idea |
|---|---|
| Follow-the-leader chain | `p.x += (prev.x - p.x) * 0.48` for every point; the head eases toward the mouse |
| Ribbon from points | normal of the chain = `(-dy, dx)` normalised; offset each point ± `halfWidth` along it |
| Taper | `halfWidth = HEAD_WIDTH / 2 * (1 - t) ** 1.3` |
| Uniforms (JS → shader) | `{ uHead: { value: new THREE.Color("#e07a47") }, uOpacity: { value: 0 } }` |
| Attribute → varying | GLSL `attribute float aT; varying float vT; vT = aT;` |
| Fade | fragment `alpha = (1.0 - vT) * (1.0 - vT) * uOpacity` |
| GLSL in a TS string | template literal prefixed with `/* glsl */` (enables editor highlighting) |
| Only for mouse users | `matchMedia("(pointer: fine)")` is checked before the chunk is even loaded |
| Next.js integration | WebGL needs `window` → `dynamic(() => import("../three/CursorTrail"), { ssr: false })` inside a `"use client"` file |

**From the removed 3D blob (reference):**
- `PerspectiveCamera(35, aspect, 0.1, 100)`
- `IcosahedronGeometry(1, 40)`
- simplex-noise vertex displacement `position + normal * snoise(...) * uAmp`
- fresnel rim `pow(1.0 - dot(N, V), 2.5)`
- `MeshStandardMaterial` + `AmbientLight` / `DirectionalLight`
- visible size at z=0 `halfH = z * tan(fov/2)`
- pausing off-screen with `IntersectionObserver`

---

## 7. TypeScript patterns used

| Pattern | Example |
|---|---|
| `as const` (readonly literal types) | `export const site = { … } as const` |
| Indexed access type | `type SocialName = (typeof site.social)[number]["name"]` |
| Union type | `type Tone = "accent" \| "accent2" \| "solid"` |
| Discriminated union | `type Status = { kind:"idle" } \| { kind:"sent"; demo:boolean } \| …` |
| `Record<K, V>` | `Record<RequiredField, (v: string) => true \| string>` |
| `Partial<T>` | `Partial<Record<RequiredField, string>>` (some errors) |
| Type-only import | `import type { Metadata } from "next"` |
| Generic DOM query | `document.querySelectorAll<HTMLElement>(".sw")` |
| Non-null assertion | `root.current!` (only where the element is guaranteed to exist) |
| Double cast | `e.target as unknown as HTMLInputElement` (when TS says types don't overlap) |

---

## 8. Shell syntax: Bash vs PowerShell vs CMD

This machine is Windows 11. VS Code's default terminal is usually **PowerShell**; Git Bash is also installed.

| Task | Bash / Git Bash / macOS / Linux | PowerShell (Windows) | CMD |
|---|---|---|---|
| Go to project | `cd "…/Website/amunat-web"` | `cd "…\Website\amunat-web"` | `cd /d "…\Website\amunat-web"` |
| Install deps | `npm install` | same | same |
| Dev server | `npm run dev` → http://localhost:3000 | same | same |
| Production build | `npm run build && npm start` | `npm run build; if ($?) { npm start }` (5.1 has no `&&`) | `npm run build && npm start` |
| Set env var for one command | `PORT=4000 npm start` | `$env:PORT=4000; npm start` | `set PORT=4000 && npm start` |
| List files | `ls -la` | `Get-ChildItem` / `ls` | `dir` |
| Delete folder | `rm -rf .next` | `Remove-Item -Recurse -Force .next` | `rmdir /s /q .next` |
| Copy env template | `cp .env.example .env.local` | `Copy-Item .env.example .env.local` | `copy .env.example .env.local` |
| Who's on port 3000 | `lsof -i :3000` (mac/linux) | `Get-NetTCPConnection -LocalPort 3000` | `netstat -ano \| findstr :3000` |
| Kill it | `kill -9 <pid>` | `Stop-Process -Id <pid> -Force` | `taskkill /PID <pid> /F` |
| POST JSON | `curl -X POST URL -H "Content-Type: application/json" -d '{"a":1}'` | `Invoke-RestMethod URL -Method Post -ContentType "application/json" -Body '{"a":1}'` | `curl -X POST URL -H "Content-Type: application/json" -d "{\"a\":1}"` |
| DNS lookup | `dig amunat.com +short` | `Resolve-DnsName amunat.com` | `nslookup amunat.com` |

---

## 9. Platform cheat-sheet

### npm scripts (`package.json`)
| Command | Does |
|---|---|
| `npm run dev` | dev server with hot reload (Turbopack) |
| `npm run build` | production build into `.next/` |
| `npm start` | serve the production build |
| `npm run lint` | ESLint (`eslint.config.mjs`, flat config) |
| `npx tsc --noEmit` | type-check only |
| `npm install <pkg>` / `npm install -D <pkg>` | add dependency / dev dependency |

### Git
```bash
git init                      # (only if this folder becomes its own repo)
git add . && git commit -m "Amunat website"
git branch -M main
git remote add origin https://github.com/<you>/amunat-web.git
git push -u origin main
```

### Vercel CLI (optional — the dashboard works too)
```bash
npm i -g vercel
vercel login
vercel              # preview deployment
vercel --prod       # production deployment
vercel env add RESEND_API_KEY production
vercel domains add amunat.com
```

### DNS records (at Hostinger)
| Type | Name/Host | Points to | Purpose |
|---|---|---|---|
| `A` | `@` | Vercel IP shown in the dashboard (classic: `76.76.21.21`) | apex `amunat.com` |
| `CNAME` | `www` | value shown in the dashboard (classic: `cname.vercel-dns.com`) | `www.amunat.com` |
| `MX` / `TXT` | — | leave Hostinger's email records alone | keeps `@amunat.com` email working |

Full walkthrough: [`DEPLOYMENT.md`](./DEPLOYMENT.md).

---

## 10. Vanilla JS → React translation table

How each piece of the original `<script>` was converted.

| Original (index.html) | Now | Technique |
|---|---|---|
| `$$('[data-split]').forEach(… innerHTML = …)` | `<SplitHeading>` renders the word masks on the server | build HTML in JSX instead of mutating `innerHTML` |
| `[data-letters]` wordmark | `<Letters text="AMUNAT WEBS">` | same |
| Brand statement words | `BrandStatement.tsx` (scroll → opacity per word) | `useEffect` + scroll listener + `useRef` |
| Preloader counter | `Preloader.tsx` | `useState` phase + `requestAnimationFrame` |
| IntersectionObserver reveals + counters | `Effects.tsx` | one global effect adds `.is-in` to server-rendered elements |
| Active nav link, solid nav | `Header.tsx` | `useState` + observer/scroll |
| Marquee rAF loop | `Marquee.tsx` | `useRef` for track, `ResizeObserver` instead of resize/load |
| Services accordion + panel | `Services.tsx` | `useState(open)`; `key` to replay `.swap` |
| Process stages + line | `Process.tsx` | `useState(active)` driven by scroll |
| Work filter / tilt / project dialog | `Work.tsx` | `useState(filter)`, `useState(project)`, CSS vars on pointer move |
| `dialog.showModal()` + body lock | `Dialog.tsx` | `useEffect([open])` + `lockScroll()` counter |
| `document.addEventListener('click', … [data-open-contact])` | `ContactProvider` + `<ContactButton>` | React Context |
| Mobile menu | `Header.tsx` | `useState(menuOpen)`, `inert` when closed |
| Browser mock tabs + tilt | `BrowserMock.tsx` | `useState(screen)` |
| Magnetic buttons, hero parallax | `Effects.tsx` | event delegation on `document` |
| Custom cursor | `Cursor.tsx` | refs + rAF |
| Back-to-top ring | `BackToTop.tsx` | `useRef` + scroll |
| `CONFIG.formEndpoint` (client-side fetch to 3rd party) | `POST /api/enquiry` (server) | keys stay secret in env vars; server re-validates |
| `CONFIG.email` | `src/lib/site.ts` | single source of truth |

---

## 11. Gotchas hit during the build

1. **Next 16 isn't the Next.js from tutorials.** `AGENTS.md` points to `node_modules/next/dist/docs/`. Read that first.
2. **`<Image priority>` is deprecated in Next 16** → use `loading="eager"` (or `fetchPriority="high"` / `preload`).
3. **`dynamic(…, { ssr:false })` errors in a Server Component** → call it from a `"use client"` file (now `Cursor.tsx`). Render it conditionally (`{trail && …}`) so the chunk only downloads when needed.
4. **Legacy CSS vs Tailwind** → import it with `layer(components)` so utilities still win.
5. **`:nth-last-child` needs real siblings** → in `BrandStatement`, the `.sw` spans are rendered directly (not wrapped) so "for your business." stays highlighted.
6. **`react-hooks/set-state-in-effect` lint error** → move `setState` into a rAF/timer/event callback.
7. **TS: `FocusEvent<HTMLFormElement>.target`** is typed as the form → `as unknown as HTMLInputElement`.
8. **`.env*` in `.gitignore` also hides `.env.example`** → added `!.env.example`.
9. **Fonts not on Google Fonts** (Chillax/Fontshare) → don't `<link>` the CDN; download the woff2, check the licence allows self-hosting, use `next/font/local`.
10. **The source HTML changed mid-port** (new headline + photos) → re-extracted CSS and diffed markup. Keep `site.css` in sync if you edit the HTML prototype again, or edit the Next project directly from now on.
12. **Hydration mismatch ("attributes of the server rendered HTML didn't match")** → a layout-level `useEffect` changed classes/styles (`.is-in`, `--sy`) on page elements *before the page segment had hydrated*. In the App Router the page hydrates after the layout. Fix: render DOM-mutating effects **inside the page** (`<Effects />` is the last child of `page.tsx`), and have layout components send a signal (`requestHeroReveal()` → `onHeroReveal()` in `lib/motion.ts`) instead of touching page DOM themselves.
11. **Windows:** a stopped `npx next start` can leave `node.exe` holding the port → `Get-NetTCPConnection -LocalPort 3123` then `Stop-Process`.

---

## 12. How to… (common future edits)

| I want to… | Edit |
|---|---|
| Change email / phone / socials / address | `src/lib/site.ts` |
| Change services, stages, projects, stats, photos | `src/lib/content.ts` |
| Change the hero headline | `src/app/page.tsx` → `<SplitHeading as="h1" segments={…}>` (`"br"` = line break, `{ em: "…" }` = mustard highlight) |
| Change the font | put the `.woff2` in `src/fonts/`, update `localFont({ src })` in `layout.tsx` (or swap to a `next/font/google` import) — `--font` in `site.css` and `--font-sans` in `globals.css` already read the variable |
| Add parallax to an element | add `data-speed="0.08"` (scroll drift; negative = opposite) or `data-depth="12"` (pointer; allowed values listed in `globals.css`) |
| Change colours | `:root` in `src/styles/site.css` **and** `@theme` in `src/app/globals.css` |
| Tweak the cursor trail | `CursorTrail.tsx` constants: `POINTS` (length), `HEAD_WIDTH` (px), `HEAD_EASE` / `FOLLOW_EASE` (springiness), `uHead` / `uTail` (colours), `0.85` (max opacity) |
| Tweak the tap burst (phones) | `TouchBurst.tsx`: `COLORS`, `DOTS` (count), ring `scale(5)` and `duration`, dot `dist` (how far they fly) |
| Turn the tap burst off | remove `<TouchBurst />` from `layout.tsx` |
| Turn the trail off | remove `{trail && <CursorTrail />}` from `Cursor.tsx` |
| Add a page `/about` | create `src/app/about/page.tsx` + add to `sitemap.ts` |
| Change the contact email | `email` in `src/lib/site.ts` (currently **amunatwebs@gmail.com**). It is used for every mailto link on the site **and** as the default inbox for form enquiries |
| Make the contact form send real email | set `RESEND_API_KEY` in Vercel (Resend account registered with amunatwebs@gmail.com); see DEPLOYMENT.md §6 |
| Replace demo projects with real ones | `projects` + `projectPhotos` in `content.ts`; remove the "Demonstration…" notes in `page.tsx` and `Work.tsx` |
