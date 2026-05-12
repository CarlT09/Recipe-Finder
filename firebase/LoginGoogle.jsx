import React, { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "./firebase";

function LoginGoogle() {
  const [user, setUser] = useState(null);

  const signInWithGoogle = () => {
    signInWithPopup(auth, provider)
      .then((result) => {
        setUser(result.user);
        alert(`Bem-vindo, ${result.user.displayName}!`);
      })
      .catch((error) => {
        //
      });
  };

  // SVG Google logo estilo moderno
  function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" style={{marginRight: 9, display:"inline-block", verticalAlign:"middle"}}>
      <g>
        <path fill="#4285F4" d="M19.6 10.23c0-.68-.06-1.36-.17-2.01H10v3.8h5.43c-.23 1.23-.94 2.25-2.01 2.95v2.45h3.25c1.91-1.76 3.01-4.36 3.01-7.19z"/>
        <path fill="#34A853" d="M10 20c2.7 0 4.96-.89 6.6-2.42l-3.25-2.45c-.9.6-2.07.95-3.35.95-2.57 0-4.74-1.74-5.51-4.07H1.19v2.55A10 10 0 0010 20z"/>
        <path fill="#FBBC05" d="M4.49 12.01A5.96 5.96 0 014.1 10c0-.7.12-1.38.33-2.01V5.44H1.19A9.99 9.99 0 000 10c0 1.64.4 3.18 1.19 4.56l3.3-2.55z"/>
        <path fill="#EA4335" d="M10 4.08c1.47 0 2.8.51 3.85 1.51l2.89-2.89C14.96 1.13 12.7.16 10 .16A10 10 0 001.19 5.44l3.3 2.55C5.26 6.79 7.43 4.08 10 4.08z"/>
      </g>
    </svg>
  );
}

  if (!user) {
    return (
    <div style={{ textAlign: "center" }}>
      <button
        onClick={signInWithGoogle}
        className="btn btn-outline google-btn"
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          fontWeight: 600,
          fontSize: "1rem",
          border: "1.5px solid var(--border)",
          background: "#fff",
          color: "#444",
          marginTop: 8,
          transition: "transform 0.18s"
        }}
      >
        <GoogleIcon />
        Entrar com Google
      </button>
    </div>
  );
}
  return <div style={{ textAlign: 'center' }}>Logado como {user.displayName}</div>;
}

export default LoginGoogle;
