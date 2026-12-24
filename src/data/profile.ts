import type { Localized } from '@/i18n'
import type { ProjectFilter } from '@/stores/app'

export interface ProfileLink {
  label: string
  href: string
  icon?: 'github' | 'linkedin' | 'resume'
}

export interface ProfileTrack {
  filter: Exclude<ProjectFilter, 'all'>
  badge: Localized
  title: Localized
  detail: Localized
}

export interface StackGroup {
  label: string
  items: string[]
}

export interface Profile {
  /** short name: hero title, tab title, mascot label */
  name: string
  /** Thai nickname shown in About */
  nickname: string
  /** full name: About heading, SEO */
  fullName: string
  title: string
  city?: string
  greeting: string
  bio: Localized[]
  tracks: ProfileTrack[]
  stackGroups: StackGroup[]
  links: ProfileLink[]
  email?: string
}

export const profile: Profile = {
  name: 'Jithapon',
  nickname: 'Arm (อาร์ม)',
  fullName: 'Jithapon Sonpratas',
  title: 'Full Stack Developer',
  greeting: "Hello, I'm",
  // first line is the lead (darker, a bit bigger); keep each line short, one idea per line
  bio: [
    {
      th: 'สวัสดีครับ ผมอาร์ม Full Stack Developer ที่ชอบทดลองเทคโนโลยีใหม่ ๆ แล้วนำมาสร้างเป็นงานที่ใช้ได้จริง',
      en: "Hi, I'm Arm, a full stack developer who enjoys exploring new technology and turning it into things people can use.",
    },
    {
      th: 'พอร์ตนี้รวบรวมผลงานช่วงฝึกงานที่ IconnexWorld (บริษัท ICN) ทั้งแพลตฟอร์ม B2B ระบบไลฟ์สด และเครื่องมือตัดคลิปด้วย AI รวมถึงโครงงานจบการศึกษา งานส่วนตัว และเว็บไซต์ของ UTWO ทีมทำเพลงที่ผมเป็น Mixer',
      en: 'This portfolio covers my internship at IconnexWorld (ICN), with a B2B platform, a live streaming system and an AI video editing toolkit, along with my final-year project, personal projects, and the website of UTWO, the music team I mix for.',
    },
    {
      th: 'ผมพัฒนาได้ทั้งหน้าบ้าน หลังบ้าน แอปเดสก์ท็อป และปลั๊กอินเสียง โดยมุ่งเปลี่ยนงานที่ซับซ้อนและต้องทำซ้ำให้เป็นเครื่องมือที่ใช้งานง่าย',
      en: 'I work across frontend, backend, desktop apps and audio plugins, with a focus on turning complex, repetitive work into tools that are easy to use.',
    },
  ],
  tracks: [
    {
      filter: 'internship',
      badge: { th: 'ฝึกงาน · ICN', en: 'Internship · ICN' },
      title: { th: 'IconnexWorld (บริษัท ICN)', en: 'IconnexWorld (ICN)' },
      detail: {
        th: 'พัฒนา SpaceConnex, สร้าง Iconnex Live, คุมไลฟ์หน้างานจริงที่ FD EXPO 2026 และทำ PromptCut ให้ AI ตัดคลิป',
        en: 'Worked on SpaceConnex, built Iconnex Live, ran the live stream on site at FD EXPO 2026, and made PromptCut so AI can edit clips',
      },
    },
    {
      filter: 'personal',
      badge: { th: 'ส่วนตัว & ทีม', en: 'Personal & Team' },
      title: { th: 'งานส่วนตัว & งานทีม', en: 'Personal & team work' },
      detail: {
        th: 'ปลั๊กอินเสียง VST3, แอปเดสก์ท็อป (Founder CANDYCORE) ระบบลางานที่เป็นโครงงานจบการศึกษา และเว็บของทีม UTWO',
        en: 'VST3 audio plugins, desktop apps (Founder of CANDYCORE), a leave management system as my final-year project, and the UTWO team website',
      },
    },
  ],
  stackGroups: [
    {
      label: 'Web & UI',
      items: ['TypeScript', 'Next.js', 'React', 'Vue', 'Three.js'],
    },
    {
      label: 'Backend & Data',
      items: ['Node.js', 'PostgreSQL', 'Redis', 'Supabase', 'Docker'],
    },
    {
      label: 'Native, Audio & AI',
      items: ['Rust', 'C++', 'Python', 'Tauri', 'Electron', 'FFmpeg'],
    },
  ],
  email: 'jithaponsonprates@gmail.com',
  links: [
    { label: 'GitHub', href: 'https://github.com/ArmZOfficial', icon: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jithapon-sonpratas-239135435/', icon: 'linkedin' },
    { label: 'Resume', href: '/Jithapon-Sonpratas-Resume.pdf', icon: 'resume' },
  ],
}
