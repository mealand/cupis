import { useState, useEffect, useCallback } from "react";
import supabase from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export function useDashboard() {
  const { hasNationalVisibility, zone, isFieldOfficer, officer } = useAuth();

  const [stats,          setStats]          = useState(null);
  const [recentCases,    setRecentCases]    = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [alertItems,     setAlertItems]     = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // ── Base zone filter ────────────────────────────────────
      const zoneFilter = (!hasNationalVisibility && zone?.id)
        ? zone.id
        : null;

      // ── 1. Case stats ───────────────────────────────────────
      let casesQuery = supabase
        .from("cases")
        .select("id, status, priority, seizure_value, created_at");

      if (isFieldOfficer && officer?.id) {
        casesQuery = casesQuery.eq("assigned_officer_id", officer.id);
      } else if (zoneFilter) {
        casesQuery = casesQuery.eq("zone_id", zoneFilter);
      }

      const { data: casesData } = await casesQuery;

      const totalCases   = casesData?.length ?? 0;
      const totalActive  = casesData?.filter(c => c.status === "active").length  ?? 0;
      const totalPending = casesData?.filter(c => c.status === "pending").length ?? 0;
      const totalClosed  = casesData?.filter(c => c.status === "closed").length  ?? 0;
      const totalHighPrio = casesData?.filter(c => c.priority === "high").length ?? 0;
      const totalSeizure = casesData?.reduce((sum, c) =>
        sum + (parseFloat(c.seizure_value) || 0), 0) ?? 0;

      // ── 2. Suspects count ───────────────────────────────────
      const { count: totalSuspects } = await supabase
        .from("suspects")
        .select("id", { count: "exact", head: true });

      const { count: totalWanted } = await supabase
        .from("suspects")
        .select("id", { count: "exact", head: true })
        .eq("status", "wanted");

      // ── 3. Evidence count ───────────────────────────────────
      const { count: totalEvidence } = await supabase
        .from("evidence")
        .select("id", { count: "exact", head: true });

      setStats({
        totalCases,
        totalActive,
        totalPending,
        totalClosed,
        totalHighPrio,
        totalSeizure,
        totalSuspects: totalSuspects ?? 0,
        totalWanted:   totalWanted   ?? 0,
        totalEvidence: totalEvidence ?? 0,
      });

      // ── 4. Recent cases ─────────────────────────────────────
      let recentQuery = supabase
        .from("cases")
        .select(`
          id,
          case_number,
          title,
          type,
          status,
          priority,
          created_at,
          zones ( name ),
          officers ( full_name, rank, avatar_initials )
        `)
        .order("created_at", { ascending: false })
        .limit(5);

      if (isFieldOfficer && officer?.id) {
        recentQuery = recentQuery.eq("assigned_officer_id", officer.id);
      } else if (zoneFilter) {
        recentQuery = recentQuery.eq("zone_id", zoneFilter);
      }

      const { data: recentData } = await recentQuery;
      setRecentCases(recentData ?? []);

      // ── 5. Recent activity log ──────────────────────────────
      const { data: activityData } = await supabase
        .from("activity_log")
        .select(`
          id,
          action,
          entity_type,
          description,
          created_at,
          officers ( full_name, rank, avatar_initials )
        `)
        .order("created_at", { ascending: false })
        .limit(8);

      setRecentActivity(activityData ?? []);

      // ── 6. High priority alerts ─────────────────────────────
      let alertQuery = supabase
        .from("cases")
        .select(`
          id,
          case_number,
          title,
          priority,
          status,
          created_at,
          zones ( name )
        `)
        .eq("priority", "high")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(4);

      if (zoneFilter) {
        alertQuery = alertQuery.eq("zone_id", zoneFilter);
      }

      const { data: alertData } = await alertQuery;
      setAlertItems(alertData ?? []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hasNationalVisibility, zone, isFieldOfficer, officer]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    stats,
    recentCases,
    recentActivity,
    alertItems,
    loading,
    error,
    refetch: fetchDashboard,
  };
}