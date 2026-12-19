import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'LBX Transportes Aquaviários e Terrestres | Do campo ao mundo',
  description:
    'Acompanhe uma carga de Mato Grosso a Roterdã, conheça as soluções de transporte da LBX e prepare sua cotação de frete.',
  icons: { icon: '/marca.svg' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          rel="preload"
          href="/manrope-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
