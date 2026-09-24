export default function App() {
  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        textAlign: 'center',
        padding: '2rem',
      }}
    >
      <h1
        style={{
          fontSize: 'clamp(2.5rem, 8vw, 6rem)',
          fontWeight: 800,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          margin: 0,
          lineHeight: 1,
          color: '#F5F7FA',
        }}
      >
        NEW STARS
      </h1>
      <p
        style={{
          fontSize: 'clamp(1rem, 3vw, 1.5rem)',
          fontWeight: 400,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          marginTop: '1.5rem',
          color: 'rgba(245,247,250,0.55)',
        }}
      >
        Build What&apos;s Next.
      </p>
    </main>
  )
}
