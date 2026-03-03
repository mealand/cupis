import { useState, useEffect, useCallback } from "react";
import supabase from "../supabaseClient";

export function useEvidence() {
  const [evidence, setEvidence] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const fetchEvidence = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("evidence")
      .select(`
        id,
        reference_number,
        type,
        description,
        quantity,
        estimated_value,
        status,
        storage_location,
        created_at,
        cases (
          id,
          case_number,
          title,
          zones (
            id,
            name
          )
        ),
        officers (
          id,
          full_name,
          rank,
          avatar_initials
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setEvidence(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchEvidence();
  }, [fetchEvidence]);

  return { evidence, loading, error, refetch: fetchEvidence };
}