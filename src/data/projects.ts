import type { Localized } from '@/i18n'

export type ProjectCta = 'Visit' | 'Case' | 'Watch' | 'Code'
export type Orientation = 'portrait' | 'landscape'
export type ProjectCategory = 'internship' | 'personal' | 'team'

export interface ProjectAction {
  label: ProjectCta
  href: string
}

export interface ProjectReplay {
  label: Localized
  href: string
}

export interface Project {
  slug: string
  title: string
  category: ProjectCategory
  /** clear provenance badge: e.g. internship at IconnexWorld (ICN) vs personal build */
  originLabel: Localized
  /** Arm's specific role on this project */
  myRole: string
  /** optional date range or venue (e.g. event dates) */
  period?: Localized
  /** short tech line under the title */
  role: string
  with?: string
  year: number
  link: string
  cta: ProjectCta
  /** optional multiple links (e.g. live site + GitHub repo) */
  links?: ProjectAction[]
  /** optional video/broadcast replay links (e.g. Facebook Live recordings) */
  replays?: ProjectReplay[]
  /** one or two sentences: what it is and who it's for */
  summary: Localized
  /** what I actually built: 2-4 short points */
  highlights: Localized[]
  /** short peek under the hood / backend architecture */
  backend?: Localized
  /** screenshots in /public, shown as thumbnails in the list (first one also goes on the phone) */
  images: string[]
  /** short captions shown on the bottom rim of each polaroid */
  imageCaptions?: Localized[]
  /** path ใน /public เช่น /videos/my-project.mp4 — ถ้าไม่ใส่ จะใช้รูปแรกใน images บนจอโทรศัพท์ */
  media?: string
  orientation: Orientation
  tags: string[]
}

// ลำดับใน array = ลำดับบนหน้าเว็บ: งานฝึกงาน IconnexWorld (บริษัท ICN) ขึ้นก่อน ตามด้วยงานส่วนตัวและงานทีมของอาร์ม
export const projects: Project[] = [
  {
    slug: 'spaceconnex',
    title: 'SpaceConnex',
    category: 'internship',
    originLabel: { th: 'ฝึกงาน · IconnexWorld (บริษัท ICN)', en: 'Internship · IconnexWorld (ICN)' },
    myRole: 'Full Stack Developer',
    role: 'Next.js · TypeScript · Drizzle ORM · PostgreSQL · Docker',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://spaceconnex.io/',
    cta: 'Visit',
    summary: {
      th: 'แพลตฟอร์มจับคู่ธุรกิจ B2B ที่พัฒนาช่วงฝึกงานที่ IconnexWorld (บริษัท ICN) เชื่อมแบรนด์ เจ้าของพื้นที่ โรงงาน ผู้ซื้อ และบริษัทต่างชาติ เข้ากับพื้นที่วางขายและคู่ค้าที่เหมาะ พร้อมระบบหลังบ้าน CRM และฝากขายครบวงจร',
      en: 'A B2B matching platform I worked on during my internship at IconnexWorld (ICN). It connects brands, space owners, factories, buyers and international companies with the right retail spaces and partners, backed by a full CRM and consignment system.',
    },
    highlights: [
      {
        th: 'ค้นหาโอกาสตามทำเลและประเภทพื้นที่ เช่น โรงแรม คาเฟ่ ร้านค้า ป๊อปอัพ พร้อมแยกข้อมูลลับไม่ให้หลุดสู่หน้าสาธารณะ',
        en: 'Search opportunities by location and type of space, such as hotels, cafes, shops and pop-ups, with confidential data kept off the public pages',
      },
      {
        th: 'ฟอร์ม GET MATCHED ที่ปรับคำถามตามบทบาท 5 แบบ เชื่อมตรงเข้าคิวคัดกรองและติดตามดีล 9 ขั้น',
        en: 'A GET MATCHED form that adapts its questions to 5 roles and feeds straight into the review queue and a 9-stage deal pipeline',
      },
      {
        th: 'ระบบทดลองตลาดและ Consignment POS พร้อมรายงานยอดวางขาย ขายได้ และบัญชีแบ่งจ่าย รองรับทั้งไทยและอังกฤษ',
        en: 'Market trials and a consignment POS with reports on stock placed, units sold and payout splits, in both Thai and English',
      },
    ],
    backend: {
      th: 'ออกแบบเป็น Modular Monolith บน Next.js 16 + Drizzle ORM ใช้ PostgreSQL 17 เป็นศูนย์กลาง กับ REST API ที่แชร์ Domain Service เดียวกับ Server Actions มีตรวจสิทธิ์ RBAC 3 ชั้น แปลงรูป WebP ผ่าน Sharp และซิงก์ cache tags ข้ามหลาย replica ได้โดยไม่ต้องพึ่ง Redis ขึ้นระบบจริงด้วย Docker + Nginx',
      en: 'Designed as a modular monolith on Next.js 16 + Drizzle ORM, centred on PostgreSQL 17. The REST API shares the same domain services as the Server Actions. It has 3-layer RBAC checks, WebP conversion through Sharp, and cache tags synced across replicas without Redis. Runs in production on Docker + Nginx.',
    },
    images: ['/projects/spaceconnex-home.webp', '/projects/spaceconnex-crm.webp'],
    imageCaptions: [{ th: 'หน้าแพลตฟอร์มหลัก', en: 'Main platform page' }, { th: 'ระบบหลังบ้าน CRM', en: 'CRM back office' }],
    orientation: 'landscape',
    tags: ['platform', 'b2b', 'nextjs', 'postgres'],
  },
  {
    slug: 'iconnex-live',
    title: 'Iconnex Live',
    category: 'internship',
    originLabel: { th: 'ฝึกงาน · IconnexWorld (บริษัท ICN)', en: 'Internship · IconnexWorld (ICN)' },
    myRole: 'Full Stack & Realtime Systems',
    role: 'Node.js · OBS WebSocket · LAN Control Panel',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://github.com/iconnexWorld/Iconnex-Live',
    cta: 'Code',
    summary: {
      th: 'ระบบกราฟิกไลฟ์สดสำหรับ OBS ที่พัฒนาขึ้นมาโดยเฉพาะเพื่อใช้ช่วยไลฟ์สดในงาน FD EXPO 2026 ของทีม IconnexWorld (บริษัท ICN) ให้ทีมงานคุมซีนและกราฟิกได้จากมือถือหรือ iPad ผ่าน Wi-Fi เดียวกัน',
      en: "A live graphics system for OBS, built specifically for the IconnexWorld (ICN) team's live streams at FD EXPO 2026. The crew controls scenes and graphics from a phone or iPad on the same Wi-Fi.",
    },
    highlights: [
      {
        th: 'ออกแบบและพัฒนาเตรียมไว้ล่วงหน้าสำหรับงาน FD EXPO 2026 โดยเฉพาะ ก่อนนำไปใช้คุมไลฟ์หน้างานจริงตลอดทั้ง 4 วัน',
        en: 'Designed and built ahead of FD EXPO 2026, then used to run the live stream on site for all 4 days',
      },
      {
        th: 'มีฉากไลฟ์ให้ครบ ทั้งหน้ารอเริ่ม นับถอยหลัง ผู้พูด นำเสนอสไลด์ พักเบรก ไปจนถึงจบงาน',
        en: 'Covers every live scene: starting soon, countdown, speaker, slide presentation, break and ending',
      },
      {
        th: 'Control Panel บนมือถือ เปลี่ยนชื่อผู้พูด หัวข้อ และโลโก้พาร์ตเนอร์ได้สด',
        en: 'A mobile control panel for changing speaker names, topics and partner logos live',
      },
      {
        th: 'เชื่อม OBS อัตโนมัติ ติดตั้ง Scene ให้ในคลิกเดียว และแพ็กเป็นไฟล์ .exe ไฟล์เดียวพร้อมใช้งานหน้างาน',
        en: 'Connects to OBS automatically, installs its scenes in one click, and ships as a single .exe ready for the venue',
      },
    ],
    backend: {
      th: 'เขียนเซิร์ฟเวอร์ Node.js 22 แบบ zero-framework เชื่อม OBS WebSocket API พร้อมระบบซิงก์สถานะผ่าน WebSocket เอง รองรับ rundown ซ้อมคิว และรีเพลย์ในวง LAN ผ่าน QR code มีชุดเทสต์อัตโนมัติและแพ็กเป็นไฟล์ .exe ด้วย esbuild',
      en: 'A zero-framework Node.js 22 server that talks to the OBS WebSocket API, with its own WebSocket state sync. Supports rundowns, cue rehearsal and replays over the LAN through a QR code. Has an automated test suite and is packaged as an .exe with esbuild.',
    },
    images: ['/projects/iconnex-live-starting.webp', '/projects/iconnex-live-presentation.webp'],
    imageCaptions: [{ th: 'ฉากกราฟิกไลฟ์สด', en: 'Live graphics scene' }, { th: 'ฉากนำเสนอสไลด์', en: 'Slide presentation scene' }],
    orientation: 'landscape',
    tags: ['live', 'obs', 'node'],
  },
  {
    slug: 'fd-expo-2026',
    title: 'FD EXPO 2026',
    category: 'internship',
    originLabel: { th: 'ฝึกงาน · IconnexWorld (บริษัท ICN)', en: 'Internship · IconnexWorld (ICN)' },
    myRole: 'Live Broadcast Operator',
    period: { th: '3-6 ธ.ค. 2569 · BITEC บางนา', en: '3-6 Dec 2026 · BITEC Bangna' },
    role: 'OBS Studio · Iconnex Live · Live Broadcast · Audio Mixer · Multi-Camera',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://www.facebook.com/share/v/1ABmG6c1ur/',
    cta: 'Watch',
    summary: {
      th: 'เข้าร่วมงาน Thailand Friendly Design Expo 2026 (FD EXPO 2026) ในฐานะทีม IconnexWorld (บริษัท ICN) ทำหน้าที่คุมระบบไลฟ์สดหน้างานจริงตลอด 4 วันเต็ม (3-6 ธันวาคม 2569) โดยนำโปรแกรม Iconnex Live ที่สร้างไว้ก่อนหน้ามาใช้คุมไลฟ์จริงตลอดงาน',
      en: 'Joined Thailand Friendly Design Expo 2026 (FD EXPO 2026) with the IconnexWorld (ICN) team and ran the live stream on site for all 4 days (3-6 December 2026), using Iconnex Live, the software I had built beforehand.',
    },
    highlights: [
      {
        th: 'ทำหน้าที่คุมไลฟ์หน้างานจริงตลอดวันที่ 3-6 ธันวาคม 2569 ที่งาน Thailand Friendly Design Expo 2026 (BITEC บางนา)',
        en: 'Ran the live stream on site on 3-6 December 2026 at Thailand Friendly Design Expo 2026 (BITEC Bangna)',
      },
      {
        th: 'นำโปรแกรม Iconnex Live ที่พัฒนาขึ้นมาเพื่อช่วยไลฟ์ในงานนี้โดยเฉพาะมาใช้งานจริง ทั้งเปลี่ยนซีน ชื่อแขกรับเชิญ และกราฟิกสด',
        en: 'Put Iconnex Live, built for this event, to real use: switching scenes, guest names and graphics live',
      },
      {
        th: 'ดูแลสัญญาณภาพ มอนิเตอร์ และมิกเซอร์เสียงสำหรับการไลฟ์สดบน Facebook หลายช่วงต่อเนื่องตลอดทั้ง 4 วัน',
        en: 'Looked after video signal, monitoring and the audio mixer for several Facebook Live sessions across the 4 days',
      },
    ],
    backend: {
      th: 'ระบบหน้างานเชื่อมต่อกล้องและอุปกรณ์เสียงเข้ามิกเซอร์ส่งต่อเข้า OBS Studio ทำงานคู่กับโปรแกรม Iconnex Live ที่พัฒนาเตรียมไว้ล่วงหน้า เพื่อสลับซีน อัปเดตข้อความ และคุมการถ่ายทอดสดหน้าบูธได้อย่างคล่องตัว',
      en: 'Cameras and audio gear ran through a mixer into OBS Studio, alongside the Iconnex Live software prepared beforehand, to switch scenes, update text and control the booth broadcast smoothly.',
    },
    replays: [
      { label: { th: 'ไลฟ์ช่วงที่ 1', en: 'Live part 1' }, href: 'https://www.facebook.com/share/v/1ABmG6c1ur/' },
      { label: { th: 'ไลฟ์ช่วงที่ 2', en: 'Live part 2' }, href: 'https://www.facebook.com/share/v/1J4rvV4KJ7/' },
      { label: { th: 'ไลฟ์ช่วงที่ 3', en: 'Live part 3' }, href: 'https://www.facebook.com/share/v/1BKdTb9MEv/' },
      { label: { th: 'ไลฟ์ช่วงที่ 4', en: 'Live part 4' }, href: 'https://www.facebook.com/share/v/19hknBRc3f/' },
      { label: { th: 'ไลฟ์ช่วงที่ 5', en: 'Live part 5' }, href: 'https://www.facebook.com/share/v/1ABCtTd7UK/' },
    ],
    images: [
      '/projects/fd-expo-control.webp',
      '/projects/fd-expo-live.webp',
      '/projects/fd-expo-monitoring.webp',
      '/projects/fd-expo-booth.webp',
    ],
    imageCaptions: [
      { th: 'คุมระบบไลฟ์หน้างานจริง', en: 'Running the live stream on site' },
      { th: 'เช็กเสียงและสัญญาณไลฟ์', en: 'Checking audio and live signal' },
      { th: 'หน้างานกับทีม IconnexWorld', en: 'On site with the IconnexWorld team' },
      { th: 'คุมไลฟ์สด 3-6 ธ.ค. 2569', en: 'On the live desk, 3-6 Dec 2026' },
    ],
    orientation: 'landscape',
    tags: ['live', 'expo', 'obs', 'broadcast'],
  },
  {
    slug: 'promptcut',
    title: 'PromptCut',
    category: 'internship',
    originLabel: { th: 'ฝึกงาน · IconnexWorld (บริษัท ICN)', en: 'Internship · IconnexWorld (ICN)' },
    myRole: 'Creator & AI/Video Pipeline',
    role: 'Python · FFmpeg · Whisper · AI Agent',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://github.com/ArmZOfficial/PromptCut',
    cta: 'Code',
    summary: {
      th: 'ชุดเครื่องมือที่อาร์มทำให้ IconnexWorld (บริษัท ICN) เพื่อให้ AI อย่าง Claude Code หรือ Codex ช่วยตัดคลิปดิบเป็นคลิป TikTok แนวตั้งภาษาไทยจบในพรอมป์เดียว ตั้งแต่ถอดเสียงจนได้ไฟล์พร้อมโพสต์',
      en: 'A toolkit I made for IconnexWorld (ICN) that lets AI agents like Claude Code or Codex turn raw footage into vertical Thai TikTok clips from a single prompt, from transcription to a file ready to post.',
    },
    highlights: [
      {
        th: 'ถอดเสียงภาษาไทยในเครื่องด้วย Whisper ไม่ต้องอัปโหลดคลิป',
        en: 'Transcribes Thai speech locally with Whisper, so clips are never uploaded',
      },
      {
        th: 'ตัดช่วงเงียบและเทคที่พูดผิดอัตโนมัติ โดยเสียงไม่ขาด',
        en: 'Cuts silences and flubbed takes automatically without clipping the speech',
      },
      {
        th: 'ใส่ซับ ตัวอักษรเด้ง B-roll และมิกซ์เสียงตามมาตรฐาน -14 LUFS',
        en: 'Adds subtitles, pop-in text and B-roll, and mixes audio to the -14 LUFS standard',
      },
      {
        th: 'เช็กไฟล์ก่อนส่งทุกครั้ง ทั้งขนาดภาพ ระดับเสียง และถอดเสียงตรวจซ้ำ',
        en: 'Checks every file before delivery: frame size, loudness, and a second transcription pass',
      },
    ],
    backend: {
      th: 'ออกแบบเป็นไปป์ไลน์ CLI ภาษา Python เชื่อม Whisper ในเครื่องเข้ากับชุด FFmpeg filtergraph เพื่อตัดช่วงเงียบ ซ้อนซับเคลื่อนไหว คุมความดัง -14 LUFS และรันสคริปต์ตรวจคุณภาพไฟล์อัตโนมัติให้ AI Agent เรียกใช้งานได้ครบจบ',
      en: 'A Python CLI pipeline that connects local Whisper to a set of FFmpeg filtergraphs to cut silences, overlay animated subtitles and hold loudness at -14 LUFS, then runs automated quality checks. An AI agent can drive the whole thing end to end.',
    },
    images: ['/projects/promptcut-use.webp', '/projects/promptcut-install.webp'],
    imageCaptions: [{ th: 'สั่งตัดคลิปด้วยพรอมป์', en: 'Editing a clip from a prompt' }, { th: 'หน้าติดตั้งและเครื่องมือ', en: 'Install page and tools' }],
    orientation: 'portrait',
    tags: ['ai', 'video', 'python'],
  },
  {
    slug: 'hearaside',
    title: 'HEARASIDE',
    category: 'personal',
    originLabel: { th: 'งานส่วนตัวของอาร์ม', en: "Arm's personal project" },
    myRole: 'Creator & Audio/Full Stack Dev',
    role: 'C++ · Rust · VST3 · OBS Plugin · Supabase',
    year: 2026,
    link: 'https://hearaside.netlify.app/',
    cta: 'Visit',
    links: [
      { label: 'Visit', href: 'https://hearaside.netlify.app/' },
      { label: 'Code', href: 'https://github.com/ArmZOfficial/hearaside' },
    ],
    summary: {
      th: 'ชุดปลั๊กอิน VST3 และปลั๊กอิน OBS แบบโอเพนซอร์สสำหรับสตรีมเมอร์สายดนตรี แยกเสียงที่ได้ยินในหูฟังออกจากเสียงฝั่งคนดูได้อิสระ โดยไม่ต้องพึ่ง virtual cable',
      en: 'An open-source suite of VST3 and OBS plugins for music streamers. It separates what you hear in your headphones from what your viewers hear, with no virtual cable needed.',
    },
    highlights: [
      {
        th: 'ตั้งแยกได้ทีละแทร็กว่าให้ตัวเองได้ยินหรือให้คนดูได้ยิน พร้อมมิกเซอร์กลางคุมทุกแทร็กและลิมิเตอร์กันเสียงแตก',
        en: 'Choose per track whether you or your viewers hear it, with a central mixer for every track and a limiter to prevent clipping',
      },
      {
        th: 'ดึงเสียงจากโปรแกรมอื่นในเครื่องอย่าง YouTube หรือ Spotify เข้าแทร็กใน DAW และอัดลง WAV ได้ตรง ๆ',
        en: 'Pull audio from other apps such as YouTube or Spotify into a DAW track and record it straight to WAV',
      },
      {
        th: 'ชวนเพื่อนมาร้องเพลงด้วยกันหรือเปิดลิงก์ฟังสดผ่านเบราว์เซอร์ได้ทันทีจากในตัวปลั๊กอิน',
        en: 'Invite friends to sing together, or open a live listening link in the browser, right from the plugin',
      },
      {
        th: 'รวมปลั๊กอิน DAW ปลั๊กอิน OBS และเว็บระบบบัญชีผู้ใช้ไว้ในตัวติดตั้งไฟล์เดียว',
        en: 'One installer covers the DAW plugin, the OBS plugin and the account website',
      },
    ],
    backend: {
      th: 'ส่งเสียงระหว่าง DAW กับ OBS ผ่าน shared memory เพื่อลดความหน่วงพร้อมชดเชย clock drift และเปิดลิงก์ฟังสดข้ามเครื่องผ่าน cloudflared ส่วนฝั่งเว็บใช้ React + Express API บน serverless เชื่อม Supabase และ Upstash Redis สำหรับระบบบัญชีและการแชร์ห้อง',
      en: 'Audio travels between the DAW and OBS over shared memory to cut latency, with clock drift compensation, and live listening links open across machines through cloudflared. The web side is React + a serverless Express API with Supabase and Upstash Redis for accounts and room sharing.',
    },
    images: ['/projects/hearaside-hub.webp', '/projects/hearaside-share.webp'],
    imageCaptions: [{ th: 'หน้าจอปลั๊กอิน Hub', en: 'Hub plugin window' }, { th: 'ระบบแชร์และร้องเพลงสด', en: 'Live sharing and singing' }],
    orientation: 'landscape',
    tags: ['audio', 'rust', 'cpp', 'vst3', 'obs'],
  },
  {
    slug: 'bru-leave',
    title: 'BRU Leave Management',
    category: 'team',
    originLabel: { th: 'โครงงานจบการศึกษา · ทำกับเพื่อน', en: 'Final-year project · Team work' },
    myRole: 'Full Stack Developer',
    role: 'React · Node.js · Express · MySQL · Docker',
    year: 2026,
    link: 'https://bru-leave-sandbox.vercel.app/',
    cta: 'Visit',
    summary: {
      th: 'ระบบลางานออนไลน์ที่อาร์มทำกับเพื่อน เปลี่ยนการลาด้วยกระดาษของบุคลากรให้ทำครบได้ในเว็บเดียว ตั้งแต่ยื่นใบลา รออนุมัติ ไปจนถึงออกรายงาน โดยใช้มหาวิทยาลัยราชภัฏบุรีรัมย์เป็นกรณีศึกษา',
      en: 'My final-year project, built with a friend. It takes staff leave off paper and into one web app, from request to approval to reports, with Buriram Rajabhat University as the case study.',
    },
    highlights: [
      {
        th: 'เลือกลาได้ 8 ประเภท ทั้งเต็มวันและครึ่งวัน แนบเอกสาร เช็กวันลาคงเหลือ แล้วโหลดใบลาเป็น PDF ตามแบบฟอร์มราชการ',
        en: 'Staff pick from 8 types of leave, full or half day, attach documents, check their remaining days, and download the official form as a PDF',
      },
      {
        th: 'ใบลาส่งต่อให้อนุมัติทีละขั้น จากหัวหน้างาน คณบดี ถึงรองอธิการบดี พร้อมปฏิทินที่ดูได้ว่าใครในทีมลาวันไหน',
        en: 'Each request moves up step by step, from department head to dean to vice president, and a calendar shows who on the team is away',
      },
      {
        th: 'ฝ่ายบุคคลดูแลใบลา รายชื่อบุคลากร และวันหยุดได้ในที่เดียว แล้วส่งออกรายงานเป็น Excel หรือ PDF',
        en: 'HR handles leave, staff records and holidays in one place, and exports reports to Excel or PDF',
      },
      {
        th: 'อาร์มปรับหน้าอนุมัติ ปฏิทิน และเมนูบนมือถือให้ใช้ง่ายขึ้น ทำระบบกันวันลาซ้อน และให้ใบลา PDF เติมข้อมูลการลาครั้งก่อนอัตโนมัติ',
        en: 'I made the approval, calendar and mobile menu screens easier to use, blocked overlapping leave dates, and had the PDF fill in the previous leave by itself',
      },
    ],
    backend: {
      th: 'หน้าเว็บเขียนด้วย React กับ TanStack Query ต่อกับ REST API ที่ใช้ Express, Sequelize และ MySQL แบ่งสิทธิ์ผู้ใช้เป็น 5 บทบาท แจ้งเตือนสดผ่าน SSE ส่งอีเมลผ่านคิวเบื้องหลัง ตั้งยอดวันลาใหม่ให้เองทุกปีงบประมาณ และทดสอบด้วย Jest กับ Playwright',
      en: 'A React front end with TanStack Query talks to a REST API built with Express and Sequelize on MySQL. It has 5 user roles, real-time notifications over SSE, email sent through a background queue, leave balances renewed every fiscal year, and Jest and Playwright tests.',
    },
    images: [
      '/projects/bru-leave-history.webp',
      '/projects/bru-leave-calendar.webp',
      '/projects/bru-leave-request.webp',
      '/projects/bru-leave-admin.webp',
    ],
    imageCaptions: [
      { th: 'ประวัติและสถานะใบลา', en: 'Leave history and status' },
      { th: 'ปฏิทินวันลาของทีม', en: 'Team leave calendar' },
      { th: 'ฟอร์มยื่นลา', en: 'Leave request form' },
      { th: 'หน้าจัดการของฝ่ายบุคคล', en: 'HR leave management' },
    ],
    orientation: 'landscape',
    tags: ['react', 'express', 'mysql', 'web'],
  },
  {
    slug: 'utwo-studio',
    title: 'UTWO Studio',
    category: 'team',
    originLabel: { th: 'งานทีม · Mixer @ UTWO', en: 'Team work · Mixer @ UTWO' },
    myRole: 'Mixer & Full Stack Web Developer',
    role: 'Next.js · TypeScript · Motion · Upstash Redis',
    with: 'UTWO',
    year: 2026,
    link: 'https://utwo.site/',
    cta: 'Visit',
    summary: {
      th: 'เว็บไซต์โชว์ผลงานและรับคอมมิชชันของ UTWO ทีมทำเพลงและโมชันกราฟิกที่อาร์มเป็น Mixer อยู่ และเป็นคนพัฒนาเว็บนี้ด้วย พร้อมระบบหลังบ้านให้ทีมอัปเดตงาน เรทราคา และรายชื่อสมาชิกเองได้แบบเห็นพรีวิวสด',
      en: 'The portfolio and commission site of UTWO, the music and motion graphics team I mix for. I also built the site, including a back office where the team updates work, rates and members with a live preview.',
    },
    highlights: [
      {
        th: 'แยกหมวดผลงานชัดเจนทั้ง Mix & Mastering, Music Arrangement, BGM และ Motion Graphics พร้อมดึงข้อมูลวิดีโอจาก YouTube',
        en: 'Work is clearly grouped into Mix & Mastering, Music Arrangement, BGM and Motion Graphics, with video details pulled from YouTube',
      },
      {
        th: 'มีหน้าหลังบ้านในตัวให้ทีมแก้ข้อความ เรทราคา และจัดลำดับผลงานได้เองโดยไม่ต้องแตะโค้ด',
        en: 'A built-in back office lets the team edit text, rates and the order of work without touching code',
      },
      {
        th: 'ออกแบบแอนิเมชันและทรานซิชันลื่น ๆ ด้วย Motion กับ Lenis ให้เข้ากับสไตล์สตูดิโอ',
        en: "Smooth animations and transitions with Motion and Lenis, designed to match the studio's style",
      },
    ],
    backend: {
      th: 'ใช้ Next.js App Router คู่กับ Route Handlers เก็บข้อมูลลง Upstash Redis และมีไฟล์สำรองอัตโนมัติตอน dev ล็อกสิทธิ์หลังบ้านด้วย signed cookie session ตรวจ conflict เวลาแก้ชนกันด้วย revision check และสั่ง revalidate หน้าเว็บทันทีที่กดเผยแพร่',
      en: 'Next.js App Router with Route Handlers, storing data in Upstash Redis with an automatic file fallback in dev. The back office is locked with signed cookie sessions, a revision check catches conflicting edits, and publishing revalidates the site right away.',
    },
    images: ['/projects/utwo-home.webp', '/projects/utwo-admin.webp'],
    imageCaptions: [{ th: 'หน้าเว็บสตูดิโอ', en: 'Studio website' }, { th: 'ระบบหลังบ้าน CMS', en: 'CMS back office' }],
    orientation: 'landscape',
    tags: ['nextjs', 'redis', 'cms', 'web'],
  },
  {
    slug: 'frameport',
    title: 'FramePort',
    category: 'personal',
    originLabel: { th: 'งานส่วนตัวของอาร์ม · Founder @ CANDYCORE', en: "Arm's personal project · Founder @ CANDYCORE" },
    myRole: 'Founder & Solo Developer',
    role: 'Tauri · Rust · Electron · FFmpeg · yt-dlp',
    with: 'CANDYCORE',
    year: 2026,
    link: 'https://candycoreproj.github.io/FramePort/',
    cta: 'Visit',
    links: [
      { label: 'Visit', href: 'https://candycoreproj.github.io/FramePort/' },
      { label: 'Code', href: 'https://github.com/CandyCoreProj/FramePort' },
    ],
    summary: {
      th: 'โปรแกรมโหลดวิดีโอและแปลงไฟล์ให้พร้อมตัดต่อสำหรับ Windows และ macOS วางหลายลิงก์พร้อมกัน เลือกความละเอียดและแปลงด้วย GPU ได้ในหน้าจอเดียว',
      en: 'A video downloader and converter for Windows and macOS that gets files ready to edit. Paste several links at once, pick the resolution and convert on the GPU, all on one screen.',
    },
    highlights: [
      {
        th: 'วางหลายลิงก์พร้อมกันหรือโหลดทั้งเพลย์ลิสต์ได้ คัดลิงก์ซ้ำและรันคิวต่อเนื่องแม้บางคลิปโหลดไม่ผ่าน',
        en: 'Paste several links or grab a whole playlist; it removes duplicates and keeps the queue going even if some clips fail',
      },
      {
        th: 'เลือกเซฟเป็น MP4 หรือแยกเฉพาะเสียง MP3, FLAC และ WAV พร้อมตัวเลือก H.264, H.265, ProRes หรือเก็บต้นฉบับ',
        en: 'Save as MP4 or extract audio to MP3, FLAC and WAV, with H.264, H.265, ProRes or keep-original options',
      },
      {
        th: 'ตรวจจับการ์ดจอแล้วเร่งความเร็วแปลงไฟล์ด้วย NVENC, Quick Sync, AMF หรือ VideoToolbox และสลับกลับมาใช้ CPU อัตโนมัติ',
        en: 'Detects your graphics card and speeds up conversion with NVENC, Quick Sync, AMF or VideoToolbox, falling back to the CPU automatically',
      },
      {
        th: 'รองรับทั้งภาษาไทยและอังกฤษ สลับธีมสว่างมืดได้ พร้อมสคริปต์ติดตั้งและอัปเดตด้วยคำสั่งเดียว',
        en: 'Thai and English, light and dark themes, plus one-command install and update scripts',
      },
    ],
    backend: {
      th: 'แกนหลักใช้ Tauri กับ Rust คุมคิวงานหลายไฟล์ส่งต่อ yt-dlp เข้า FFmpeg พร้อมระบบโหลดและอัปเดตเครื่องมือในแอป จัดการ PO Token และคุกกี้ YouTube เมื่อติดยืนยันตัวตน และเซ็นไฟล์ติดตั้ง Windows อัตโนมัติผ่าน GitHub Actions กับ SignPath',
      en: 'The core uses Tauri and Rust to queue multiple files from yt-dlp into FFmpeg, with in-app tool downloads and updates. It handles YouTube PO Tokens and cookies when verification is required, and Windows installers are signed automatically through GitHub Actions and SignPath.',
    },
    images: ['/projects/frameport-home.webp', '/projects/frameport-app.webp'],
    imageCaptions: [{ th: 'หน้าเว็บไซต์ดาวน์โหลด', en: 'Download website' }, { th: 'หน้าตาแอปเดสก์ท็อป', en: 'Desktop app' }],
    orientation: 'landscape',
    tags: ['desktop', 'rust', 'tauri', 'ffmpeg'],
  },
]

/** What goes on the phone screen: a video if given, else the first screenshot. */
export const projectScreen = (p: Project) => p.media ?? p.images[0]
