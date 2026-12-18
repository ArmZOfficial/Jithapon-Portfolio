import type { ProjectFilter } from '@/stores/app'

export interface ProfileLink {
  label: string
  href: string
  icon?: 'github' | 'linkedin'
}

export interface ProfileTrack {
  filter: Exclude<ProjectFilter, 'all'>
  badge: string
  title: string
  detail: string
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
  bio: string[]
  tracks: ProfileTrack[]
  stackGroups: StackGroup[]
  stack: string[]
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
    'สวัสดีครับ อาร์มเอง สายชอบทดลอง เจออะไรใหม่ ๆ ต้องขอลองเล่นก่อนเสมอ',
    'พอร์ตนี้รวมทั้งงานโปรดักชันจากช่วงฝึกงานที่ IconnexWorld (บริษัท ICN) งานส่วนตัวที่สร้างเอง และงานพัฒนาเว็บให้ทีมอื่น',
    'ทำครบทั้งหน้าบ้าน หลังบ้าน แอปเดสก์ท็อป ไปจนถึงปลั๊กอินเสียง ถนัดเปลี่ยนงานยุ่ง ๆ ซ้ำ ๆ ให้เหลือแค่คลิกเดียว',
  ],
  tracks: [
    {
      filter: 'internship',
      badge: 'ฝึกงาน · ICN',
      title: 'IconnexWorld (บริษัท ICN)',
      detail: 'พัฒนา SpaceConnex, สร้าง Iconnex Live และคุมไลฟ์หน้างานจริงที่ FD EXPO 2026',
    },
    {
      filter: 'personal',
      badge: 'ส่วนตัว & เว็บ',
      title: 'งานส่วนตัว & รับทำเว็บ',
      detail: 'ปลั๊กอินเสียง VST3, AI ตัดคลิป, แอปเดสก์ท็อป (Founder CANDYCORE) และพัฒนาเว็บให้ UTWO',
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
  stack: [
    'TypeScript',
    'Next.js',
    'React',
    'Vue',
    'Three.js',
    'Node.js',
    'PostgreSQL',
    'Redis',
    'Supabase',
    'Docker',
    'Rust',
    'C++',
    'Python',
    'Tauri',
    'Electron',
    'FFmpeg',
  ],
  links: [
    { label: 'GitHub', href: 'https://github.com/ArmZOfficial', icon: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jithapon-sonpratas-239135435/', icon: 'linkedin' },
  ],
}
