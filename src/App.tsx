import './index.css'

function App() {
  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#000',
        color: '#fff',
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
          color: 'rgba(255,255,255,0.6)',
        }}
      >
        Build What&apos;s Next.
      </p>
    </main>
  )
}

export default App
