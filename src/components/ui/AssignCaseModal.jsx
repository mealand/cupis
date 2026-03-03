import { useState } from "react";
import Modal        from "./Modal";
import theme        from "../../theme";
import { useOfficers } from "../../hooks/useOfficers";
import supabase     from "../../supabaseClient";
import { useAuth }  from "../../context/AuthContext";

export default function AssignCaseModal({ caseItem, onClose, onSuccess }) {
  const { profile } = useAuth();
  const { officers, loading } = useOfficers();

  const [selectedOfficerId, setSelectedOfficerId] = useState(
    caseItem.officers?.id ?? ""
  );
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState(null);

  async function handleAssign() {
    if (!selectedOfficerId) {
      setError("Please select an officer to assign this case to.");
      return;
    }

    setSaving(true);
    setError(null);

    const selectedOfficer = officers.find(o => o.id === selectedOfficerId);

    const { error: updateError } = await supabase
      .from("cases")
      .update({
        assigned_officer_id: selectedOfficerId,
        status:              "active",
      })
      .eq("id", caseItem.id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    // Log to activity log
    await supabase.from("activity_log").insert({
      action:      "case_assigned",
      entity_type: "case",
      entity_id:   caseItem.id,
      description: `Case ${caseItem.case_number} assigned to ${selectedOfficer?.rank} ${selectedOfficer?.full_name}`,
      officer_id:  profile?.id ?? null,
    });

    setSaving(false);
    onSuccess();
    onClose();
  }

  return (
    <Modal
      title={`▶ ASSIGN CASE — ${caseItem.case_number}`}
      onClose={onClose}
    >
      {/* Case summary */}
      <div style={{
        background: theme.surfaceAlt,
        border:     `1px solid ${theme.border}`,
        borderRadius: 6,
        padding:    "12px 14px",
        marginBottom: 16,
      }}>
        <div style={{
          fontSize: 11,
          color:    theme.textMuted,
          fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: 1,
          marginBottom: 4,
        }}>
          CASE DETAILS
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>
          {caseItem.title}
        </div>
        <div style={{
          fontSize: 11,
          color:    theme.textDim,
          marginTop: 4,
          display:  "flex",
          gap:      12,
        }}>
          <span>{caseItem.type?.replace("_", " ").toUpperCase()}</span>
          <span>·</span>
          <span>{caseItem.entry_point ?? "No entry point"}</span>
          <span>·</span>
          <span style={{ color: theme.warning }}>
            {caseItem.zones?.name ?? "No zone"}
          </span>
        </div>
      </div>

      {/* Current assignment */}
      {caseItem.officers && (
        <div style={{
          background:   `${theme.warning}10`,
          border:       `1px solid ${theme.warning}30`,
          borderRadius: 6,
          padding:      "10px 14px",
          marginBottom: 16,
          fontSize:     11,
          color:        theme.warning,
          fontFamily:   "'Share Tech Mono', monospace",
        }}>
          ⚠ Currently assigned to {caseItem.officers.rank} {caseItem.officers.full_name}
          . Reassigning will replace this assignment.
        </div>
      )}

      {/* Officer selection */}
      <div style={{
        fontSize:     10,
        fontFamily:   "'Share Tech Mono', monospace",
        color:        theme.accent,
        letterSpacing: 2,
        marginBottom: 12,
        paddingBottom: 6,
        borderBottom: `1px solid ${theme.border}`,
      }}>
        SELECT OFFICER TO ASSIGN
      </div>

      {loading ? (
        <div style={{
          padding:    24,
          textAlign:  "center",
          fontFamily: "'Share Tech Mono', monospace",
          fontSize:   11,
          color:      theme.textMuted,
          letterSpacing: 2,
        }}>
          LOADING OFFICERS...
        </div>
      ) : officers.length === 0 ? (
        <div style={{
          padding:    24,
          textAlign:  "center",
          fontFamily: "'Share Tech Mono', monospace",
          fontSize:   11,
          color:      theme.textMuted,
        }}>
          No active officers found in this zone.
        </div>
      ) : (
        <div style={{
          display:       "flex",
          flexDirection: "column",
          gap:           8,
          maxHeight:     300,
          overflowY:     "auto",
          marginBottom:  16,
        }}>
          {officers.map(o => (
            <div
              key={o.id}
              onClick={() => setSelectedOfficerId(o.id)}
              style={{
                display:       "flex",
                alignItems:    "center",
                gap:           12,
                padding:       "10px 12px",
                background:    selectedOfficerId === o.id
                  ? `${theme.accent}15`
                  : theme.surfaceAlt,
                border:        `1px solid ${selectedOfficerId === o.id
                  ? `${theme.accent}40`
                  : theme.border}`,
                borderRadius:  6,
                cursor:        "pointer",
                transition:    "all 0.2s",
              }}
            >
              {/* Avatar */}
              <div style={{
                width:          36,
                height:         36,
                borderRadius:   "50%",
                background:     selectedOfficerId === o.id
                  ? `${theme.accent}30`
                  : `${theme.border}`,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontFamily:     "'Rajdhani', sans-serif",
                fontWeight:     700,
                fontSize:       13,
                color:          selectedOfficerId === o.id
                  ? theme.accent
                  : theme.textDim,
                flexShrink:     0,
              }}>
                {o.avatar_initials}
              </div>

              {/* Officer info */}
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize:   13,
                  fontWeight: 600,
                  color:      selectedOfficerId === o.id
                    ? theme.accent
                    : theme.text,
                }}>
                  {o.rank} {o.full_name}
                </div>
                <div style={{
                  fontSize:   10,
                  color:      theme.textMuted,
                  fontFamily: "'Share Tech Mono', monospace",
                  marginTop:  2,
                }}>
                  {o.unit}
                  {o.current_deployment_location &&
                    ` · ${o.current_deployment_location}`}
                  {o.zones?.name && ` · ${o.zones.name}`}
                </div>
              </div>

              {/* Selected indicator */}
              {selectedOfficerId === o.id && (
                <div style={{
                  width:          20,
                  height:         20,
                  borderRadius:   "50%",
                  background:     theme.accent,
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "center",
                  fontSize:       11,
                  color:          theme.bg,
                  flexShrink:     0,
                }}>
                  ✓
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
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
          ⚠ {error}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button
          className="btn btn-ghost"
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          className="btn btn-primary"
          onClick={handleAssign}
          disabled={saving || !selectedOfficerId}
        >
          {saving ? "Assigning..." : "Confirm Assignment"}
        </button>
      </div>
    </Modal>
  );
}