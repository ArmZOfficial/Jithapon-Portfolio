export interface ProfileLink {
  label: string
  href: string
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
  links: ProfileLink[]
  email?: string
}

export const profile: Profile = {
  name: 'Jithapon',
  fullName: 'Jithapon Sonpratas',
  title: 'Software & Web Developer',
  greeting: "Hello, I'm",
  // first line is the lead (darker, a bit bigger); keep each line short, one idea per line
  bio: [
    'สายชอบทดลอง เจออะไรใหม่ ๆ ต้องขอลองเล่นก่อนเสมอ',
    'ถนัดเปลี่ยนงานยุ่ง ๆ ซ้ำ ๆ ให้เหลือแค่คลิกเดียว เช่น ระบบคุมไลฟ์สด AI ช่วยตัดคลิป และแพลตฟอร์มจับคู่ธุรกิจ',
    'เขียนโค้ดได้ ออกแบบและตัดต่อก็ได้ งานเลยทั้งใช้ง่ายและดูดี',
  ],
  links: [],
}
