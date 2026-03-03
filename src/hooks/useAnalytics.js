import { useState, useEffect, useCallback } from "react";
import supabase from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export function useAnalytics() {
  const { hasNationalVisibility, zone } = useAuth();

  const [stats,        setStats]        = useState(null);
  const [monthlyData,  setMonthlyData]  = useState([]);
  const [caseTypes,    setCaseTypes]    = useState([]);
  const [zoneData,     setZoneData]     = useState([]);
  const [entryData,    setEntryData]    = useState([]);
  const [seizureData,  setSeizureData]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // ── Base filter ────────────────────────────────────────
      // Zone-restricted roles only see data from their zone
      const zoneFilter = (!hasNationalVisibility && zone?.id)
        ? zone.id
        : null;

      // ── 1. Overall stats ───────────────────────────────────
      let casesQuery = supabase
        .from("cases")
        .select("id, status, priority, seizure_value", { count: "exact" });

      if (zoneFilter) casesQuery = casesQuery.eq("zone_id", zoneFilter);

      const { data: casesData, count: totalCases } = await casesQuery;

      const totalActive   = casesData?.filter(c => c.status === "active").length   ?? 0;
      const totalPending  = casesData?.filter(c => c.status === "pending").length  ?? 0;
      const totalClosed   = casesData?.filter(c => c.status === "closed").length   ?? 0;
      const totalHighPrio = casesData?.filter(c => c.priority === "high").length   ?? 0;
      const totalSeizure  = casesData?.reduce((sum, c) =>
        sum + (parseFloat(c.seizure_value) || 0), 0) ?? 0;

      // ── 2. Suspects count ──────────────────────────────────
      let suspectsQuery = supabase
        .from("suspects")
        .select("id, status", { count: "exact" });

      const { data: suspectsData, count: totalSuspects } = await suspectsQuery;
      const totalWanted = suspectsData?.filter(s => s.status === "wanted").length ?? 0;

      setStats({
        totalCases:   totalCases   ?? 0,
        totalActive,
        totalPending,
        totalClosed,
        totalHighPrio,
        totalSeizure,
        totalSuspects: totalSuspects ?? 0,
        totalWanted,
      });

      // ── 3. Monthly case activity (last 6 months) ───────────
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
      sixMonthsAgo.setDate(1);
      sixMonthsAgo.setHours(0, 0, 0, 0);

      let monthlyQuery = supabase
        .from("cases")
        .select("created_at, status, seizure_value")
        .gte("created_at", sixMonthsAgo.toISOString());

      if (zoneFilter) monthlyQuery = monthlyQuery.eq("zone_id", zoneFilter);

      const { data: monthlyRaw } = await monthlyQuery;

      // Group by month
      const monthMap = {};
      const monthNames = ["Jan","Feb","Mar","Apr","May","Jun",
                          "Jul","Aug","Sep","Oct","Nov","Dec"];

      for (let i = 5; i >= 0; i--) {
        const d    = new Date();
        d.setMonth(d.getMonth() - i);
        const key  = `${d.getFullYear()}-${d.getMonth()}`;
        const label = monthNames[d.getMonth()];
        monthMap[key] = { month: label, cases: 0, closed: 0, seizure: 0 };
      }

      monthlyRaw?.forEach(c => {
        const d   = new Date(c.created_at);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        if (monthMap[key]) {
          monthMap[key].cases++;
          if (c.status === "closed") monthMap[key].closed++;
          monthMap[key].seizure += parseFloat(c.seizure_value) || 0;
        }
      });

      setMonthlyData(Object.values(monthMap));

      // ── 4. Case type distribution ──────────────────────────
      let typeQuery = supabase
        .from("cases")
        .select("type");

      if (zoneFilter) typeQuery = typeQuery.eq("zone_id", zoneFilter);

      const { data: typeRaw } = await typeQuery;

      const typeColors = {
        narcotics:         "#FF3B5C",
        contraband:        "#FFB800",
        financial:         "#00D4FF",
        weapons:           "#FF6B35",
        human_trafficking: "#FF8C00",
        resources:         "#00E5A0",
        counterfeit:       "#3A5577",
      };

      const typeMap = {};
      typeRaw?.forEach(c => {
        typeMap[c.type] = (typeMap[c.type] ?? 0) + 1;
      });

      setCaseTypes(
        Object.entries(typeMap).map(([type, count]) => ({
          name:  type.replace("_", " "),
          value: count,
          color: typeColors[type] ?? "#3A5577",
        }))
      );

      // ── 5. Zone breakdown (national only) ─────────────────
      if (hasNationalVisibility) {
        const { data: zonesRaw } = await supabase
          .from("zones")
          .select(`
            id,
            name,
            cases ( id, status, seizure_value )
          `);

        setZoneData(
          zonesRaw?.map(z => ({
            zone:    z.name,
            cases:   z.cases?.length ?? 0,
            active:  z.cases?.filter(c => c.status === "active").length ?? 0,
            seizure: z.cases?.reduce((sum, c) =>
              sum + (parseFloat(c.seizure_value) || 0), 0) ?? 0,
          })) ?? []
        );
      }

      // ── 6. Top entry points ────────────────────────────────
      let epQuery = supabase
        .from("cases")
        .select(`
          entry_point_id,
          entry_points ( name, type )
        `)
        .not("entry_point_id", "is", null);

      if (zoneFilter) epQuery = epQuery.eq("zone_id", zoneFilter);

      const { data: epRaw } = await epQuery;

      const epMap = {};
      epRaw?.forEach(c => {
        const name = c.entry_points?.name ?? "Unknown";
        epMap[name] = (epMap[name] ?? 0) + 1;
      });

      setEntryData(
        Object.entries(epMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([port, cases]) => ({ port, cases }))
      );

      // ── 7. Seizure value by month ──────────────────────────
      setSeizureData(
        Object.values(monthMap).map(m => ({
          month: m.month,
          value: parseFloat((m.seizure / 1_000_000).toFixed(1)),
        }))
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hasNationalVisibility, zone]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    stats,
    monthlyData,
    caseTypes,
    zoneData,
    entryData,
    seizureData,
    loading,
    error,
    refetch: fetchAnalytics,
  };
}