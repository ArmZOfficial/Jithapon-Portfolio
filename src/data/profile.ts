export interface ProfileLink {
  label: string
  href: string
}

export interface Profile {
  name: string
  title: string
  city?: string
  greeting: string
  bio: string[]
  links: ProfileLink[]
  email?: string
}

export const profile: Profile = {
  name: 'Jithapon',
  title: 'Developer',
  greeting: "Hello, I'm Jithapon",
  bio: [
    'ผมพัฒนาเครื่องมือสำหรับงานไลฟ์สด ตัดต่อวิดีโอภาษาไทย และแพลตฟอร์มจับคู่ธุรกิจ',
  ],
  links: [],
}
