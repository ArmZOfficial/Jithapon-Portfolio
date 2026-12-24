export type ProjectCta = 'Visit' | 'Case' | 'Watch' | 'Code'
export type Orientation = 'portrait' | 'landscape'
export type ProjectCategory = 'internship' | 'personal' | 'team'

export interface ProjectAction {
  label: ProjectCta
  href: string
}

export interface ProjectReplay {
  label: string
  href: string
}

export interface Project {
  slug: string
  title: string
  category: ProjectCategory
  /** clear provenance badge: e.g. internship at IconnexWorld (ICN) vs personal build */
  originLabel: string
  /** Arm's specific role on this project */
  myRole: string
  /** optional date range or venue (e.g. event dates) */
  period?: string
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
  summary: string
  /** what I actually built: 2-4 short points */
  highlights: string[]
  /** short peek under the hood / backend architecture */
  backend?: string
  /** screenshots in /public, shown as thumbnails in the list (first one also goes on the phone) */
  images: string[]
  /** short captions shown on the bottom rim of each polaroid */
  imageCaptions?: string[]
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
    originLabel: 'ฝึกงาน · IconnexWorld (บริษัท ICN)',
    myRole: 'Full Stack Developer',
    role: 'Next.js · TypeScript · Drizzle ORM · PostgreSQL · Docker',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://spaceconnex.io/',
    cta: 'Visit',
    summary:
      'แพลตฟอร์มจับคู่ธุรกิจ B2B ที่พัฒนาช่วงฝึกงานที่ IconnexWorld (บริษัท ICN) เชื่อมแบรนด์ เจ้าของพื้นที่ โรงงาน ผู้ซื้อ และบริษัทต่างชาติ เข้ากับพื้นที่วางขายและคู่ค้าที่เหมาะ พร้อมระบบหลังบ้าน CRM และฝากขายครบวงจร',
    highlights: [
      'ค้นหาโอกาสตามทำเลและประเภทพื้นที่ เช่น โรงแรม คาเฟ่ ร้านค้า ป๊อปอัพ พร้อมแยกข้อมูลลับไม่ให้หลุดสู่หน้าสาธารณะ',
      'ฟอร์ม GET MATCHED ที่ปรับคำถามตามบทบาท 5 แบบ เชื่อมตรงเข้าคิวคัดกรองและติดตามดีล 9 ขั้น',
      'ระบบทดลองตลาดและ Consignment POS พร้อมรายงานยอดวางขาย ขายได้ และบัญชีแบ่งจ่าย รองรับทั้งไทยและอังกฤษ',
    ],
    backend:
      'ออกแบบเป็น Modular Monolith บน Next.js 16 + Drizzle ORM ใช้ PostgreSQL 17 เป็นศูนย์กลาง 62 ตาราง (38 migrations) กับ REST API 138 routes แชร์ Domain Service เดียวกับ Server Actions มีตรวจสิทธิ์ RBAC 3 ชั้น แปลงรูป WebP ผ่าน Sharp และซิงก์ cache tags ข้ามหลาย replica ได้โดยไม่ต้องพึ่ง Redis ขึ้นระบบจริงด้วย Docker + Nginx',
    images: ['/projects/spaceconnex-home.webp', '/projects/spaceconnex-crm.webp'],
    imageCaptions: ['หน้าแพลตฟอร์มหลัก', 'ระบบหลังบ้าน CRM'],
    orientation: 'landscape',
    tags: ['platform', 'b2b', 'nextjs', 'postgres'],
  },
  {
    slug: 'iconnex-live',
    title: 'Iconnex Live',
    category: 'internship',
    originLabel: 'ฝึกงาน · IconnexWorld (บริษัท ICN)',
    myRole: 'Full Stack & Realtime Systems',
    role: 'Node.js · OBS WebSocket · LAN Control Panel',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://github.com/iconnexWorld/Iconnex-Live',
    cta: 'Code',
    summary:
      'ระบบกราฟิกไลฟ์สดสำหรับ OBS ที่พัฒนาขึ้นมาโดยเฉพาะเพื่อใช้ช่วยไลฟ์สดในงาน FD EXPO 2026 ของทีม IconnexWorld (บริษัท ICN) ให้ทีมงานคุมซีนและกราฟิกได้จากมือถือหรือ iPad ผ่าน Wi-Fi เดียวกัน',
    highlights: [
      'ออกแบบและพัฒนาเตรียมไว้ล่วงหน้าสำหรับงาน FD EXPO 2026 โดยเฉพาะ ก่อนนำไปใช้คุมไลฟ์หน้างานจริงตลอดทั้ง 4 วัน',
      'มีฉากไลฟ์ให้ครบ ทั้งหน้ารอเริ่ม นับถอยหลัง ผู้พูด นำเสนอสไลด์ พักเบรก ไปจนถึงจบงาน',
      'Control Panel บนมือถือ เปลี่ยนชื่อผู้พูด หัวข้อ และโลโก้พาร์ตเนอร์ได้สด',
      'เชื่อม OBS อัตโนมัติ ติดตั้ง Scene ให้ในคลิกเดียว และแพ็กเป็นไฟล์ .exe ไฟล์เดียวพร้อมใช้งานหน้างาน',
    ],
    backend:
      'เขียนเซิร์ฟเวอร์ Node.js 22 แบบ zero-framework เชื่อม OBS WebSocket API พร้อมระบบซิงก์สถานะผ่าน WebSocket เอง รองรับ rundown ซ้อมคิว และรีเพลย์ในวง LAN ผ่าน QR code มีชุดเทสต์อัตโนมัติและแพ็กเป็นไฟล์ .exe ด้วย esbuild',
    images: ['/projects/iconnex-live-starting.webp', '/projects/iconnex-live-presentation.webp'],
    imageCaptions: ['ฉากกราฟิกไลฟ์สด', 'ฉากนำเสนอสไลด์'],
    orientation: 'landscape',
    tags: ['live', 'obs', 'node'],
  },
  {
    slug: 'fd-expo-2026',
    title: 'FD EXPO 2026',
    category: 'internship',
    originLabel: 'ฝึกงาน · IconnexWorld (บริษัท ICN)',
    myRole: 'Live Broadcast Operator',
    period: '3-6 ธ.ค. 2569 · BITEC บางนา',
    role: 'OBS Studio · Iconnex Live · Live Broadcast · Audio Mixer · Multi-Camera',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://www.facebook.com/share/v/1ABmG6c1ur/',
    cta: 'Watch',
    summary:
      'เข้าร่วมงาน Thailand Friendly Design Expo 2026 (FD EXPO 2026) ในฐานะทีม IconnexWorld (บริษัท ICN) ทำหน้าที่คุมระบบไลฟ์สดหน้างานจริงตลอด 4 วันเต็ม (3-6 ธันวาคม 2569) โดยนำโปรแกรม Iconnex Live ที่สร้างไว้ก่อนหน้ามาใช้คุมไลฟ์จริงตลอดงาน',
    highlights: [
      'ทำหน้าที่คุมไลฟ์หน้างานจริงตลอดวันที่ 3-6 ธันวาคม 2569 ที่งาน Thailand Friendly Design Expo 2026 (BITEC บางนา)',
      'นำโปรแกรม Iconnex Live ที่พัฒนาขึ้นมาเพื่อช่วยไลฟ์ในงานนี้โดยเฉพาะมาใช้งานจริง ทั้งเปลี่ยนซีน ชื่อแขกรับเชิญ และกราฟิกสด',
      'ดูแลสัญญาณภาพ มอนิเตอร์ และมิกเซอร์เสียงสำหรับการไลฟ์สดบน Facebook หลายช่วงต่อเนื่องตลอดทั้ง 4 วัน',
    ],
    backend:
      'ระบบหน้างานเชื่อมต่อกล้องและอุปกรณ์เสียงเข้ามิกเซอร์ส่งต่อเข้า OBS Studio ทำงานคู่กับโปรแกรม Iconnex Live ที่พัฒนาเตรียมไว้ล่วงหน้า เพื่อสลับซีน อัปเดตข้อความ และคุมการถ่ายทอดสดหน้าบูธได้อย่างคล่องตัว',
    replays: [
      { label: 'ไลฟ์ช่วงที่ 1', href: 'https://www.facebook.com/share/v/1ABmG6c1ur/' },
      { label: 'ไลฟ์ช่วงที่ 2', href: 'https://www.facebook.com/share/v/1J4rvV4KJ7/' },
      { label: 'ไลฟ์ช่วงที่ 3', href: 'https://www.facebook.com/share/v/1BKdTb9MEv/' },
      { label: 'ไลฟ์ช่วงที่ 4', href: 'https://www.facebook.com/share/v/19hknBRc3f/' },
      { label: 'ไลฟ์ช่วงที่ 5', href: 'https://www.facebook.com/share/v/1ABCtTd7UK/' },
    ],
    images: [
      '/projects/fd-expo-control.webp',
      '/projects/fd-expo-live.webp',
      '/projects/fd-expo-monitoring.webp',
      '/projects/fd-expo-booth.webp',
    ],
    imageCaptions: [
      'คุมระบบไลฟ์หน้างานจริง',
      'เช็กเสียงและสัญญาณไลฟ์',
      'หน้างานกับทีม IconnexWorld',
      'คุมไลฟ์สด 3-6 ธ.ค. 2569',
    ],
    orientation: 'landscape',
    tags: ['live', 'expo', 'obs', 'broadcast'],
  },
  {
    slug: 'promptcut',
    title: 'PromptCut',
    category: 'internship',
    originLabel: 'ฝึกงาน · IconnexWorld (บริษัท ICN)',
    myRole: 'Creator & AI/Video Pipeline',
    role: 'Python · FFmpeg · Whisper · AI Agent',
    with: 'ICONNEX WORLD (ICN)',
    year: 2026,
    link: 'https://github.com/ArmZOfficial/PromptCut',
    cta: 'Code',
    summary:
      'ชุดเครื่องมือที่อาร์มทำให้ IconnexWorld (บริษัท ICN) เพื่อให้ AI อย่าง Claude Code หรือ Codex ช่วยตัดคลิปดิบเป็นคลิป TikTok แนวตั้งภาษาไทยจบในพรอมป์เดียว ตั้งแต่ถอดเสียงจนได้ไฟล์พร้อมโพสต์',
    highlights: [
      'ถอดเสียงภาษาไทยในเครื่องด้วย Whisper ไม่ต้องอัปโหลดคลิป',
      'ตัดช่วงเงียบและเทคที่พูดผิดอัตโนมัติ โดยเสียงไม่ขาด',
      'ใส่ซับ ตัวอักษรเด้ง B-roll และมิกซ์เสียงตามมาตรฐาน -14 LUFS',
      'เช็กไฟล์ก่อนส่งทุกครั้ง ทั้งขนาดภาพ ระดับเสียง และถอดเสียงตรวจซ้ำ',
    ],
    backend:
      'ออกแบบเป็นไปป์ไลน์ CLI ภาษา Python เชื่อม Whisper ในเครื่องเข้ากับชุด FFmpeg filtergraph เพื่อตัดช่วงเงียบ ซ้อนซับเคลื่อนไหว คุมความดัง -14 LUFS และรันสคริปต์ตรวจคุณภาพไฟล์อัตโนมัติให้ AI Agent เรียกใช้งานได้ครบจบ',
    images: ['/projects/promptcut-use.webp', '/projects/promptcut-install.webp'],
    imageCaptions: ['สั่งตัดคลิปด้วยพรอมป์', 'หน้าติดตั้งและเครื่องมือ'],
    orientation: 'portrait',
    tags: ['ai', 'video', 'python'],
  },
  {
    slug: 'hearaside',
    title: 'HEARASIDE',
    category: 'personal',
    originLabel: 'งานส่วนตัวของอาร์ม',
    myRole: 'Creator & Audio/Full Stack Dev',
    role: 'C++ · Rust · VST3 · OBS Plugin · Supabase',
    year: 2026,
    link: 'https://hearaside.netlify.app/',
    cta: 'Visit',
    links: [
      { label: 'Visit', href: 'https://hearaside.netlify.app/' },
      { label: 'Code', href: 'https://github.com/ArmZOfficial/hearaside' },
    ],
    summary:
      'ชุดปลั๊กอิน VST3 และปลั๊กอิน OBS แบบโอเพนซอร์สสำหรับสตรีมเมอร์สายดนตรี แยกเสียงที่ได้ยินในหูฟังออกจากเสียงฝั่งคนดูได้อิสระ โดยไม่ต้องพึ่ง virtual cable',
    highlights: [
      'ตั้งแยกได้ทีละแทร็กว่าให้ตัวเองได้ยินหรือให้คนดูได้ยิน พร้อมมิกเซอร์กลางคุมทุกแทร็กและลิมิเตอร์กันเสียงแตก',
      'ดึงเสียงจากโปรแกรมอื่นในเครื่องอย่าง YouTube หรือ Spotify เข้าแทร็กใน DAW และอัดลง WAV ได้ตรง ๆ',
      'ชวนเพื่อนมาร้องเพลงด้วยกันหรือเปิดลิงก์ฟังสดผ่านเบราว์เซอร์ได้ทันทีจากในตัวปลั๊กอิน',
      'รวมปลั๊กอิน DAW ปลั๊กอิน OBS และเว็บระบบบัญชีผู้ใช้ไว้ในตัวติดตั้งไฟล์เดียว',
    ],
    backend:
      'ส่งเสียงระหว่าง DAW กับ OBS ผ่าน shared memory เพื่อลดความหน่วงพร้อมชดเชย clock drift และเปิดลิงก์ฟังสดข้ามเครื่องผ่าน cloudflared ส่วนฝั่งเว็บใช้ React + Express API บน serverless เชื่อม Supabase และ Upstash Redis สำหรับระบบบัญชีและการแชร์ห้อง',
    images: ['/projects/hearaside-hub.webp', '/projects/hearaside-share.webp'],
    imageCaptions: ['หน้าจอปลั๊กอิน Hub', 'ระบบแชร์และร้องเพลงสด'],
    orientation: 'landscape',
    tags: ['audio', 'rust', 'cpp', 'vst3', 'obs'],
  },
  {
    slug: 'utwo-studio',
    title: 'UTWO Studio',
    category: 'team',
    originLabel: 'งานทีม · Mixer @ UTWO',
    myRole: 'Mixer & Full Stack Web Developer',
    role: 'Next.js · TypeScript · Motion · Upstash Redis',
    with: 'UTWO',
    year: 2026,
    link: 'https://utwo.site/',
    cta: 'Visit',
    summary:
      'เว็บไซต์โชว์ผลงานและรับคอมมิชชันของ UTWO ทีมทำเพลงและโมชันกราฟิกที่อาร์มเป็น Mixer อยู่ และเป็นคนพัฒนาเว็บนี้ด้วย พร้อมระบบหลังบ้านให้ทีมอัปเดตงาน เรทราคา และรายชื่อสมาชิกเองได้แบบเห็นพรีวิวสด',
    highlights: [
      'แยกหมวดผลงานชัดเจนทั้ง Mix & Mastering, Music Arrangement, BGM และ Motion Graphics พร้อมดึงข้อมูลวิดีโอจาก YouTube',
      'มีหน้าหลังบ้านในตัวให้ทีมแก้ข้อความ เรทราคา และจัดลำดับผลงานได้เองโดยไม่ต้องแตะโค้ด',
      'ออกแบบแอนิเมชันและทรานซิชันลื่น ๆ ด้วย Motion กับ Lenis ให้เข้ากับสไตล์สตูดิโอ',
    ],
    backend:
      'ใช้ Next.js App Router คู่กับ Route Handlers เก็บข้อมูลลง Upstash Redis และมีไฟล์สำรองอัตโนมัติตอน dev ล็อกสิทธิ์หลังบ้านด้วย signed cookie session ตรวจ conflict เวลาแก้ชนกันด้วย revision check และสั่ง revalidate หน้าเว็บทันทีที่กดเผยแพร่',
    images: ['/projects/utwo-home.webp', '/projects/utwo-admin.webp'],
    imageCaptions: ['หน้าเว็บสตูดิโอ', 'ระบบหลังบ้าน CMS'],
    orientation: 'landscape',
    tags: ['nextjs', 'redis', 'cms', 'web'],
  },
  {
    slug: 'frameport',
    title: 'FramePort',
    category: 'personal',
    originLabel: 'งานส่วนตัวของอาร์ม · Founder @ CANDYCORE',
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
    summary:
      'โปรแกรมโหลดวิดีโอและแปลงไฟล์ให้พร้อมตัดต่อสำหรับ Windows และ macOS วางหลายลิงก์พร้อมกัน เลือกความละเอียดและแปลงด้วย GPU ได้ในหน้าจอเดียว',
    highlights: [
      'วางหลายลิงก์พร้อมกันหรือโหลดทั้งเพลย์ลิสต์ได้ คัดลิงก์ซ้ำและรันคิวต่อเนื่องแม้บางคลิปโหลดไม่ผ่าน',
      'เลือกเซฟเป็น MP4 หรือแยกเฉพาะเสียง MP3, FLAC และ WAV พร้อมตัวเลือก H.264, H.265, ProRes หรือเก็บต้นฉบับ',
      'ตรวจจับการ์ดจอแล้วเร่งความเร็วแปลงไฟล์ด้วย NVENC, Quick Sync, AMF หรือ VideoToolbox และสลับกลับมาใช้ CPU อัตโนมัติ',
      'รองรับทั้งภาษาไทยและอังกฤษ สลับธีมสว่างมืดได้ พร้อมสคริปต์ติดตั้งและอัปเดตด้วยคำสั่งเดียว',
    ],
    backend:
      'แกนหลักใช้ Tauri กับ Rust คุมคิวงานหลายไฟล์ส่งต่อ yt-dlp เข้า FFmpeg พร้อมระบบโหลดและอัปเดตเครื่องมือในแอป จัดการ PO Token และคุกกี้ YouTube เมื่อติดยืนยันตัวตน และเซ็นไฟล์ติดตั้ง Windows อัตโนมัติผ่าน GitHub Actions กับ SignPath',
    images: ['/projects/frameport-home.webp', '/projects/frameport-app.webp'],
    imageCaptions: ['หน้าเว็บไซต์ดาวน์โหลด', 'หน้าตาแอปเดสก์ท็อป'],
    orientation: 'landscape',
    tags: ['desktop', 'rust', 'tauri', 'ffmpeg'],
  },
]

/** What goes on the phone screen: a video if given, else the first screenshot. */
export const projectScreen = (p: Project) => p.media ?? p.images[0]
