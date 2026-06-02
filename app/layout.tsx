import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PontoDOL',
  description: 'Plataforma de registro de doações',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="app-shell">
        <header className="app-header">
          <span style={{ fontWeight: 700, fontSize: '1.125rem', letterSpacing: '-0.02em' }}>
            PontoDOL
          </span>
        </header>
        {children}
      </body>
    </html>
  )
}
