import { useState } from "react";
import supabase          from "../supabaseClient";
import { useAuth }       from "../context/AuthContext";
import { useSuspects }   from "../hooks/useSuspects";
import Modal             from "../components/ui/Modal";
import Tag               from "../components/ui/Tag";
import DataTable         from "../components/ui/DataTable";
import PermissionGuard   from "../components/ui/PermissionGuard";
import theme             from "../theme";

const EMPTY_FORM = {
  full_name:           "",
  alias:               "",
  nationality:         "Nigerian",
  gender:              "",
  date_of_birth:       "",
  status:              "suspect",
  risk_level:          "medium",
  last_known_location: "",
  notes:               "",
};

const NETWORK_POINTS = [
  { x: 30, y: 40, color: "#FF3B5C", label: "Suspect A" },
  { x: 55, y: 25, color: "#FF6B35", label: "Suspect B" },
  { x: 70, y: 55, color: "#FF8C00", label: "Suspect C" },
  { x: 45, y: 65, color: "#FFB800", label: "Suspect D" },
  { x: 20, y: 70, color: "#00D4FF", label: "Suspect E" },
];

const NETWORK_LINES = [
  [0, 1], [1, 2], [0, 4], [3, 2],
];

export default function Suspects() {
  const { profile }                        = useAuth();
  const { suspects, loading, error, refetch } = useSuspects();

  const [tab,       setTab]       = useState("list");
  const [search,    setSearch]    = useState("");
  const [showAdd,   setShowAdd]   = useState(false);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const [formError, setFormError] = useState(null);

  // ── Filter ───────────────────────────────────────────────
  const filtered = suspects.filter(s =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.alias?.toLowerCase().includes(search.toLowerCase())   ||
    s.nationality?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Form helpers ─────────────────────────────────────────
  function handleFormChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setFormError(null);
  }

  // ── Create suspect ────────────────────────────────────────
  async function handleCreateSuspect() {
    if (!form.full_name.trim()) {
      setFormError("Full name is required.");
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      const { data: newSuspect, error: insertError } = await supabase
        .from("suspects")
        .insert({
          full_name:           form.full_name.trim(),
          alias:               form.alias.trim()               || null,
          nationality:         form.nationality.trim()         || null,
          gender:              form.gender                     || null,
          date_of_birth:       form.date_of_birth              || null,
          status:              form.status,
          risk_level:          form.risk_level,
          last_known_location: form.last_known_location.trim() || null,
          notes:               form.notes.trim()               || null,
          created_by:          profile?.id                     ?? null,
        })
        .select()
        .single();

      if (insertError) {
        setFormError(insertError.message);
        return;
      }

      // Log to activity log
      await supabase.from("activity_log").insert({
        action:      "suspect_registered",
        entity_type: "suspect",
        entity_id:   newSuspect.id,
        description: `Suspect registered — ${form.full_name.trim()}` +
                     (form.alias ? ` aka "${form.alias.trim()}"` : ""),
        officer_id:  profile?.id ?? null,
      });

      await refetch();
      setShowAdd(false);
      resetForm();

    } catch (err) {
      setFormError("An unexpected error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // ── Derived stats ─────────────────────────────────────────
  const totalWanted    = suspects.filter(s => s.status === "wanted").length;
  const totalSuspect   = suspects.filter(s => s.status === "suspect").length;
  const totalConvicted = suspects.filter(s => s.status === "convicted").length;
  const totalHigh      = suspects.filter(s => s.risk_level === "high").length;

  // ── Render ────────────────────────────────────────────────
  return (
    <div>

      {/* ── New Suspect Modal ── */}
      {showAdd && (
        <Modal
          title="▶ REGISTER SUSPECT / OFFENDER"
          onClose={() => { setShowAdd(false); resetForm(); }}
        >
          {/* Section 1 — Personal Details */}
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.gold,
            letterSpacing: 2,
            marginBottom:  12,
            paddingBottom: 6,
            borderBottom:  `1px solid ${theme.border}`,
          }}>
            SECTION 1 — PERSONAL DETAILS
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Full Name</label>
              <input
                placeholder="Full legal name..."
                value={form.full_name}
                onChange={e => handleFormChange("full_name", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Alias / Nickname</label>
              <input
                placeholder="Known alias..."
                value={form.alias}
                onChange={e => handleFormChange("alias", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row cols-3">
            <div className="form-group">
              <label>Nationality</label>
              <input
                placeholder="Nigerian"
                value={form.nationality}
                onChange={e => handleFormChange("nationality", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select
                value={form.gender}
                onChange={e => handleFormChange("gender", e.target.value)}
              >
                <option value="">— Select —</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={e => handleFormChange("date_of_birth", e.target.value)}
              />
            </div>
          </div>

          {/* Section 2 — Classification */}
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.gold,
            letterSpacing: 2,
            margin:        "16px 0 12px",
            paddingBottom: 6,
            borderBottom:  `1px solid ${theme.border}`,
          }}>
            SECTION 2 — CLASSIFICATION
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Status</label>
              <select
                value={form.status}
                onChange={e => handleFormChange("status", e.target.value)}
              >
                <option value="suspect">Suspect</option>
                <option value="wanted">Wanted</option>
                <option value="convicted">Convicted</option>
                <option value="released">Released</option>
              </select>
            </div>
            <div className="form-group">
              <label>Risk Level</label>
              <select
                value={form.risk_level}
                onChange={e => handleFormChange("risk_level", e.target.value)}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {/* Section 3 — Intelligence */}
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.gold,
            letterSpacing: 2,
            margin:        "16px 0 12px",
            paddingBottom: 6,
            borderBottom:  `1px solid ${theme.border}`,
          }}>
            SECTION 3 — INTELLIGENCE
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Last Known Location</label>
              <input
                placeholder="City, State or specific location..."
                value={form.last_known_location}
                onChange={e => handleFormChange("last_known_location", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Intelligence Notes</label>
              <textarea
                placeholder="Known associates, patterns of movement, modus operandi, physical description..."
                value={form.notes}
                onChange={e => handleFormChange("notes", e.target.value)}
                style={{ minHeight: 100 }}
              />
            </div>
          </div>

          {/* Error */}
          {formError && (
            <div style={{
              background:   `${theme.danger}15`,
              border:       `1px solid ${theme.danger}40`,
              borderRadius: 6,
              padding:      "10px 12px",
              marginBottom: 14,
              fontSize:     12,
              color:        theme.danger,
              fontFamily:   "'Share Tech Mono', monospace",
            }}>
              ⚠ {formError}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button
              className="btn btn-ghost"
              onClick={() => { setShowAdd(false); resetForm(); }}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleCreateSuspect}
              disabled={saving}
            >
              {saving ? "Registering..." : "Register Suspect"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.gold }}>
            SUSPECT & OFFENDER TRACKING
          </div>
          <div className="stat-label" style={{ marginTop: 2 }}>
            {loading
              ? "LOADING..."
              : `${suspects.length} REGISTERED — ${totalWanted} WANTED`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search suspects..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowAdd(true)}
          >
            + Register Suspect
          </button>
        </div>
      </div>

      {/* ── Mini stats ── */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {[
          { l: "Wanted",    v: totalWanted,    c: theme.danger  },
          { l: "Suspect",   v: totalSuspect,   c: theme.warning },
          { l: "Convicted", v: totalConvicted, c: theme.success },
          { l: "High Risk", v: totalHigh,      c: "#FF6B35"     },
        ].map(s => (
          <div
            key={s.l}
            className="stat-card"
            style={{ borderTop: `2px solid ${s.c}` }}
          >
            <div className="stat-label">{s.l}</div>
            <div
              className="stat-value"
              style={{ color: s.c, fontSize: 24 }}
            >
              {loading ? "—" : s.v}
            </div>
          </div>
        ))}
      </div>

      {/* ── Error state ── */}
      {error && (
        <div style={{
          background:   `${theme.danger}15`,
          border:       `1px solid ${theme.danger}40`,
          borderRadius: 8,
          padding:      "14px 16px",
          marginBottom: 16,
          fontSize:     12,
          color:        theme.danger,
          fontFamily:   "'Share Tech Mono', monospace",
        }}>
          ⚠ Error loading suspects: {error}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="tab-row">
        {["list", "network", "timeline"].map(t => (
          <button
            key={t}
            className={`tab-btn${tab === t ? " active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* ── List tab ── */}
      {tab === "list" && (
        <div className="card">
          {loading ? (
            <div style={{
              padding:       40,
              textAlign:     "center",
              fontFamily:    "'Share Tech Mono', monospace",
              fontSize:      12,
              color:         theme.textMuted,
              letterSpacing: 2,
            }}>
              LOADING SUSPECTS...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{
              padding:    40,
              textAlign:  "center",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize:   12,
              color:      theme.textMuted,
            }}>
              {search
                ? "No suspects match your search."
                : "No suspects registered yet."}
            </div>
          ) : (
            <DataTable columns={[
              "Name", "Alias", "Nationality",
              "Status", "Risk", "Cases",
              "Last Seen", "Actions",
            ]}>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                  <td style={{
                    color:      theme.textMuted,
                    fontStyle:  "italic",
                    fontSize:   12,
                  }}>
                    {s.alias ? `"${s.alias}"` : "—"}
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {s.nationality ?? "—"}
                  </td>
                  <td>
                    <Tag status={s.status}>
                      {s.status.toUpperCase()}
                    </Tag>
                  </td>
                  <td>
                    <Tag status={s.risk_level}>
                      {s.risk_level.toUpperCase()}
                    </Tag>
                  </td>
                  <td style={{
                    textAlign:  "center",
                    fontFamily: "'Share Tech Mono', monospace",
                    color:      theme.accent,
                  }}>
                    {s.case_suspects?.length ?? 0}
                  </td>
                  <td style={{ fontSize: 11, color: theme.textDim }}>
                    {s.last_known_location ?? "—"}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: "3px 8px", fontSize: 11 }}
                      >
                        Profile
                      </button>
                      <PermissionGuard
                        roles={["area_controller", "zonal_commander",
                                "national_commander", "administrator"]}
                      >
                        <button
                          className="btn btn-ghost"
                          style={{ padding: "3px 8px", fontSize: 11 }}
                        >
                          Edit
                        </button>
                      </PermissionGuard>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </div>
      )}

      {/* ── Network tab ── */}
      {tab === "network" && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" />
              Suspect Network Map
            </span>
          </div>
          <div className="card-body">
            <div className="map-placeholder">
              <div className="map-grid" />
              <svg style={{
                position:      "absolute",
                inset:         0,
                width:         "100%",
                height:        "100%",
                pointerEvents: "none",
              }}>
                {NETWORK_LINES.map(([a, b], i) => (
                  <line
                    key={i}
                    x1={`${NETWORK_POINTS[a].x}%`}
                    y1={`${NETWORK_POINTS[a].y}%`}
                    x2={`${NETWORK_POINTS[b].x}%`}
                    y2={`${NETWORK_POINTS[b].y}%`}
                    stroke={NETWORK_POINTS[a].color + "60"}
                    strokeWidth={1}
                    strokeDasharray="4 2"
                  />
                ))}
              </svg>
              {NETWORK_POINTS.map((p, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left:     `${p.x}%`,
                    top:      `${p.y}%`,
                  }}
                >
                  <div
                    className="map-point"
                    style={{ background: p.color, color: p.color }}
                  />
                  <div style={{
                    position:        "absolute",
                    top:             14,
                    left:            "50%",
                    transform:       "translateX(-50%)",
                    whiteSpace:      "nowrap",
                    fontSize:        10,
                    color:           theme.textDim,
                    background:      theme.bg + "CC",
                    padding:         "1px 4px",
                    borderRadius:    3,
                  }}>
                    {p.label}
                  </div>
                </div>
              ))}
              <div style={{
                position:   "absolute",
                bottom:     16,
                left:       "50%",
                transform:  "translateX(-50%)",
                fontSize:   11,
                color:      theme.textMuted,
                fontFamily: "'Share Tech Mono', monospace",
                letterSpacing: 1,
              }}>
                NETWORK MAPPING — COMING IN FUTURE UPDATE
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Timeline tab ── */}
      {tab === "timeline" && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.gold }}
              />
              Recent Suspect Activity
            </span>
          </div>
          <div className="card-body">
            {suspects.length === 0 ? (
              <div style={{
                padding:    24,
                textAlign:  "center",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize:   11,
                color:      theme.textMuted,
              }}>
                No suspect activity recorded yet.
              </div>
            ) : (
              suspects.slice(0, 10).map((s, i) => (
                <div key={s.id} className="timeline-item">
                  <div
                    className="timeline-dot"
                    style={{
                      borderColor: s.status === "wanted"
                        ? theme.danger
                        : s.status === "convicted"
                        ? theme.success
                        : theme.warning,
                      background: s.status === "wanted"
                        ? `${theme.danger}20`
                        : s.status === "convicted"
                        ? `${theme.success}20`
                        : `${theme.warning}20`,
                    }}
                  >
                    {s.status === "wanted"    ? "🚨"
                   : s.status === "convicted" ? "⚖️"
                   : s.status === "released"  ? "🔓"
                   : "👤"}
                  </div>
                  <div>
                    <div className="timeline-event">{s.full_name}</div>
                    <div className="timeline-detail">
                      {s.alias ? `aka "${s.alias}" · ` : ""}
                      {s.nationality ?? "Unknown nationality"} ·
                      Risk: {s.risk_level.toUpperCase()} ·
                      Cases: {s.case_suspects?.length ?? 0}
                    </div>
                    <div className="timeline-ts">
                      Registered {new Date(s.created_at)
                        .toLocaleDateString("en-GB", {
                          day: "numeric", month: "short", year: "numeric"
                        })}
                      {s.last_known_location &&
                        ` · Last seen: ${s.last_known_location}`}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}