import { useState, useEffect, useCallback } from "react";
import supabase from "../supabaseClient";

export function useSuspects() {
  const [suspects, setSuspects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const fetchSuspects = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("suspects")
      .select(`
        id,
        full_name,
        alias,
        nationality,
        gender,
        date_of_birth,
        status,
        risk_level,
        last_known_location,
        notes,
        created_at,
        case_suspects (
          id,
          role,
          cases (
            id,
            case_number,
            title,
            type,
            status,
            zones (
              id,
              name
            )
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setSuspects(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSuspects();
  }, [fetchSuspects]);

  return { suspects, loading, error, refetch: fetchSuspects };
}