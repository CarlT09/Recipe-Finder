import { useState, useEffect } from "react";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";
import { auth, provider } from "./firebase";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";

export default function AuthComp() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setEmail("");
      setPassword("");
      setName("");
      setLoading(false);

      // Redireciona para Home se user logado via google, email ou registo
      if (currentUser) {
        navigate("/");
      }
    });
    return () => unsub();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
          await updateProfile(result.user, { displayName: name });
        }
      }
      setLoading(false);
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
      setLoading(false);
    }
  };

  const setLogout = async () => {
    await signOut(auth);
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      await signInWithPopup(auth, provider);
      setLoading(false);
    } catch (err) {
      setError("Erro Google: " + err.message);
      setLoading(false);
    }
  };

  function NameIcon() {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2"
        style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', pointerEvents: 'none' }}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-2.5 4-4 8-4s8 1.5 8 4" />
      </svg>
    );
  }
  function EmailIcon() {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2"
        style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', pointerEvents: 'none' }}>
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <polyline points="4,6 12,13 20,6" />
      </svg>
    );
  }
  function PassIcon() {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2"
        style={{ position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)', pointerEvents: 'none' }}>
        <rect x="5" y="11" width="14" height="8" rx="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        <circle cx="12" cy="15" r="1"/>
      </svg>
    );
  }

  return (
    <div>
      {!user && (
        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
          {/* Campo Nome em Registo */}
          {!isLogin && (
            <div className="search-bar-container" style={{ marginBottom: 16 }}>
              <div className="search-bar" style={{ position: "relative" }}>
                <NameIcon />
                <input
                  type="text"
                  placeholder="Nome"
                  className="search-bar"
                  style={{ paddingLeft: 40, marginBottom: 0 }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="search-bar-container" style={{ marginBottom: 16 }}>
            <div className="search-bar" style={{ position: "relative" }}>
              <EmailIcon/>
              <input
                type="email"
                autoComplete="username"
                placeholder="Email"
                className="search-bar"
                style={{ paddingLeft: 40, marginBottom: 0 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          {/* Password */}
          <div className="search-bar-container" style={{ marginBottom: 8 }}>
            <div className="search-bar" style={{ position: "relative" }}>
              <PassIcon />
              <input
                type="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="Password"
                className="search-bar"
                style={{ paddingLeft: 40, marginBottom: 0 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Erro */}
          {error && (
            <div style={{
              marginBottom: 8,
              color: "#f35454",
              fontWeight: "600",
              fontSize: ".95rem",
              background: "rgba(255,107,107,0.09)",
              borderRadius: "7px",
              padding: "0.6em 1em",
              textAlign: "center"
            }}>{error}</div>
          )}

          {/* Botão Entrar/Registar */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: "100%",
              marginTop: 10,
              opacity: loading ? 0.7 : 1,
              pointerEvents: loading ? "none" : "auto"
            }}
            disabled={loading}
          >
            {loading ? "A entrar..." : (isLogin ? "Entrar" : "Registar")}
          </button>
        </form>
      )}

      {!user && (
  <div style={{ display: 'flex', gap: '12px', marginTop: 14 }}>
    <button
      onClick={() => setIsLogin(!isLogin)}
      className="btn btn-outline"
      style={{
        flex: 1,
        fontWeight: "bold",
        fontSize: ".94rem",
        border: "none",
        color: "var(--accent)",
        background: "none",
        textDecoration: "underline",
        boxShadow: "none"
      }}
    >
      {isLogin ? "Criar nova conta" : "Já tenho conta"}
    </button>
    <button
      onClick={() => navigate("/")}
      className="btn btn-outline"
      style={{
        flex: 1,
        fontWeight: "bold",
        fontSize: ".94rem",
        border: "none",
        color: "#999",
        background: "none",
        textDecoration: "underline",
        boxShadow: "none"
      }}
    >
      Continuar sem conta
    </button>
  </div>
)}

      {/* Google Login botão */}
      {!user && (
        <button
          type="button"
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
          onClick={handleGoogleLogin}
        >
          {/* SVG Google */}
          <svg width="20" height="20" viewBox="0 0 20 20" style={{marginRight: 9, display:"inline-block", verticalAlign:"middle"}}>
            <g>
              <path fill="#4285F4" d="M19.6 10.23c0-.68-.06-1.36-.17-2.01H10v3.8h5.43c-.23 1.23-.94 2.25-2.01 2.95v2.45h3.25c1.91-1.76 3.01-4.36 3.01-7.19z"/>
              <path fill="#34A853" d="M10 20c2.7 0 4.96-.89 6.6-2.42l-3.25-2.45c-.9.6-2.07.95-3.35.95-2.57 0-4.74-1.74-5.51-4.07H1.19v2.55A10 10 0 0010 20z"/>
              <path fill="#FBBC05" d="M4.49 12.01A5.96 5.96 0 014.1 10c0-.7.12-1.38.33-2.01V5.44H1.19A9.99 9.99 0 000 10c0 1.64.4 3.18 1.19 4.56l3.3-2.55z"/>
              <path fill="#EA4335" d="M10 4.08c1.47 0 2.8.51 3.85 1.51l2.89-2.89C14.96 1.13 12.7.16 10 .16A10 10 0 001.19 5.44l3.3 2.55C5.26 6.79 7.43 4.08 10 4.08z"/>
            </g>
          </svg>
          Entrar com Google
        </button>
      )}

      {/* User logado: mostra nome ou email + botão logout */}
      {user && (
        <div style={{ marginTop: 16, textAlign: "center" }}>
          <div style={{
            background: "var(--secondary-bg)",
            borderRadius: "var(--radius-md)",
            marginBottom: 8,
            padding: "1em",
            fontWeight: "bold"
          }}>{user.displayName ? user.displayName : user.email}</div>
          <button onClick={setLogout} className="btn btn-outline" style={{ width: "100%" }}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
