import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import ncsCrest   from "../assets/ncs-crest.png";
import theme      from "../theme";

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
    if (error) { setError(error.message); setLoading(false); }
    else onSuccess();
  }

  return (
    <div style={{
      height:          "100vh",
      width:           "100vw",
      background:      theme.bg,
      display:         "flex",
      alignItems:      "center",
      justifyContent:  "center",
      position:        "relative",
      overflow:        "hidden",
      fontFamily:      "'Exo 2', sans-serif",
    }}>

      {/* Grid background */}
      <div style={{
        position:        "fixed",
        inset:           0,
        backgroundImage: `
          linear-gradient(rgba(26,122,60,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(26,122,60,0.04) 1px, transparent 1px)
        `,
        backgroundSize:  "40px 40px",
        pointerEvents:   "none",
      }} />

      {/* Scan line */}
      <div style={{
        position:   "fixed",
        top: 0, left: 0, right: 0,
        height:     "2px",
        background: "linear-gradient(90deg, transparent, rgba(26,122,60,0.5), transparent)",
        animation:  "scan 6s linear infinite",
        pointerEvents: "none",
      }} />

      {/* NCS flag stripe — top of screen */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        display:  "flex",
        height:   4,
        zIndex:   20,
      }}>
        <div style={{ flex: 1, background: "#1A5C2A" }} />
        <div style={{ flex: 1, background: "#FFFFFF" }} />
        <div style={{ flex: 1, background: "#808080" }} />
      </div>

      {/* Login card */}
      <div style={{
        width:        420,
        background:   theme.surface,
        border:       `1px solid ${theme.border}`,
        borderRadius: 12,
        overflow:     "hidden",
        boxShadow:    `0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px ${theme.accent}20`,
        position:     "relative",
        zIndex:       10,
      }}>

        {/* Top accent bar — NCS green gradient */}
        <div style={{
          height:     3,
          background: `linear-gradient(90deg, ${theme.ncsGreen}, ${theme.accent}, ${theme.ncsGreen})`,
        }} />

        {/* Header */}
        <div style={{
          padding:      "32px 32px 24px",
          borderBottom: `1px solid ${theme.border}`,
          textAlign:    "center",
        }}>

          {/* NCS Crest */}
          <div style={{
            width:        90,
            height:       90,
            margin:       "0 auto 16px",
            borderRadius: "50%",
            background:   `${theme.ncsGreen}15`,
            border:       `2px solid ${theme.border}`,
            display:      "flex",
            alignItems:   "center",
            justifyContent: "center",
            boxShadow:    `0 0 32px ${theme.ncsGreen}30`,
            padding:      6,
          }}>
            <img
              src={ncsCrest}
              alt="Nigeria Customs Service Crest"
              style={{
                width:     "100%",
                height:    "100%",
                objectFit: "contain",
              }}
            />
          </div>

          {/* Organization name */}
          <div style={{
            fontSize:      10,
            color:         theme.textMuted,
            fontFamily:    "'Share Tech Mono', monospace",
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom:  6,
          }}>
            Federal Republic of Nigeria
          </div>

          <div style={{
            fontFamily:    "'Rajdhani', sans-serif",
            fontSize:      15,
            fontWeight:    700,
            color:         theme.text,
            letterSpacing: 1.5,
            marginBottom:  4,
          }}>
            NIGERIA CUSTOMS SERVICE
          </div>

          <div style={{
            fontFamily:    "'Rajdhani', sans-serif",
            fontSize:      13,
            fontWeight:    600,
            color:         theme.textDim,
            letterSpacing: 1,
            marginBottom:  10,
          }}>
            Police Intelligence Unit
          </div>

          {/* CUPIS title */}
          <div style={{
            fontFamily:    "'Rajdhani', sans-serif",
            fontSize:      28,
            fontWeight:    700,
            color:         theme.accent,
            letterSpacing: 4,
            lineHeight:    1,
            marginBottom:  4,
          }}>
            CUPIS
          </div>

          <div style={{
            fontSize:      10,
            color:         theme.textMuted,
            fontFamily:    "'Share Tech Mono', monospace",
            letterSpacing: 1.5,
            textTransform: "uppercase",
            marginBottom:  10,
          }}>
            Customs Police Intelligence System
          </div>

          {/* System online pill */}
          <div style={{
            display:      "inline-flex",
            alignItems:   "center",
            gap:          5,
            fontSize:     9,
            fontFamily:   "'Share Tech Mono', monospace",
            color:        theme.success,
            background:   `${theme.success}15`,
            border:       `1px solid ${theme.success}30`,
            padding:      "2px 10px",
            borderRadius: 10,
            letterSpacing: 1,
          }}>
            <div style={{
              width:     5,
              height:    5,
              borderRadius: "50%",
              background: theme.success,
              animation:  "pulse 2s ease-in-out infinite",
            }} />
            SYSTEM ONLINE
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: "28px 32px 32px" }}>
          <div style={{
            fontSize:   13,
            fontWeight: 600,
            color:      theme.textDim,
            marginBottom: 20,
            textAlign:  "center",
            letterSpacing: 0.5,
          }}>
            Authorized Personnel Only
          </div>

          <form onSubmit={handleLogin}>
            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{
                display:       "block",
                fontSize:      10,
                color:         theme.textMuted,
                fontFamily:    "'Share Tech Mono', monospace",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom:  6,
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
                  width:      "100%",
                  background: theme.surfaceAlt,
                  border:     `1px solid ${theme.border}`,
                  borderRadius: 6,
                  color:      theme.text,
                  fontSize:   13,
                  padding:    "10px 12px",
                  fontFamily: "'Exo 2', sans-serif",
                  outline:    "none",
                  transition: "border-color 0.2s",
                  boxSizing:  "border-box",
                }}
                onFocus={e => e.target.style.borderColor = `${theme.accent}70`}
                onBlur={e  => e.target.style.borderColor = theme.border}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 20 }}>
              <label style={{
                display:       "block",
                fontSize:      10,
                color:         theme.textMuted,
                fontFamily:    "'Share Tech Mono', monospace",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom:  6,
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
                  width:      "100%",
                  background: theme.surfaceAlt,
                  border:     `1px solid ${theme.border}`,
                  borderRadius: 6,
                  color:      theme.text,
                  fontSize:   13,
                  padding:    "10px 12px",
                  fontFamily: "'Exo 2', sans-serif",
                  outline:    "none",
                  transition: "border-color 0.2s",
                  boxSizing:  "border-box",
                }}
                onFocus={e => e.target.style.borderColor = `${theme.accent}70`}
                onBlur={e  => e.target.style.borderColor = theme.border}
              />
            </div>

            {/* Error */}
            {error && (
              <div style={{
                background:   `${theme.danger}15`,
                border:       `1px solid ${theme.danger}40`,
                borderRadius: 6,
                padding:      "10px 12px",
                marginBottom: 16,
                fontSize:     12,
                color:        theme.danger,
                fontFamily:   "'Share Tech Mono', monospace",
              }}>
                ⚠ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width:        "100%",
                background:   loading ? theme.accentDim : theme.accent,
                color:        "#FFFFFF",
                border:       "none",
                borderRadius: 6,
                padding:      "11px",
                fontSize:     13,
                fontWeight:   700,
                fontFamily:   "'Rajdhani', sans-serif",
                letterSpacing: 2,
                cursor:       loading ? "not-allowed" : "pointer",
                transition:   "all 0.2s",
                textTransform: "uppercase",
                boxShadow:    loading ? "none" : `0 0 20px ${theme.accent}40`,
              }}
            >
              {loading ? "AUTHENTICATING..." : "ACCESS SYSTEM"}
            </button>
          </form>

          {/* NCS motto */}
          <div style={{
            marginTop:  16,
            textAlign:  "center",
            fontSize:   10,
            color:      theme.ncsGold,
            fontFamily: "'Share Tech Mono', monospace",
            letterSpacing: 2,
            textTransform: "uppercase",
          }}>
            Justice and Honesty
          </div>

          {/* Warning */}
          <div style={{
            marginTop:  10,
            textAlign:  "center",
            fontSize:   9,
            color:      theme.textMuted,
            fontFamily: "'Share Tech Mono', monospace",
            lineHeight: 1.6,
            letterSpacing: 0.5,
          }}>
            UNAUTHORIZED ACCESS IS A CRIMINAL OFFENCE<br />
            ALL ACTIVITY IS MONITORED AND LOGGED
          </div>
        </div>
      </div>
    </div>
  );
}