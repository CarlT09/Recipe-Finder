import AuthComp from '../../firebase/AuthComp';
import LoginGoogle from '../../firebase/LoginGoogle';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useEffect } from 'react';
import Badge from '../../components/ui/Badge';

// Mobile/desktop max width
const CARD_MAX_WIDTH = 480;

export default function LoginPage({ setMobileMenuOpen }) {
  useEffect(() => {
    if (setMobileMenuOpen) setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [setMobileMenuOpen]);

  return (
    <div
      className="login-page-bg"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem"
      }}
    >
      <Card
        className="login-card"
        style={{
            maxWidth: 850,
            width: "100%",
            boxShadow: "0 4px 24px rgba(0,0,0,0.09)",
            borderRadius: "var(--radius-lg)",
            padding: "2.5rem 2rem",
            margin: "0 auto",
            background: "#fff"
        }}
      >
        <header className="text-center" style={{ marginBottom: "2rem" }}>
          <h2 style={{ fontWeight: 700, fontSize: "2rem", marginBottom: 0, color: "var(--text)" }}>
            Bem-vindo!
          </h2>
          <p style={{ color: "#999", fontSize: ".98rem", marginTop: ".7rem" }}>
            Entra para guardar as tuas receitas favoritas.
          </p>
        </header>
        <div>
          <AuthComp />
        </div>
        <div
          className="divider-label mt-4 mb-3"
          style={{
            textAlign: "center",
            color: "#aaa",
            fontWeight: 600,
            letterSpacing: ".03em",
          }}
        >
          <span
            style={{
              padding: "0 .7em",
              background: "var(--secondary-bg)",
              borderRadius: "var(--radius-md)",
              fontSize: ".98rem",
            }}
          >
            ou
          </span>
        </div>
        <Button
            variant="outline"
            onClick={() => window.history.back()}
            className="btn btn-outline mt-4"
            style={{
                width: "100%",
                marginTop: "1.8rem",
                fontWeight: "bold"
            }}>
            Voltar
        </Button>
      </Card>
    </div>
  );
}
