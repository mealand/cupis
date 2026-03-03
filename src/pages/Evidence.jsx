import { useState } from "react";
import {
  BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

import supabase        from "../supabaseClient";
import { useAuth }     from "../context/AuthContext";
import { useEvidence } from "../hooks/useEvidence";
import { useCases }    from "../hooks/useCases";
import { generateEvidenceNumber } from "../utils/generateEvidenceNumber";

import Modal           from "../components/ui/Modal";
import Tag             from "../components/ui/Tag";
import DataTable       from "../components/ui/DataTable";
import PermissionGuard from "../components/ui/PermissionGuard";
import theme           from "../theme";
import { tooltipStyle, axisProps, gridProps } from "../components/charts/ChartDefaults";

const EMPTY_FORM = {
  case_id:          "",
  type:             "narcotics",
  description:      "",
  quantity:         "",
  estimated_value:  "",
  status:           "seized",
  storage_location: "",
};

export default function Evidence() {
  const { profile }                            = useAuth();
  const { evidence, loading, error, refetch }  = useEvidence();
  const { cases }                              = useCases();

  const [search,    setSearch]    = useState("");
  const [showNew,   setShowNew]   = useState(false);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const [formError, setFormError] = useState(null);

  // ── Filter ───────────────────────────────────────────────
  const filtered = evidence.filter(e =>
    e.description.toLowerCase().includes(search.toLowerCase())      ||
    e.reference_number.toLowerCase().includes(search.toLowerCase()) ||
    e.type.toLowerCase().includes(search.toLowerCase())             ||
    e.cases?.case_number?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Form helpers ─────────────────────────────────────────
  function handleFormChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setFormError(null);
  }

  // ── Create evidence ───────────────────────────────────────
  async function handleCreateEvidence() {
    if (!form.case_id) {
      setFormError("Please link this evidence to a case.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Evidence description is required.");
      return;
    }
    if (!form.storage_location.trim()) {
      setFormError("Storage location is required.");
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      const referenceNumber = await generateEvidenceNumber();

      const { data: newEvidence, error: insertError } = await supabase
        .from("evidence")
        .insert({
          reference_number:  referenceNumber,
          case_id:           form.case_id,
          type:              form.type,
          description:       form.description.trim(),
          quantity:          form.quantity.trim()   || null,
          estimated_value:   parseFloat(form.estimated_value) || 0,
          status:            form.status,
          storage_location:  form.storage_location.trim(),
          custody_officer_id: profile?.officers?.id ?? null,
          created_by:        profile?.id            ?? null,
        })
        .select()
        .single();

      if (insertError) {
        setFormError(insertError.message);
        return;
      }

      // Log to activity log
      await supabase.from("activity_log").insert({
        action:      "evidence_logged",
        entity_type: "evidence",
        entity_id:   newEvidence.id,
        description: `Evidence logged — ${referenceNumber}: ${form.description.trim()}`,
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
  const totalSeized    = evidence.filter(e => e.status === "seized").length;
  const totalInStorage = evidence.filter(e => e.status === "in_storage").length;
  const totalCourt     = evidence.filter(e => e.status === "court").length;
  const totalValue     = evidence.reduce((sum, e) =>
    sum + (parseFloat(e.estimated_value) || 0), 0
  );

  // ── Chart data derived from live evidence ─────────────────
  const categoryTotals = ["narcotics", "weapons", "currency",
                           "electronics", "documents", "petroleum", "other"]
    .map(type => ({
      cat: type.charAt(0).toUpperCase() + type.slice(1),
      val: evidence
        .filter(e => e.type === type)
        .reduce((sum, e) => sum + (parseFloat(e.estimated_value) || 0), 0),
    }))
    .filter(d => d.val > 0);

  // ── Render ────────────────────────────────────────────────
  return (
    <div>

      {/* ── New Evidence Modal ── */}
      {showNew && (
        <Modal
          title="▶ LOG NEW EVIDENCE"
          onClose={() => { setShowNew(false); resetForm(); }}
        >
          {/* Section 1 — Case Link */}
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.danger,
            letterSpacing: 2,
            marginBottom:  12,
            paddingBottom: 6,
            borderBottom:  `1px solid ${theme.border}`,
          }}>
            SECTION 1 — LINK TO CASE
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Case</label>
              <select
                value={form.case_id}
                onChange={e => handleFormChange("case_id", e.target.value)}
              >
                <option value="">— Select case —</option>
                {cases.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.case_number} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section 2 — Evidence Details */}
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.danger,
            letterSpacing: 2,
            margin:        "16px 0 12px",
            paddingBottom: 6,
            borderBottom:  `1px solid ${theme.border}`,
          }}>
            SECTION 2 — EVIDENCE DETAILS
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Evidence Type</label>
              <select
                value={form.type}
                onChange={e => handleFormChange("type", e.target.value)}
              >
                <option value="narcotics">Narcotics</option>
                <option value="weapons">Weapons & Ammunition</option>
                <option value="currency">Currency</option>
                <option value="electronics">Electronics</option>
                <option value="documents">Documents</option>
                <option value="petroleum">Petroleum Products</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Current Status</label>
              <select
                value={form.status}
                onChange={e => handleFormChange("status", e.target.value)}
              >
                <option value="seized">Seized</option>
                <option value="in_storage">In Storage</option>
                <option value="court">Submitted to Court</option>
                <option value="destroyed">Destroyed</option>
                <option value="returned">Returned</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Detailed description of the evidence item..."
                value={form.description}
                onChange={e => handleFormChange("description", e.target.value)}
                style={{ minHeight: 80 }}
              />
            </div>
          </div>

          <div className="form-row cols-2">
            <div className="form-group">
              <label>Quantity</label>
              <input
                placeholder="e.g. 12kg, 4 units, 3 bags..."
                value={form.quantity}
                onChange={e => handleFormChange("quantity", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Estimated Value (₦)</label>
              <input
                type="number"
                placeholder="0.00"
                value={form.estimated_value}
                onChange={e => handleFormChange("estimated_value", e.target.value)}
              />
            </div>
          </div>

          {/* Section 3 — Chain of Custody */}
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.danger,
            letterSpacing: 2,
            margin:        "16px 0 12px",
            paddingBottom: 6,
            borderBottom:  `1px solid ${theme.border}`,
          }}>
            SECTION 3 — CHAIN OF CUSTODY
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Storage Location</label>
              <input
                placeholder="e.g. NCS Vault A-3, Armory B-1..."
                value={form.storage_location}
                onChange={e => handleFormChange("storage_location", e.target.value)}
              />
            </div>
          </div>

          <div style={{
            background:   `${theme.danger}10`,
            border:       `1px solid ${theme.danger}30`,
            borderRadius: 6,
            padding:      "10px 12px",
            marginBottom: 14,
            fontSize:     11,
            color:        theme.danger,
            fontFamily:   "'Share Tech Mono', monospace",
          }}>
            ⚠ You will be recorded as the custody officer for this evidence.
            Ensure all details are accurate before submitting.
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
              onClick={handleCreateEvidence}
              disabled={saving}
            >
              {saving ? "Logging..." : "Log Evidence"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.danger }}>
            EVIDENCE & SEIZURE RECORDS
          </div>
          <div className="stat-label" style={{ marginTop: 2 }}>
            {loading
              ? "LOADING..."
              : `${evidence.length} ITEMS LOGGED — CHAIN OF CUSTODY TRACKING`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search evidence..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowNew(true)}
          >
            + Log Evidence
          </button>
        </div>
      </div>

      {/* ── Mini stats ── */}
      <div className="stats-row" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {[
          { l: "Total Items",    v: evidence.length, c: theme.accent  },
          { l: "Seized",         v: totalSeized,     c: theme.danger  },
          { l: "In Storage",     v: totalInStorage,  c: theme.success },
          { l: "In Court",       v: totalCourt,      c: theme.gold    },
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
          ⚠ Error loading evidence: {error}
        </div>
      )}

      {/* ── Table + Chart ── */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.danger }}
              />
              Evidence Registry
            </span>
          </div>
          {loading ? (
            <div style={{
              padding:       40,
              textAlign:     "center",
              fontFamily:    "'Share Tech Mono', monospace",
              fontSize:      12,
              color:         theme.textMuted,
              letterSpacing: 2,
            }}>
              LOADING EVIDENCE...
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
                ? "No evidence matches your search."
                : "No evidence logged yet."}
            </div>
          ) : (
            <DataTable columns={[
              "Ref No.", "Type", "Description",
              "Case", "Quantity", "Value", "Status", "Actions",
            ]}>
              {filtered.map(e => (
                <tr key={e.id}>
                  <td>
                    <span className="mono">{e.reference_number}</span>
                  </td>
                  <td>
                    <Tag status="low">
                      {e.type.charAt(0).toUpperCase() + e.type.slice(1)}
                    </Tag>
                  </td>
                  <td style={{
                    fontSize:  12,
                    maxWidth:  180,
                    overflow:  "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {e.description}
                  </td>
                  <td>
                    <span
                      className="mono"
                      style={{ fontSize: 10 }}
                    >
                      {e.cases?.case_number ?? "—"}
                    </span>
                  </td>
                  <td style={{ fontSize: 11, color: theme.textDim }}>
                    {e.quantity ?? "—"}
                  </td>
                  <td style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    color:      theme.gold,
                    fontSize:   11,
                  }}>
                    {e.estimated_value > 0
                      ? `₦${Number(e.estimated_value).toLocaleString()}`
                      : "—"}
                  </td>
                  <td>
                    <Tag status={
                      e.status === "seized"     ? "seized"  :
                      e.status === "in_storage" ? "active"  :
                      e.status === "court"      ? "pending" :
                      e.status === "destroyed"  ? "closed"  : "released"
                    }>
                      {e.status.replace("_", " ").toUpperCase()}
                    </Tag>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: "3px 8px", fontSize: 11 }}
                      >
                        View
                      </button>
                      <PermissionGuard
                        roles={["area_controller", "zonal_commander",
                                "national_commander", "administrator"]}
                      >
                        <button
                          className="btn btn-ghost"
                          style={{ padding: "3px 8px", fontSize: 11 }}
                        >
                          Update
                        </button>
                      </PermissionGuard>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}
        </div>

        {/* ── Chart ── */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.success }}
              />
              Seizure Value by Category (₦)
            </span>
          </div>
          <div className="card-body" style={{ height: 280 }}>
            {categoryTotals.length === 0 ? (
              <div style={{
                height:     "100%",
                display:    "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize:   11,
                color:      theme.textMuted,
              }}>
                No seizure values recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryTotals}>
                  <CartesianGrid {...gridProps} vertical={false} />
                  <XAxis dataKey="cat" {...axisProps} />
                  <YAxis {...axisProps} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={v => [
                      `₦${Number(v).toLocaleString()}`,
                      "Value"
                    ]}
                  />
                  <Bar dataKey="val" radius={[3, 3, 0, 0]}>
                    {categoryTotals.map((_, i) => (
                      <Cell
                        key={i}
                        fill={i === 0 ? theme.danger : theme.gold}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ── Total value summary ── */}
      {totalValue > 0 && (
        <div style={{
          background:   theme.surface,
          border:       `1px solid ${theme.border}`,
          borderRadius: 8,
          padding:      "14px 20px",
          display:      "flex",
          alignItems:   "center",
          justifyContent: "space-between",
        }}>
          <div style={{
            fontFamily:    "'Share Tech Mono', monospace",
            fontSize:      11,
            color:         theme.textMuted,
            letterSpacing: 1,
            textTransform: "uppercase",
          }}>
            Total Estimated Seizure Value
          </div>
          <div style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize:   28,
            fontWeight: 700,
            color:      theme.gold,
          }}>
            ₦{totalValue.toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
}