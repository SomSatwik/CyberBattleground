import type { Metadata } from 'next'
import './globals.css'
import { Analytics } from '@/components/Analytics'

export const metadata: Metadata = {
  title: 'CYBERBATTLEGROUND — Elite Cyber Combat Arena',
  description: 'Compete in 3v3 Red vs Blue cybersecurity matches inside live sandboxed environments.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Analytics>
          {children}
        </Analytics>
      </body>
    </html>
  )
}

