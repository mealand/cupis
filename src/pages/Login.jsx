import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import theme from "../theme";

export default function Login({ onSuccess }) {
  const { signIn } = useAuth();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState(null);
  const [loading,  setLoading]  = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      onSuccess();
    }
  }

  return (
    <div style={{
      height: "100vh",
      width: "100vw",
      background: theme.bg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      fontFamily: "'Exo 2', sans-serif",
    }}>

      {/* Grid background */}
      <div style={{
        position: "fixed",
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      {/* Scan line */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        height: "2px",
        background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)",
        animation: "scan 6s linear infinite",
        pointerEvents: "none",
      }} />

      {/* Login card */}
      <div style={{
        width: 420,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: `0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px ${theme.accent}20`,
        position: "relative",
        zIndex: 10,
      }}>

        {/* Top accent line */}
        <div style={{
          height: 3,
          background: `linear-gradient(90deg, ${theme.accentDim}, ${theme.accent}, ${theme.accentDim})`,
        }} />

        {/* Header */}
        <div style={{
          padding: "32px 32px 24px",
          borderBottom: `1px solid ${theme.border}`,
          textAlign: "center",
        }}>
          {/* Logo */}
          <div style={{
            width: 64, height: 64,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentDim})`,
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            boxShadow: `0 0 32px ${theme.accent}40`,
            fontFamily: "'Rajdhani', sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: theme.bg,
          }}>
            CU
          </div>

          <div style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: 26,
            fontWeight: 700,
            color: theme.accent,
            letterSpacing: 3,
            lineHeight: 1,
            marginBottom: 6,
          }}>
            CUPIS
          </div>

          <div style={{
            fontSize: 11,
            color: theme.textMuted,
            fontFamily: "'Share Tech Mono', monospace",
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 4,
          }}>
            Customs Police Investigation System
          </div>

          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 9,
            fontFamily: "'Share Tech Mono', monospace",
            color: theme.success,
            background: `${theme.success}15`,
            border: `1px solid ${theme.success}30`,
            padding: "2px 10px",
            borderRadius: 10,
            marginTop: 8,
            letterSpacing: 1,
          }}>
            <div style={{
              width: 5, height: 5,
              borderRadius: "50%",
              background: theme.success,
              animation: "pulse 2s ease-in-out infinite",
            }} />
            SYSTEM ONLINE
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: "28px 32px 32px" }}>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: theme.textDim,
            marginBottom: 20,
            textAlign: "center",
            letterSpacing: 0.5,
          }}>
            Authorized Personnel Only
          </div>

          <form onSubmit={handleLogin}>
            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{
                display: "block",
                fontSize: 10,
                color: theme.textMuted,
                fontFamily: "'Share Tech Mono', monospace",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom: 6,
              }}>
                Service Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="officer@customs.gov.ng"
                required
                style={{
                  width: "100%",
                  background: theme.surfaceAlt,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 6,
                  color: theme.text,
                  fontSize: 13,
                  padding: "10px 12px",
                  fontFamily: "'Exo 2', sans-serif",
                  outline: "none",
                  transition: "border-color 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={e => e.target.style.borderColor = `${theme.accent}60`}
                onBlur={e  => e.target.style.borderColor = theme.border}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: "block",
                fontSize: 10,
                color: theme.textMuted,
                fontFamily: "'Share Tech Mono', monospace",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom: 6,
              }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: "100%",
                  background: theme.surfaceAlt,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 6,
                  color: theme.text,
                  fontSize: 13,
                  padding: "10px 12px",
                  fontFamily: "'Exo 2', sans-serif",
                  outline: "none",
                  transition: "border-color 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={e => e.target.style.borderColor = `${theme.accent}60`}
                onBlur={e  => e.target.style.borderColor = theme.border}
              />
            </div>

            {/* Error message */}
            {error && (
              <div style={{
                background: `${theme.danger}15`,
                border: `1px solid ${theme.danger}40`,
                borderRadius: 6,
                padding: "10px 12px",
                marginBottom: 16,
                fontSize: 12,
                color: theme.danger,
                fontFamily: "'Share Tech Mono', monospace",
              }}>
                ⚠ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                background: loading ? theme.accentDim : theme.accent,
                color: theme.bg,
                border: "none",
                borderRadius: 6,
                padding: "11px",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: "'Rajdhani', sans-serif",
                letterSpacing: 2,
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                textTransform: "uppercase",
                boxShadow: loading ? "none" : `0 0 20px ${theme.accent}40`,
              }}
            >
              {loading ? "AUTHENTICATING..." : "ACCESS SYSTEM"}
            </button>
          </form>

          {/* Footer note */}
          <div style={{
            marginTop: 20,
            textAlign: "center",
            fontSize: 10,
            color: theme.textMuted,
            fontFamily: "'Share Tech Mono', monospace",
            lineHeight: 1.6,
          }}>
            UNAUTHORIZED ACCESS IS A CRIMINAL OFFENCE<br />
            ALL ACTIVITY IS MONITORED AND LOGGED
          </div>
        </div>
      </div>
    </div>
  );
}