# Jithapon :) — portfolio

เว็บ portfolio แบบวาดมือมีชีวิต: Vue 3 + Vite + Three.js (shader เขียนเอง) + GSAP

## รัน

```powershell
npm install
npm run dev        # http://localhost:5173  (เติม ?debug เพื่อเปิดปุ่มลัด)
npm run build      # typecheck + build ลง dist/
npm run preview    # ดูผล build
```

ปุ่มลัด `?debug`: `1–5` ล็อกอารมณ์ตัวละคร (5 = โดนดึงหน้า x/), `0` กลับอัตโนมัติ, `t` สลับธีม, `s` ดาวน์โหลด sprite sheet ตัวละครเป็นแม่แบบวาดทับ

## ใส่ข้อมูลของคุณ

| ไฟล์ | ใส่อะไร |
| --- | --- |
| `src/data/profile.ts` | ชื่อ, ตำแหน่ง, bio และข้อมูลจริงสำหรับเมือง ลิงก์ อีเมลเมื่อพร้อมเผยแพร่ |
| `src/data/projects.ts` | ผลงาน: title, role, year, link, `media`, `orientation` |
| `index.html` | description และ metadata สำหรับแชร์ลิงก์ |
| `src/theme.ts` | สีธีมสว่าง / มืด |

## Assets (วางแล้วเว็บใช้แทน placeholder อัตโนมัติ)

| ไฟล์ | ขนาด / รูปแบบ |
| --- | --- |
| `public/sprites/mascot.webp` | 1024×1024, 4×4 ช่อง 256px — ดูลำดับช่องใน `src/webgl/sprites/mascotAtlas.ts` (2 ช่องท้าย = ปากบึ้ง + ตาหยี >_< ตอนโดนลากหน้า) |
| `public/sprites/props.webp` | 1024×768, 4×3 ช่อง — มือ, ปุ่มดึง, เชือก, ป้าย PULL?, แก้ว, ดินสอ, ดาว, ป้าย DRAG ME!, กำปั้นขวา, นิ้วที่ยืดได้, ป้าย WORK? (`propsAtlas.ts`) |
| `public/videos/*.mp4` | วิดีโอผลงาน 5–10 วิ วนได้ ไม่มีเสียง ≤ 3MB แล้วใส่ `media: '/videos/ชื่อ.mp4'` |
| `public/og.png` | ภาพ preview ตอนแชร์ลิงก์ 1200×630 เมื่อมีไฟล์และ URL จริงให้เพิ่ม `og:image` ใน `index.html` |

กติกาสีใน sprite: **ดำ = เส้นหมึก, ขาว = พื้นกระดาษ, น้ำเงิน #0000FF = สีเน้น** — สีจริงมาจากธีม

## Deploy

**Vercel** — push ขึ้น GitHub แล้ว Import project ใน vercel.com (ตั้งค่าใน `vercel.json` แล้ว) หรือ:

```powershell
npx vercel
```

**Netlify** — Build command `npm run build`, publish directory `dist` (`public/_redirects` มีให้แล้ว)

## โครงสร้าง

- `src/webgl/Experience.ts` — renderer, loop, รวมทุก object
- `src/webgl/objects/` — Background (พื้น + เปลี่ยนธีมแบบแผ่นกระเบื้อง), Mascot, PhoneMockup, PullCord, Draggables
- `src/webgl/themeSpill.ts` — การเปลี่ยนธีม ใช้ร่วมกันทุก shader
- `src/webgl/Interaction.ts` — คลิก/ลากของในฉาก WebGL
- `src/mood.ts` — อารมณ์ตัวละคร + `document.title`
- `src/components/` — UI ฝั่ง DOM (panel, loader, ปุ่มธีม, copy email)
