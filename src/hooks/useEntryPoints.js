import { useState, useEffect } from "react";
import supabase from "../supabaseClient";

export function useEntryPoints() {
  const [entryPoints, setEntryPoints] = useState([]);
  const [zones,       setZones]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      setError(null);

      // Fetch all active entry points with their zone info
      const { data: epData, error: epError } = await supabase
        .from("entry_points")
        .select(`
          id,
          name,
          type,
          state,
          zones (
            id,
            name,
            headquarters
          )
        `)
        .eq("is_active", true)
        .order("name", { ascending: true });

      // Fetch all zones
      const { data: zoneData, error: zoneError } = await supabase
        .from("zones")
        .select("id, name, headquarters")
        .order("name", { ascending: true });

      if (epError || zoneError) {
        setError(epError?.message ?? zoneError?.message);
      } else {
        setEntryPoints(epData ?? []);
        setZones(zoneData ?? []);
      }

      setLoading(false);
    }

    fetch();
  }, []);

  // Group entry points by type for the dropdown
  const grouped = {
    seaport:     entryPoints.filter(ep => ep.type === "seaport"),
    land_border: entryPoints.filter(ep => ep.type === "land_border"),
    airport:     entryPoints.filter(ep => ep.type === "airport"),
  };

  // Given an entry point id, return its zone
  function getZoneForEntryPoint(entryPointId) {
    const ep = entryPoints.find(e => e.id === entryPointId);
    return ep?.zones ?? null;
  }

  return {
    entryPoints,
    zones,
    grouped,
    loading,
    error,
    getZoneForEntryPoint,
  };
}