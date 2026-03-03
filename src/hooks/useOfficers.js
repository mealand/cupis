import { useState, useEffect, useCallback } from "react";
import supabase from "../supabaseClient";
import { useAuth } from "../context/AuthContext";

export function useOfficers() {
  const { hasNationalVisibility, zone } = useAuth();
  const [officers, setOfficers] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const fetchOfficers = useCallback(async () => {
    setLoading(true);
    setError(null);

    let query = supabase
      .from("officers")
      .select(`
        id,
        full_name,
        rank,
        unit,
        badge_number,
        avatar_initials,
        status,
        current_deployment_location,
        zones (
          id,
          name
        )
      `)
      .eq("status", "active")
      .order("rank", { ascending: true });

    // Zone-restricted roles only see officers in their zone
    if (!hasNationalVisibility && zone?.id) {
      query = query.eq("current_zone_id", zone.id);
    }

    const { data, error } = await query;

    if (error) {
      setError(error.message);
    } else {
      setOfficers(data ?? []);
    }

    setLoading(false);
  }, [hasNationalVisibility, zone]);

  useEffect(() => {
    fetchOfficers();
  }, [fetchOfficers]);

  return { officers, loading, error, refetch: fetchOfficers };
}