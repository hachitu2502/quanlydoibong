import './globals.css'
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <title>Đá Cùng · Đội bóng của tôi</title>
        <meta
          name="description"
          content="Quản lý đội bóng, điểm danh, xếp đội hình và đóng quỹ cùng đồng đội."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="theme-color" content="#f6f8fc" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Đá Cùng" />
      </head>
      <body>{children}</body>
    </html>
  )
}
