export const metadata = {
  title: 'Boss Log',
  description: 'Voice-to-task manager',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#0f0f0f" />
      </head>
      <body style={{
        margin: 0,
        padding: 0,
        backgroundColor: '#0f0f0f',
        color: '#ffffff',
        fontFamily: '"Courier New", Courier, monospace',
        minHeight: '100vh',
        WebkitFontSmoothing: 'antialiased',
      }}>
        {children}
      </body>
    </html>
  )
}
