import { useState, useEffect } from "react";
import supabase        from "../supabaseClient";
import { useAuth }     from "../context/AuthContext";
import { createUser }  from "../utils/createUser";
import { useEntryPoints } from "../hooks/useEntryPoints";
import Modal           from "../components/ui/Modal";
import Tag             from "../components/ui/Tag";
import DataTable       from "../components/ui/DataTable";
import theme           from "../theme";

const RANKS = [
  "Comptroller General",
  "Deputy Comptroller General",
  "Assistant Comptroller General",
  "Comptroller",
  "Deputy Comptroller",
  "Assistant Comptroller",
  "Superintendent",
  "Deputy Superintendent",
  "Assistant Superintendent",
  "Inspector",
  "Assistant Inspector",
  "Customs Officer",
];

const UNITS = [
  "Intelligence",
  "Narcotics",
  "Arms & Ammunition",
  "Human Trafficking",
  "Contraband",
  "Financial Crimes",
  "Petroleum Resources",
  "Counterfeit Goods",
  "Command",
  "Administration",
];

const ROLE_CONFIG = {
  field_officer:      { label: "Field Officer",      color: theme.accent   },
  area_controller:    { label: "Area Controller",    color: theme.success  },
  zonal_commander:    { label: "Zonal Commander",    color: theme.gold     },
  national_commander: { label: "National Commander", color: "#FF6B35"      },
  administrator:      { label: "Administrator",      color: theme.danger   },
};

const EMPTY_FORM = {
  full_name:                   "",
  rank:                        "",
  unit:                        "",
  badge_number:                "",
  avatar_initials:             "",
  email:                       "",
  password:                    "",
  confirm_password:            "",
  role:                        "field_officer",
  zone_id:                     "",
  area_command:                "",
  current_zone_id:             "",
  current_deployment_location: "",
};

export default function UserManagement() {
  const { profile }          = useAuth();
  const { zones }            = useEntryPoints();

  const [users,     setUsers]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showNew,   setShowNew]   = useState(false);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const [formError, setFormError] = useState(null);
  const [success,   setSuccess]   = useState(null);
  const [search,    setSearch]    = useState("");

  // ── Fetch all users ──────────────────────────────────────
  async function fetchUsers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("user_profiles")
      .select(`
        id,
        role,
        is_active,
        area_command,
        created_at,
        zones (
          id,
          name
        ),
        officers (
          id,
          full_name,
          rank,
          unit,
          badge_number,
          avatar_initials,
          status,
          current_deployment_location,
          current_zone:zones (
            id,
            name
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (!error) setUsers(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  // ── Form helpers ─────────────────────────────────────────
  function handleFormChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));

    // Auto-generate avatar initials from full name
    if (field === "full_name") {
      const parts    = value.trim().split(" ").filter(Boolean);
      const initials = parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : parts[0]?.[0]?.toUpperCase() ?? "";
      setForm(prev => ({ ...prev, full_name: value, avatar_initials: initials }));
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setSuccess(null);
  }

  // ── Create user ──────────────────────────────────────────
  async function handleCreateUser() {
    // Validations
    if (!form.full_name.trim()) {
      setFormError("Full name is required."); return;
    }
    if (!form.rank) {
      setFormError("Rank is required."); return;
    }
    if (!form.unit) {
      setFormError("Unit is required."); return;
    }
    if (!form.badge_number.trim()) {
      setFormError("Badge number is required."); return;
    }
    if (!form.email.trim()) {
      setFormError("Service email is required."); return;
    }
    if (!form.password) {
      setFormError("Password is required."); return;
    }
    if (form.password.length < 8) {
      setFormError("Password must be at least 8 characters."); return;
    }
    if (form.password !== form.confirm_password) {
      setFormError("Passwords do not match."); return;
    }
    if (
      ["area_controller", "zonal_commander"].includes(form.role) &&
      !form.zone_id
    ) {
      setFormError("Zone is required for this role."); return;
    }

    setSaving(true);
    setFormError(null);

    const { success, error } = await createUser({
      email:                       form.email.trim(),
      password:                    form.password,
      role:                        form.role,
      full_name:                   form.full_name.trim(),
      rank:                        form.rank,
      unit:                        form.unit,
      badge_number:                form.badge_number.trim(),
      avatar_initials:             form.avatar_initials,
      zone_id:                     form.zone_id        || null,
      area_command:                form.area_command   || null,
      current_zone_id:             form.current_zone_id || null,
      current_deployment_location: form.current_deployment_location || null,
    });

    if (error) {
      setFormError(error);
      setSaving(false);
      return;
    }

    await fetchUsers();
    setSuccess(`${form.rank} ${form.full_name} has been successfully registered in CUPIS.`);
    setSaving(false);
    setShowNew(false);
    resetForm();
  }

  // ── Toggle user active status ────────────────────────────
  async function toggleUserStatus(userId, currentStatus) {
    await supabase
      .from("user_profiles")
      .update({ is_active: !currentStatus })
      .eq("id", userId);

    await fetchUsers();
  }

  // ── Filter ───────────────────────────────────────────────
  const filtered = users.filter(u =>
    u.officers?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.officers?.badge_number?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase()) ||
    u.zones?.name?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Derived stats ─────────────────────────────────────────
  const totalActive   = users.filter(u => u.is_active).length;
  const totalInactive = users.filter(u => !u.is_active).length;

  // ── Render ────────────────────────────────────────────────
  return (
    <div>

      {/* ── New User Modal ── */}
      {showNew && (
        <Modal
          title="▶ REGISTER NEW OFFICER / USER"
          onClose={() => { setShowNew(false); resetForm(); }}
        >
          {/* Section 1 — Officer Details */}
          <div style={{
            fontSize:     10,
            fontFamily:   "'Share Tech Mono', monospace",
            color:        theme.accent,
            letterSpacing: 2,
            marginBottom: 12,
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 1 — OFFICER DETAILS
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                placeholder="Full legal name..."
                value={form.full_name}
                onChange={e => handleFormChange("full_name", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Rank</label>
              <select
                value={form.rank}
                onChange={e => handleFormChange("rank", e.target.value)}
              >
                <option value="">— Select rank —</option>
                {RANKS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Unit</label>
              <select
                value={form.unit}
                onChange={e => handleFormChange("unit", e.target.value)}
              >
                <option value="">— Select unit —</option>
                {UNITS.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Badge Number</label>
              <input
                placeholder="e.g. NCS/2024/001"
                value={form.badge_number}
                onChange={e => handleFormChange("badge_number", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Avatar Initials</label>
              <input
                placeholder="Auto-generated"
                value={form.avatar_initials}
                onChange={e => handleFormChange("avatar_initials", e.target.value)}
                maxLength={2}
              />
            </div>
          </div>

          {/* Section 2 — System Access */}
          <div style={{
            fontSize:     10,
            fontFamily:   "'Share Tech Mono', monospace",
            color:        theme.accent,
            letterSpacing: 2,
            margin:       "16px 0 12px",
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 2 — SYSTEM ACCESS
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Service Email</label>
              <input
                type="email"
                placeholder="officer@customs.gov.ng"
                value={form.email}
                onChange={e => handleFormChange("email", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={e => handleFormChange("password", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Repeat password"
                value={form.confirm_password}
                onChange={e => handleFormChange("confirm_password", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>System Role</label>
              <select
                value={form.role}
                onChange={e => handleFormChange("role", e.target.value)}
              >
                {Object.entries(ROLE_CONFIG).map(([value, config]) => (
                  <option key={value} value={value}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Zone — required for zone-restricted roles */}
          {["area_controller", "zonal_commander"].includes(form.role) && (
            <div className="form-row cols-2">
              <div className="form-group">
                <label>Assigned Zone</label>
                <select
                  value={form.zone_id}
                  onChange={e => handleFormChange("zone_id", e.target.value)}
                >
                  <option value="">— Select zone —</option>
                  {zones.map(z => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {z.headquarters}
                    </option>
                  ))}
                </select>
              </div>
              {form.role === "area_controller" && (
                <div className="form-group">
                  <label>Area Command</label>
                  <input
                    placeholder="e.g. Apapa Area Command"
                    value={form.area_command}
                    onChange={e => handleFormChange("area_command", e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          {/* Section 3 — Deployment */}
          <div style={{
            fontSize:     10,
            fontFamily:   "'Share Tech Mono', monospace",
            color:        theme.accent,
            letterSpacing: 2,
            margin:       "16px 0 12px",
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 3 — INITIAL DEPLOYMENT
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Deployment Zone</label>
              <select
                value={form.current_zone_id}
                onChange={e => handleFormChange("current_zone_id", e.target.value)}
              >
                <option value="">— Select zone —</option>
                {zones.map(z => (
                  <option key={z.id} value={z.id}>
                    {z.name} — {z.headquarters}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Deployment Location</label>
              <input
                placeholder="e.g. Apapa Port Command"
                value={form.current_deployment_location}
                onChange={e => handleFormChange(
                  "current_deployment_location", e.target.value
                )}
              />
            </div>
          </div>

          {/* Role info box */}
          <div style={{
            background:   `${theme.accent}10`,
            border:       `1px solid ${theme.accent}30`,
            borderRadius: 6,
            padding:      "10px 12px",
            marginBottom: 14,
            fontSize:     11,
            color:        theme.accent,
            fontFamily:   "'Share Tech Mono', monospace",
          }}>
            ℹ {form.role === "field_officer" &&
              "Field Officers can create cases, log evidence and register suspects within their deployment zone."}
            {form.role === "area_controller" &&
              "Area Controllers can assign cases and manage officers within their area command."}
            {form.role === "zonal_commander" &&
              "Zonal Commanders have full visibility and management of their entire zone."}
            {form.role === "national_commander" &&
              "National Commanders have read visibility across all four zones."}
            {form.role === "administrator" &&
              "Administrators have full unrestricted system access including user management."}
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
              onClick={() => { setShowNew(false); resetForm(); }}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleCreateUser}
              disabled={saving}
            >
              {saving ? "Registering..." : "Register Officer"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.danger }}>
            USER MANAGEMENT
          </div>
          <div className="stat-label" style={{ marginTop: 2 }}>
            {loading
              ? "LOADING..."
              : `${users.length} REGISTERED USERS — ${totalActive} ACTIVE`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search users..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowNew(true)}
          >
            + Register Officer
          </button>
        </div>
      </div>

      {/* ── Success message ── */}
      {success && (
        <div style={{
          background:   `${theme.success}15`,
          border:       `1px solid ${theme.success}40`,
          borderRadius: 8,
          padding:      "14px 16px",
          marginBottom: 16,
          fontSize:     12,
          color:        theme.success,
          fontFamily:   "'Share Tech Mono', monospace",
          display:      "flex",
          justifyContent: "space-between",
          alignItems:   "center",
        }}>
          ✅ {success}
          <button
            onClick={() => setSuccess(null)}
            style={{
              background: "none",
              border:     "none",
              color:      theme.success,
              cursor:     "pointer",
              fontSize:   14,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Mini stats ── */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
        {Object.entries(ROLE_CONFIG).map(([role, config]) => (
          <div
            key={role}
            className="stat-card"
            style={{ borderTop: `2px solid ${config.color}` }}
          >
            <div className="stat-label">{config.label}</div>
            <div
              className="stat-value"
              style={{ color: config.color, fontSize: 24 }}
            >
              {loading ? "—" : users.filter(u => u.role === role).length}
            </div>
          </div>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="card">
        {loading ? (
          <div style={{
            padding:    40,
            textAlign:  "center",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize:   12,
            color:      theme.textMuted,
            letterSpacing: 2,
          }}>
            LOADING USERS...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{
            padding:    40,
            textAlign:  "center",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize:   12,
            color:      theme.textMuted,
          }}>
            {search ? "No users match your search." : "No users found."}
          </div>
        ) : (
          <DataTable columns={[
            "Officer", "Badge No.", "Rank", "Unit",
            "Role", "Zone", "Deployment", "Status", "Actions",
          ]}>
            {filtered.map(u => (
              <tr key={u.id}>
                {/* Avatar + Name */}
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width:          32,
                      height:         32,
                      borderRadius:   "50%",
                      background:     `${ROLE_CONFIG[u.role]?.color}30`,
                      display:        "flex",
                      alignItems:     "center",
                      justifyContent: "center",
                      fontFamily:     "'Rajdhani', sans-serif",
                      fontWeight:     700,
                      fontSize:       12,
                      color:          ROLE_CONFIG[u.role]?.color,
                      flexShrink:     0,
                    }}>
                      {u.officers?.avatar_initials ?? "??"}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 12 }}>
                      {u.officers?.full_name ?? "Unknown"}
                    </span>
                  </div>
                </td>

                <td>
                  <span className="mono">
                    {u.officers?.badge_number ?? "—"}
                  </span>
                </td>

                <td style={{ fontSize: 12 }}>
                  {u.officers?.rank ?? "—"}
                </td>

                <td style={{ fontSize: 11, color: theme.textDim }}>
                  {u.officers?.unit ?? "—"}
                </td>

                <td>
                  <span style={{
                    display:      "inline-flex",
                    alignItems:   "center",
                    gap:          4,
                    padding:      "2px 8px",
                    borderRadius: 4,
                    fontSize:     10,
                    fontFamily:   "'Share Tech Mono', monospace",
                    background:   `${ROLE_CONFIG[u.role]?.color}15`,
                    color:        ROLE_CONFIG[u.role]?.color,
                    border:       `1px solid ${ROLE_CONFIG[u.role]?.color}30`,
                    whiteSpace:   "nowrap",
                  }}>
                    {ROLE_CONFIG[u.role]?.label ?? u.role}
                  </span>
                </td>

                <td style={{ fontSize: 11, color: theme.textDim }}>
                  {u.zones?.name
                    ?? u.officers?.current_zone?.name
                    ?? <span style={{ color: theme.textMuted }}>—</span>}
                </td>

                <td style={{ fontSize: 11, color: theme.textDim }}>
                  {u.officers?.current_deployment_location
                    ?? <span style={{ color: theme.textMuted }}>—</span>}
                </td>

                <td>
                  <Tag status={u.is_active ? "active" : "closed"}>
                    {u.is_active ? "ACTIVE" : "INACTIVE"}
                  </Tag>
                </td>

                <td>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: "3px 8px", fontSize: 11 }}
                    >
                      Edit
                    </button>
                    <button
                      className={`btn ${u.is_active ? "btn-danger" : "btn-ghost"}`}
                      style={{ padding: "3px 8px", fontSize: 11 }}
                      onClick={() => toggleUserStatus(u.id, u.is_active)}
                    >
                      {u.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </div>
    </div>
  );
}