import type { Localized } from '@/i18n'
import type { ProjectFilter } from '@/stores/app'

export interface ProfileLink {
  label: string
  href: string
  icon?: 'github' | 'linkedin'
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
      th: 'สวัสดีครับ อาร์มเอง สายชอบทดลอง เจออะไรใหม่ ๆ ต้องขอลองเล่นก่อนเสมอ',
      en: "Hi, I'm Arm. I love experimenting: if something is new, I have to try it first.",
    },
    {
      th: 'พอร์ตนี้รวมทั้งงานโปรดักชันจากช่วงฝึกงานที่ IconnexWorld (บริษัท ICN) งานส่วนตัวที่สร้างเอง และเว็บของ UTWO ทีมทำเพลงที่อาร์มเป็น Mixer อยู่',
      en: 'This portfolio brings together production work from my internship at IconnexWorld (ICN), projects I built on my own, and the website of UTWO, the music team I mix for.',
    },
    {
      th: 'ทำครบทั้งหน้าบ้าน หลังบ้าน แอปเดสก์ท็อป ไปจนถึงปลั๊กอินเสียง ถนัดเปลี่ยนงานยุ่ง ๆ ซ้ำ ๆ ให้เหลือแค่คลิกเดียว',
      en: 'I work across frontend, backend, desktop apps and audio plugins, and I like turning messy, repetitive work into a single click.',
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
  links: [
    { label: 'GitHub', href: 'https://github.com/ArmZOfficial', icon: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jithapon-sonpratas-239135435/', icon: 'linkedin' },
  ],
}
