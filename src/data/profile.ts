export interface ProfileLink {
  label: string
  href: string
  icon?: 'github' | 'linkedin'
}

export interface Profile {
  /** short name: hero title, tab title, mascot label */
  name: string
  /** full name: About heading, SEO */
  fullName: string
  title: string
  city?: string
  greeting: string
  bio: string[]
  stack: string[]
  links: ProfileLink[]
  email?: string
}

export const profile: Profile = {
  name: 'Jithapon',
  fullName: 'Jithapon Sonpratas',
  title: 'Full Stack Developer',
  greeting: "Hello, I'm",
  // first line is the lead (darker, a bit bigger); keep each line short, one idea per line
  bio: [
    'สายชอบทดลอง เจออะไรใหม่ ๆ ต้องขอลองเล่นก่อนเสมอ',
    'ทำครบทั้งหน้าบ้าน หลังบ้าน แอปเดสก์ท็อป ไปจนถึงปลั๊กอินเสียง ถนัดเปลี่ยนงานยุ่ง ๆ ซ้ำ ๆ ให้เหลือแค่คลิกเดียว',
    'เขียนโค้ดได้ ออกแบบและตัดต่อก็ได้ งานเลยทั้งใช้ง่ายและดูดี',
  ],
  stack: [
    'TypeScript',
    'Next.js',
    'React',
    'Vue',
    'Electron',
    'Tauri',
    'Node.js',
    'PostgreSQL',
    'Redis',
    'Supabase',
    'Python',
    'Rust',
    'C++',
    'Docker',
    'FFmpeg',
    'Three.js',
  ],
  links: [
    { label: 'GitHub', href: 'https://github.com/ArmZOfficial', icon: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jithapon-sonpratas-239135435/', icon: 'linkedin' },
  ],
}
