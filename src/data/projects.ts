export type ProjectCta = 'Visit' | 'Case' | 'Watch' | 'Code'
export type Orientation = 'portrait' | 'landscape'

export interface ProjectAction {
  label: ProjectCta
  href: string
}

export interface Project {
  slug: string
  title: string
  /** short tech line under the title */
  role: string
  with?: string
  year: number
  link: string
  cta: ProjectCta
  /** optional multiple links (e.g. live site + GitHub repo) */
  links?: ProjectAction[]
  /** one or two sentences: what it is and who it's for */
  summary: string
  /** what I actually built — 2–4 short points */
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

// ลำดับใน array = ลำดับบนหน้าเว็บ — เพิ่ม/ลบได้ไม่จำกัด
export const projects: Project[] = [
  {
    slug: 'spaceconnex',
    title: 'SpaceConnex',
    role: 'Next.js · TypeScript · Drizzle ORM · PostgreSQL · Docker',
    with: 'ICONNEX WORLD',
    year: 2026,
    link: 'https://spaceconnex.io/',
    cta: 'Visit',
    summary:
      'แพลตฟอร์มจับคู่ธุรกิจ B2B เชื่อมแบรนด์ เจ้าของพื้นที่ โรงงาน ผู้ซื้อ และบริษัทต่างชาติ เข้ากับพื้นที่วางขายและคู่ค้าที่เหมาะ พร้อมระบบหลังบ้าน CRM และฝากขายครบวงจร',
    highlights: [
      'ค้นหาโอกาสตามทำเลและประเภทพื้นที่ เช่น โรงแรม คาเฟ่ ร้านค้า ป๊อปอัพ พร้อมแยกข้อมูลลับไม่ให้หลุดสู่หน้าสาธารณะ',
      'ฟอร์ม GET MATCHED ที่ปรับคำถามตามบทบาท 5 แบบ เชื่อมตรงเข้าคิวคัดกรองและติดตามดีล 9 ขั้น',
      'ระบบทดลองตลาดและ Consignment POS พร้อมรายงานยอดวางขาย ขายได้ และบัญชีแบ่งจ่าย รองรับทั้งไทยและอังกฤษ',
    ],
    backend:
      'ออกแบบเป็น Modular Monolith บน Next.js 16 + Drizzle ORM ใช้ PostgreSQL 17 เป็นศูนย์กลาง 62 ตาราง (38 migrations) กับ REST API 138 routes แชร์ Domain Service เดียวกับ Server Actions มีตรวจสิทธิ์ RBAC 3 ชั้น แปลงรูป WebP ผ่าน Sharp และซิงก์ cache tags ข้ามหลาย replica ได้โดยไม่ต้องพึ่ง Redis ขึ้นระบบจริงด้วย Docker + Nginx',
    images: ['/projects/spaceconnex-home.jpg', '/projects/spaceconnex-crm.jpg'],
    imageCaptions: ['หน้าแพลตฟอร์มหลัก', 'ระบบหลังบ้าน CRM'],
    orientation: 'landscape',
    tags: ['platform', 'b2b', 'nextjs', 'postgres'],
  },
  {
    slug: 'hearaside',
    title: 'HEARASIDE',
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
    role: 'Next.js · TypeScript · Motion · Upstash Redis',
    with: 'UTWO',
    year: 2026,
    link: 'https://utwo.site/',
    cta: 'Visit',
    summary:
      'เว็บโชว์ผลงานและรับคอมมิชชันของทีมทำเพลงและโมชันกราฟิก UTWO พร้อมระบบหลังบ้านให้ทีมอัปเดตงาน เรทราคา และรายชื่อสมาชิกเองได้แบบเห็นพรีวิวสด',
    highlights: [
      'แยกหมวดผลงานชัดเจนทั้ง Mix & Mastering Music Arrangement BGM และ Motion Graphics พร้อมดึงข้อมูลวิดีโอจาก YouTube',
      'มีหน้าหลังบ้านในตัวให้ทีมแก้ข้อความ เรทราคา และจัดลำดับผลงานได้เองโดยไม่ต้องแตะโค้ด',
      'ออกแบบแอนิเมชันและทรานซิชันลื่น ๆ ด้วย Motion กับ Lenis ให้เข้ากับสไตล์สตูดิโอ',
    ],
    backend:
      'ใช้ Next.js App Router คู่กับ Route Handlers เก็บข้อมูลลง Upstash Redis และมีไฟล์สำรองอัตโนมัติตอน dev ล็อกสิทธิ์หลังบ้านด้วย signed cookie session ตรวจ conflict เวลาแก้ชนกันด้วย revision check และสั่ง revalidate หน้าเว็บทันทีที่กดเผยแพร่',
    images: ['/projects/utwo-home.png', '/projects/utwo-admin.png'],
    imageCaptions: ['หน้าเว็บสตูดิโอ', 'ระบบหลังบ้าน CMS'],
    orientation: 'landscape',
    tags: ['nextjs', 'redis', 'cms', 'web'],
  },
  {
    slug: 'frameport',
    title: 'FramePort',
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
      'เลือกเซฟเป็น MP4 หรือแยกเฉพาะเสียง MP3 FLAC และ WAV พร้อมตัวเลือก H.264 H.265 ProRes หรือเก็บต้นฉบับ',
      'ตรวจจับการ์ดจอแล้วเร่งความเร็วแปลงไฟล์ด้วย NVENC Quick Sync AMF หรือ VideoToolbox และสลับกลับมาใช้ CPU อัตโนมัติ',
      'รองรับทั้งภาษาไทยและอังกฤษ สลับธีมสว่างมืดได้ พร้อมสคริปต์ติดตั้งและอัปเดตด้วยคำสั่งเดียว',
    ],
    backend:
      'แกนหลักใช้ Tauri กับ Rust คุมคิวงานหลายไฟล์ส่งต่อ yt-dlp เข้า FFmpeg พร้อมระบบโหลดและอัปเดตเครื่องมือในแอป จัดการ PO Token และคุกกี้ YouTube เมื่อติดยืนยันตัวตน และเซ็นไฟล์ติดตั้ง Windows อัตโนมัติผ่าน GitHub Actions กับ SignPath',
    images: ['/projects/frameport-home.png', '/projects/frameport-app.png'],
    imageCaptions: ['หน้าเว็บไซต์ดาวน์โหลด', 'หน้าตาแอปเดสก์ท็อป'],
    orientation: 'landscape',
    tags: ['desktop', 'rust', 'tauri', 'ffmpeg'],
  },
  {
    slug: 'iconnex-live',
    title: 'Iconnex Live',
    role: 'Node.js · OBS WebSocket · LAN Control Panel',
    with: 'ICONNEX WORLD',
    year: 2026,
    link: 'https://github.com/iconnexWorld/Iconnex-Live',
    cta: 'Code',
    summary:
      'ระบบกราฟิกไลฟ์สดสำหรับ OBS ที่ทีมงานคุมได้จากมือถือหรือ iPad ผ่าน Wi-Fi เดียวกัน ใช้จัดสัมมนาออนไลน์ให้ดูเป็นมืออาชีพโดยไม่ต้องมีคนคุมหน้าคอม',
    highlights: [
      'มีฉากไลฟ์ให้ครบ ทั้งหน้ารอเริ่ม นับถอยหลัง ผู้พูด นำเสนอสไลด์ พักเบรก ไปจนถึงจบงาน',
      'Control Panel บนมือถือ เปลี่ยนชื่อผู้พูด หัวข้อ และโลโก้พาร์ตเนอร์ได้สด',
      'เชื่อม OBS อัตโนมัติ ติดตั้ง Scene ให้ในคลิกเดียว',
      'แพ็กเป็นไฟล์ .exe ไฟล์เดียว เครื่องปลายทางไม่ต้องลงอะไรเพิ่ม',
    ],
    backend:
      'เขียนเซิร์ฟเวอร์ Node.js 22 แบบ zero-framework เชื่อม OBS WebSocket API พร้อมระบบซิงก์สถานะผ่าน WebSocket เอง รองรับ rundown ซ้อมคิว และรีเพลย์ในวง LAN ผ่าน QR code มีชุดเทสต์อัตโนมัติและแพ็กเป็นไฟล์ .exe ด้วย esbuild',
    images: ['/projects/iconnex-live-starting.jpg', '/projects/iconnex-live-presentation.jpg'],
    imageCaptions: ['ฉากกราฟิกไลฟ์สด', 'ฉากนำเสนอสไลด์'],
    orientation: 'landscape',
    tags: ['live', 'obs', 'node'],
  },
  {
    slug: 'promptcut',
    title: 'PromptCut',
    role: 'Python · FFmpeg · Whisper · AI Agent',
    year: 2026,
    link: 'https://github.com/ArmZOfficial/PromptCut',
    cta: 'Code',
    summary:
      'ชุดเครื่องมือให้ AI อย่าง Claude Code หรือ Codex ช่วยตัดคลิปดิบเป็นคลิป TikTok แนวตั้งภาษาไทยจบในพรอมป์เดียว ตั้งแต่ถอดเสียงจนได้ไฟล์พร้อมโพสต์',
    highlights: [
      'ถอดเสียงภาษาไทยในเครื่องด้วย Whisper ไม่ต้องอัปโหลดคลิป',
      'ตัดช่วงเงียบและเทคที่พูดผิดอัตโนมัติ โดยเสียงไม่ขาด',
      'ใส่ซับ ตัวอักษรเด้ง B-roll และมิกซ์เสียงตามมาตรฐาน -14 LUFS',
      'เช็กไฟล์ก่อนส่งทุกครั้ง ทั้งขนาดภาพ ระดับเสียง และถอดเสียงตรวจซ้ำ',
    ],
    backend:
      'ออกแบบเป็นไปป์ไลน์ CLI ภาษา Python เชื่อม Whisper ในเครื่องเข้ากับชุด FFmpeg filtergraph เพื่อตัดช่วงเงียบ ซ้อนซับเคลื่อนไหว คุมความดัง -14 LUFS และรันสคริปต์ตรวจคุณภาพไฟล์อัตโนมัติให้ AI Agent เรียกใช้งานได้ครบจบ',
    images: ['/projects/promptcut-use.png', '/projects/promptcut-install.png'],
    imageCaptions: ['สั่งตัดคลิปด้วยพรอมป์', 'หน้าติดตั้งและเครื่องมือ'],
    orientation: 'portrait',
    tags: ['ai', 'video', 'python'],
  },
]

/** What goes on the phone screen: a video if given, else the first screenshot. */
export const projectScreen = (p: Project) => p.media ?? p.images[0]
