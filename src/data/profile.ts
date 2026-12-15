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
  greeting: "Hello, I'm Jithapon Sonpratas",
  bio: [
    'ผมเป็น Software & Web Developer สายชอบทดลอง เจออะไรใหม่ ๆ ต้องขอลองเล่นก่อนเสมอ',
    'ชอบเปลี่ยนงานยุ่ง ๆ ซ้ำ ๆ ให้เหลือแค่คลิกเดียว ตั้งแต่ระบบคุมไลฟ์สด AI ช่วยตัดคลิป ไปจนถึงแพลตฟอร์มจับคู่ธุรกิจ',
    'นอกจากเขียนโค้ด ผมก็ออกแบบและตัดต่อด้วย เลยชอบงานที่ทั้งใช้ง่ายและดูดีไปพร้อมกัน',
  ],
  links: [],
}
