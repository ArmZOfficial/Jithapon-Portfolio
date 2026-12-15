export type ProjectCta = 'Visit' | 'Case' | 'Watch' | 'Code'
export type Orientation = 'portrait' | 'landscape'

export interface Project {
  slug: string
  title: string
  /** short tech line under the title */
  role: string
  with?: string
  year: number
  link: string
  cta: ProjectCta
  /** one or two sentences: what it is and who it's for */
  summary: string
  /** what I actually built — 2–4 short points */
  highlights: string[]
  /** screenshots in /public, shown as thumbnails in the list (first one also goes on the phone) */
  images: string[]
  /** path ใน /public เช่น /videos/my-project.mp4 — ถ้าไม่ใส่ จะใช้รูปแรกใน images บนจอโทรศัพท์ */
  media?: string
  orientation: Orientation
  tags: string[]
}

// ลำดับใน array = ลำดับบนหน้าเว็บ — เพิ่ม/ลบได้ไม่จำกัด
export const projects: Project[] = [
  {
    slug: 'iconnex-live',
    title: 'Iconnex Live',
    role: 'Node.js · OBS WebSocket · Web control panel',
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
    images: ['/projects/iconnex-live-starting.jpg', '/projects/iconnex-live-presentation.jpg'],
    orientation: 'landscape',
    tags: ['live', 'obs', 'node'],
  },
  {
    slug: 'promptcut',
    title: 'PromptCut',
    role: 'Python · FFmpeg · Whisper · AI agent',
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
    images: ['/projects/promptcut-use.png', '/projects/promptcut-install.png'],
    orientation: 'portrait',
    tags: ['ai', 'video', 'python'],
  },
  {
    slug: 'spaceconnex',
    title: 'SpaceConnex',
    // TODO: ใส่ tech stack จริง (repo เป็น private เลยไม่รู้)
    role: 'Web platform · Matching + deal tracking · TH / EN',
    with: 'ICONNEX WORLD',
    year: 2026,
    link: 'https://spaceconnex.io/',
    cta: 'Visit',
    summary:
      'แพลตฟอร์มจับคู่ธุรกิจ เชื่อมแบรนด์ เจ้าของพื้นที่ โรงงาน ผู้ซื้อ และบริษัทต่างชาติ เข้ากับพื้นที่วางขายและคู่ค้าที่เหมาะ โดยมีทีมคัดกรองทุกคู่ ตั้งแต่ความต้องการแรกจนถึงปิดดีล',
    highlights: [
      'ค้นหาโอกาสตามทำเลและประเภทพื้นที่ เช่น โรงแรม คาเฟ่ ร้านค้า ป๊อปอัพ',
      'ฟอร์ม GET MATCHED ที่ปรับคำถามตามบทบาท 5 แบบ',
      'ติดตามดีล 9 ขั้น ตั้งแต่ลีด คัดกรอง ทดลองตลาด จนถึงสัญญาและชำระเงิน',
      'ระบบทดลองตลาดพร้อมรายงานผลจริง ทั้งยอดวางขาย ขายได้ และแจกไป รองรับไทยและอังกฤษ',
    ],
    images: ['/projects/spaceconnex-home.jpg', '/projects/spaceconnex-trial.jpg'],
    orientation: 'landscape',
    tags: ['platform', 'b2b', 'web'],
  },
]

/** What goes on the phone screen: a video if given, else the first screenshot. */
export const projectScreen = (p: Project) => p.media ?? p.images[0]
