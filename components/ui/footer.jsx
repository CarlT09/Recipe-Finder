export default function Footer() {
  return (
    
    <footer
        style={{
          background: 'var(--secondary-bg)',
          borderTop: '1px solid var(--border)',
          padding: '1.5rem 0',
          marginTop: '4rem',
          textAlign: 'center'
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              fontSize: '0.85rem',
              color: '#777'
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ flexShrink: 0, opacity: 0.6 }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <p style={{ margin: 0, lineHeight: '1.5' }}>
              Nutritional values and prices are AI-estimated and may contain inaccuracies. 
              Please verify critical information before use.
            </p>
          </div>
        </div>
      </footer>
    );
}