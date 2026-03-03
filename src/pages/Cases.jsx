import { useState, useRef } from "react";
import supabase                  from "../supabaseClient";
import { useAuth }               from "../context/AuthContext";
import { useCases }              from "../hooks/useCases";
import { generateCaseNumber }    from "../utils/generateCaseNumber";
import { uploadMultipleMedia }   from "../utils/uploadIncidentMedia";
import { useEntryPoints } from "../hooks/useEntryPoints";
import AssignCaseModal from "../components/ui/AssignCaseModal";

import Modal           from "../components/ui/Modal";
import PriorityDots    from "../components/ui/PriorityDots";
import Tag             from "../components/ui/Tag";
import DataTable       from "../components/ui/DataTable";
import PermissionGuard from "../components/ui/PermissionGuard";
import theme           from "../theme";

const COLUMNS = [
  "Case No.", "Title", "Type", "Status",
  "Priority", "Assigned To", "Entry Point",
  "Seizure Value", "Date", "Actions",
];

const SUPPORTING_UNITS = [
  "Nigeria Police Force (NPF)",
  "National Drug Law Enforcement Agency (NDLEA)",
  "Nigeria Port Authority (NPA)",
  "Department of State Services (DSS)",
  "Nigerian Navy",
  "Nigerian Army",
  "Economic and Financial Crimes Commission (EFCC)",
  "NAFDAC",
  "Nigerian Immigration Service (NIS)",
  "Other NCS Unit",
];

const EMPTY_FORM = {
  title:              "",
  type:               "narcotics",
  priority:           "medium",
  incident_date:      "",
  incident_time:      "",
  incident_location:  "",
  entry_point_id:     "",
  entry_point:        "",
  entry_point_custom: "",
  zone_id:            "",
  conveyance_type:    "",
  conveyance_details: "",
  suspect_count:      "",
  supporting_units:   [],
  narrative:          "",
  seizure_value:      "",
  media_files:        [],
};

export default function Cases() {
  const { profile, isFieldOfficer } = useAuth();
  const { cases, loading, error, refetch } = useCases();
  const {
    grouped,
    zones,
    loading: epLoading,
    getZoneForEntryPoint,
  } = useEntryPoints();
  
  const [search,    setSearch]    = useState("");
  const [showNew,   setShowNew]   = useState(false);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const [formError, setFormError] = useState(null);
  const [assignCase, setAssignCase] = useState(null);
  const [mediaPreview, setMediaPreview] = useState([]);
  const fileInputRef = useRef(null);

  // ── Filter ───────────────────────────────────────────────
  const filtered = cases.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase())       ||
    c.case_number.toLowerCase().includes(search.toLowerCase()) ||
    c.type.toLowerCase().includes(search.toLowerCase())
  );

  // ── Form helpers ─────────────────────────────────────────
  function handleFormChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }
  function handleEntryPointChange(entryPointId) {
  handleFormChange("entry_point_id", entryPointId);
  handleFormChange("entry_point_custom", "");

  // Auto-populate the zone based on the selected entry point
  if (entryPointId && entryPointId !== "other") {
    const zone = getZoneForEntryPoint(entryPointId);
    if (zone) {
      handleFormChange("zone_id", zone.id);
    }
  } else {
    // If Other is selected, clear the zone so officer picks manually
    handleFormChange("zone_id", "");
  }
}

  function toggleSupportingUnit(unit) {
    setForm(prev => ({
      ...prev,
      supporting_units: prev.supporting_units.includes(unit)
        ? prev.supporting_units.filter(u => u !== unit)
        : [...prev.supporting_units, unit],
    }));
  }

  function handleMediaSelect(e) {
    const files = Array.from(e.target.files);
    setForm(prev => ({ ...prev, media_files: files }));

    // Generate previews
    const previews = files.map(file => ({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2),
      type: file.type.startsWith("image/") ? "image"
          : file.type.startsWith("video/") ? "video"
          : "audio",
      url: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
    }));
    setMediaPreview(previews);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setMediaPreview([]);    
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ── Create case ──────────────────────────────────────────
  async function handleCreateCase() {
    if (!form.title.trim()) {
      setFormError("Case title is required.");
      return;
    }
    if (!form.incident_date) {
      setFormError("Date of incident is required.");
      return;
    }
    if (!form.incident_location.trim()) {
      setFormError("Location of incident is required.");
      return;
    }
    if (form.entry_point_id === "other" && !form.zone_id) {
  setFormError("Please select a zone for this entry point.");
  return;
}

    setSaving(true);
    setFormError(null);

    try {
      const caseNumber = await generateCaseNumber();

      // Combine date and time into a single timestamp
      const incidentDateTime = form.incident_time
        ? new Date(`${form.incident_date}T${form.incident_time}`)
        : new Date(`${form.incident_date}T00:00:00`);

      const { data: newCase, error: insertError } = await supabase
        .from("cases")
        .insert({
          case_number:        caseNumber,
          title:              form.title.trim(),
          type:               form.type,
          priority:           isFieldOfficer ? "medium" : form.priority,
          status:             "pending",
          incident_date:      incidentDateTime.toISOString(),
          incident_location:  form.incident_location.trim(),
          entry_point_id: form.entry_point_id === "other"
  ? null
  : form.entry_point_id || null,
entry_point: form.entry_point_id === "other"
  ? form.entry_point_custom.trim() || null
  : null,
zone_id: form.zone_id || null,
          conveyance_type:    form.conveyance_type || null,
          conveyance_details: form.conveyance_details.trim() || null,
          suspect_count:      parseInt(form.suspect_count) || 0,
          supporting_units:   form.supporting_units,
          narrative:          form.narrative.trim() || null,
          seizure_value:      isFieldOfficer ? 0 : parseFloat(form.seizure_value) || 0,
          created_by:         profile?.id ?? null,
        })
        .select()
        .single();

      if (insertError) {
        setFormError(insertError.message);
        return;
      }

      // Upload media files if any were selected
      if (form.media_files.length > 0) {
        const { errors: mediaErrors } = await uploadMultipleMedia(
          form.media_files,
          newCase.id,
          profile?.id
        );

        if (mediaErrors.length > 0) {
          setFormError(`Case created but some media failed to upload: ${mediaErrors.join(", ")}`);
        }
      }

      // Log to activity log
      await supabase.from("activity_log").insert({
        action:      "case_created",
        entity_type: "case",
        entity_id:   newCase.id,
        description: `Case ${caseNumber} — "${form.title.trim()}" was created`,
        officer_id:  profile?.id ?? null,
      });

      await refetch();
      setShowNew(false);
      resetForm();

    } catch (err) {
      setFormError("An unexpected error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // ── Derived stats ─────────────────────────────────────────
  const totalActive  = cases.filter(c => c.status === "active").length;
  const totalPending = cases.filter(c => c.status === "pending").length;
  const totalClosed  = cases.filter(c => c.status === "closed").length;
  const totalHigh    = cases.filter(c => c.priority === "high").length;

  // ── Render ────────────────────────────────────────────────
  return (
    <div>
      
      {/* ── New Case Modal ── */}
      {assignCase && (
        <AssignCaseModal
         caseItem={assignCase}
         onClose={() => setAssignCase(null)}
         onSuccess={refetch}
  />
)}
      {showNew && (
        <Modal
          title="▶ NEW CASE — INCIDENT REPORT"
          onClose={() => { setShowNew(false); resetForm(); }}
        >
          {/* Section: Incident Details */}
          <div style={{
            fontSize: 10,
            fontFamily: "'Share Tech Mono', monospace",
            color: theme.accent,
            letterSpacing: 2,
            marginBottom: 12,
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 1 — INCIDENT DETAILS
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Case Type</label>
              <select
                value={form.type}
                onChange={e => handleFormChange("type", e.target.value)}
              >
                <option value="narcotics">Narcotics</option>
                <option value="contraband">Contraband</option>
                <option value="financial">Financial Crime</option>
                <option value="weapons">Weapons & Ammunition</option>
                <option value="human_trafficking">Human Trafficking</option>
                <option value="resources">Petroleum Resources</option>
                <option value="counterfeit">Counterfeit Goods</option>
              </select>
            </div>

            <PermissionGuard
              roles={["commander", "administrator"]}
              fallback={<div />}
            >
              <div className="form-group">
                <label>Priority</label>
                <select
                  value={form.priority}
                  onChange={e => handleFormChange("priority", e.target.value)}
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </PermissionGuard>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Case Title</label>
              <input
                placeholder="Enter a clear, descriptive case title..."
                value={form.title}
                onChange={e => handleFormChange("title", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Date of Incident</label>
              <input
                type="date"
                value={form.incident_date}
                onChange={e => handleFormChange("incident_date", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Time of Incident</label>
              <input
                type="time"
                value={form.incident_time}
                onChange={e => handleFormChange("incident_time", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Location of Incident</label>
              <input
                placeholder="Exact location where the incident occurred..."
                value={form.incident_location}
                onChange={e => handleFormChange("incident_location", e.target.value)}
              />
            </div>
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
  <label>Port / Border Entry Point</label>
  <select
    value={form.entry_point_id}
    onChange={e => handleEntryPointChange(e.target.value)}
    disabled={epLoading}
  >
    <option value="">— Select entry point —</option>

    {grouped.seaport.length > 0 && (
      <optgroup label="Seaports">
        {grouped.seaport.map(ep => (
          <option key={ep.id} value={ep.id}>
            {ep.name} · {ep.zones?.name}
          </option>
        ))}
      </optgroup>
    )}

    {grouped.land_border.length > 0 && (
      <optgroup label="Land Borders">
        {grouped.land_border.map(ep => (
          <option key={ep.id} value={ep.id}>
            {ep.name} · {ep.zones?.name}
          </option>
        ))}
      </optgroup>
    )}

    {grouped.airport.length > 0 && (
      <optgroup label="Airports">
        {grouped.airport.map(ep => (
          <option key={ep.id} value={ep.id}>
            {ep.name} · {ep.zones?.name}
          </option>
        ))}
      </optgroup>
    )}

    <optgroup label="Other">
      <option value="other">Other — specify below</option>
    </optgroup>
  </select>

  {/* Free text shown only when Other is selected */}
  {form.entry_point_id === "other" && (
    <input
      style={{ marginTop: 8 }}
      placeholder="Specify the entry point..."
      value={form.entry_point_custom}
      onChange={e => handleFormChange("entry_point_custom", e.target.value)}
    />
  )}
</div>
{form.entry_point_id === "other" && (
  <div className="form-group" style={{ marginTop: 8 }}>
    <label>Zone</label>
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
)}
            <div className="form-group">
              <label>Initial Suspect Count</label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={form.suspect_count}
                onChange={e => handleFormChange("suspect_count", e.target.value)}
              />
            </div>
          </div>

          {/* Section: Conveyance */}
          <div style={{
            fontSize: 10,
            fontFamily: "'Share Tech Mono', monospace",
            color: theme.accent,
            letterSpacing: 2,
            margin: "16px 0 12px",
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 2 — MEANS OF CONVEYANCE
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Conveyance Type</label>
              <select
                value={form.conveyance_type}
                onChange={e => handleFormChange("conveyance_type", e.target.value)}
              >
                <option value="">— Select type —</option>
                <option value="vessel">Vessel / Ship</option>
                <option value="vehicle">Road Vehicle</option>
                <option value="aircraft">Aircraft</option>
                <option value="on_person">On Person / Concealed</option>
                <option value="postal">Postal / Courier</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Vessel / Vehicle Details</label>
              <input
                placeholder="Name, reg. number, flag, etc."
                value={form.conveyance_details}
                onChange={e => handleFormChange("conveyance_details", e.target.value)}
              />
            </div>
          </div>

          {/* Section: Supporting Units */}
          <div style={{
            fontSize: 10,
            fontFamily: "'Share Tech Mono', monospace",
            color: theme.accent,
            letterSpacing: 2,
            margin: "16px 0 12px",
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 3 — SUPPORTING UNITS PRESENT
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 6,
            marginBottom: 14,
          }}>
            {SUPPORTING_UNITS.map(unit => (
              <label
                key={unit}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 10px",
                  background: form.supporting_units.includes(unit)
                    ? `${theme.accent}15`
                    : theme.surfaceAlt,
                  border: `1px solid ${form.supporting_units.includes(unit)
                    ? `${theme.accent}40`
                    : theme.border}`,
                  borderRadius: 5,
                  cursor: "pointer",
                  fontSize: 11,
                  color: form.supporting_units.includes(unit)
                    ? theme.accent
                    : theme.textDim,
                  transition: "all 0.2s",
                  userSelect: "none",
                }}
                onClick={() => toggleSupportingUnit(unit)}
              >
                <div style={{
                  width: 14, height: 14,
                  border: `1.5px solid ${form.supporting_units.includes(unit)
                    ? theme.accent
                    : theme.textMuted}`,
                  borderRadius: 3,
                  background: form.supporting_units.includes(unit)
                    ? theme.accent
                    : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  fontSize: 9,
                  color: theme.bg,
                }}>
                  {form.supporting_units.includes(unit) && "✓"}
                </div>
                {unit}
              </label>
            ))}
          </div>

          {/* Section: Narrative */}
          <div style={{
            fontSize: 10,
            fontFamily: "'Share Tech Mono', monospace",
            color: theme.accent,
            letterSpacing: 2,
            margin: "16px 0 12px",
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION 4 — NARRATIVE REPORT
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Officer's Account of Events</label>
              <textarea
                placeholder="Provide a detailed, chronological account of events as they occurred. Include what was observed, actions taken, and any other relevant details..."
                value={form.narrative}
                onChange={e => handleFormChange("narrative", e.target.value)}
                style={{ minHeight: 120 }}
              />
            </div>
          </div>

          {/* Commander-only fields */}
          <PermissionGuard roles={["commander", "administrator"]}>
            <div style={{
              fontSize: 10,
              fontFamily: "'Share Tech Mono', monospace",
              color: theme.gold,
              letterSpacing: 2,
              margin: "16px 0 12px",
              paddingBottom: 6,
              borderBottom: `1px solid ${theme.border}`,
            }}>
              SECTION 5 — COMMANDER ASSESSMENT
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Estimated Seizure Value (₦)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={form.seizure_value}
                  onChange={e => handleFormChange("seizure_value", e.target.value)}
                />
              </div>
            </div>
          </PermissionGuard>

          {/* Section: Incident Media */}
          <div style={{
            fontSize: 10,
            fontFamily: "'Share Tech Mono', monospace",
            color: theme.accent,
            letterSpacing: 2,
            margin: "16px 0 12px",
            paddingBottom: 6,
            borderBottom: `1px solid ${theme.border}`,
          }}>
            SECTION {isFieldOfficer ? "5" : "6"} — INCIDENT MEDIA
          </div>

          <div
            style={{
              border: `2px dashed ${theme.border}`,
              borderRadius: 8,
              padding: "20px",
              textAlign: "center",
              cursor: "pointer",
              transition: "border-color 0.2s",
              marginBottom: 12,
            }}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              handleMediaSelect({ target: { files: e.dataTransfer.files } });
            }}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>📎</div>
            <div style={{ fontSize: 12, color: theme.textDim, marginBottom: 4 }}>
              Click to attach or drag and drop files here
            </div>
            <div style={{
              fontSize: 10,
              color: theme.textMuted,
              fontFamily: "'Share Tech Mono', monospace",
            }}>
              IMAGES · VIDEOS · AUDIO &nbsp;|&nbsp; MAX 50MB PER FILE
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*,audio/*"
              style={{ display: "none" }}
              onChange={handleMediaSelect}
            />
          </div>

          {/* Media previews */}
          {mediaPreview.length > 0 && (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 8,
              marginBottom: 14,
            }}>
              {mediaPreview.map((file, i) => (
                <div
                  key={i}
                  style={{
                    background: theme.surfaceAlt,
                    border: `1px solid ${theme.border}`,
                    borderRadius: 6,
                    padding: 8,
                    fontSize: 11,
                  }}
                >
                  {file.url ? (
                    <img
                      src={file.url}
                      alt={file.name}
                      style={{
                        width: "100%",
                        height: 70,
                        objectFit: "cover",
                        borderRadius: 4,
                        marginBottom: 6,
                      }}
                    />
                  ) : (
                    <div style={{
                      height: 70,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 28,
                      marginBottom: 6,
                    }}>
                      {file.type === "video" ? "🎥" : "🔊"}
                    </div>
                  )}
                  <div style={{
                    color: theme.textDim,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {file.name}
                  </div>
                  <div style={{
                    color: theme.textMuted,
                    fontSize: 10,
                    fontFamily: "'Share Tech Mono', monospace",
                  }}>
                    {file.size} MB
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Status note */}
          <div style={{
            background: `${theme.gold}10`,
            border: `1px solid ${theme.gold}30`,
            borderRadius: 6,
            padding: "10px 12px",
            marginBottom: 14,
            fontSize: 11,
            color: theme.gold,
            fontFamily: "'Share Tech Mono', monospace",
          }}>
            ℹ Case will be created with PENDING status. A Commander will review and assign it to an investigating officer.
          </div>

          {/* Error */}
          {formError && (
            <div style={{
              background: `${theme.danger}15`,
              border: `1px solid ${theme.danger}40`,
              borderRadius: 6,
              padding: "10px 12px",
              marginBottom: 14,
              fontSize: 12,
              color: theme.danger,
              fontFamily: "'Share Tech Mono', monospace",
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
              onClick={handleCreateCase}
              disabled={saving}
            >
              {saving ? "Submitting..." : "Submit Incident Report"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.accent }}>
            CASE MANAGEMENT
          </div>
          <div className="stat-label" style={{ marginTop: 2 }}>
            {loading
              ? "LOADING..."
              : `${cases.length} TOTAL CASES — ${totalActive} ACTIVE`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search cases..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <PermissionGuard roles={["commander", "administrator"]}>
            <button className="btn btn-ghost">Export</button>
          </PermissionGuard>
          <button className="btn btn-primary" onClick={() => setShowNew(true)}>
            + New Case
          </button>
        </div>
      </div>

      {/* ── Mini stats ── */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {[
          { l: "Active",        v: totalActive,  c: theme.success   },
          { l: "Pending",       v: totalPending, c: theme.warning   },
          { l: "Closed",        v: totalClosed,  c: theme.textMuted },
          { l: "High Priority", v: totalHigh,    c: theme.danger    },
        ].map(s => (
          <div key={s.l} className="stat-card" style={{ borderTop: `2px solid ${s.c}` }}>
            <div className="stat-label">{s.l}</div>
            <div className="stat-value" style={{ color: s.c, fontSize: 24 }}>
              {loading ? "—" : s.v}
            </div>
          </div>
        ))}
      </div>

      {/* ── Error state ── */}
      {error && (
        <div style={{
          background: `${theme.danger}15`,
          border: `1px solid ${theme.danger}40`,
          borderRadius: 8,
          padding: "14px 16px",
          marginBottom: 16,
          fontSize: 12,
          color: theme.danger,
          fontFamily: "'Share Tech Mono', monospace",
        }}>
          ⚠ Error loading cases: {error}
        </div>
      )}

      {/* ── Table ── */}
      <div className="card">
        {loading ? (
          <div style={{
            padding: 40,
            textAlign: "center",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 12,
            color: theme.textMuted,
            letterSpacing: 2,
          }}>
            LOADING CASES...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{
            padding: 40,
            textAlign: "center",
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 12,
            color: theme.textMuted,
            letterSpacing: 1,
          }}>
            {search
              ? "No cases match your search."
              : "No cases found. Create the first case."}
          </div>
        ) : (
          <DataTable columns={COLUMNS}>
            {filtered.map(c => (
              <tr key={c.id}>
                <td><span className="mono">{c.case_number}</span></td>
                <td style={{ fontWeight: 600, maxWidth: 200 }}>{c.title}</td>
                <td>
                  <Tag status="low">
                    {c.type.replace("_", " ")}
                  </Tag>
                </td>
                <td>
                  <Tag status={c.status}>
                    {c.status.toUpperCase()}
                  </Tag>
                </td>
                <td><PriorityDots level={c.priority} /></td>
                <td style={{ fontSize: 12 }}>
                  {c.officers
                    ? `${c.officers.rank} ${c.officers.full_name}`
                    : (
                      <span style={{
                        color: theme.warning,
                        fontSize: 11,
                        fontFamily: "'Share Tech Mono', monospace",
                      }}>
                        UNASSIGNED
                      </span>
                    )
                  }
                </td>
                <td style={{ fontSize: 11, color: theme.textDim }}>
                  {c.entry_point ?? "—"}
                </td>
                <td style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  color: theme.gold,
                  fontSize: 11,
                }}>
                  {c.seizure_value > 0
                    ? `₦${Number(c.seizure_value).toLocaleString()}`
                    : "—"}
                </td>
                <td>
                  <span className="mono">
                    {new Date(c.created_at).toLocaleDateString("en-GB")}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: "3px 8px", fontSize: 11 }}
                    >
                      View
                    </button>
                    <PermissionGuard roles={["commander", "administrator"]}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: "3px 8px", fontSize: 11 }}
                      >
                        Edit
                      </button>
                    </PermissionGuard>
                   <PermissionGuard roles={["area_controller", "zonal_commander", "administrator"]}>
  <button
    className="btn btn-primary"
    style={{ padding: "3px 8px", fontSize: 11 }}
    onClick={() => setAssignCase(c)}
  >
    {c.officers ? "Reassign" : "Assign"}
  </button>
</PermissionGuard>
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