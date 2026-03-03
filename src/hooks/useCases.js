import { useState, useEffect, useCallback } from "react";
import supabase from "../supabaseClient";

export function useCases() {
  const [cases,   setCases]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("cases")
      .select(`
        id,
        case_number,
        title,
        type,
        status,
        priority,
        entry_point,
        seizure_value,
        incident_date,
        incident_location,
        conveyance_type,
        conveyance_details,
        suspect_count,
        supporting_units,
        narrative,
        description,
        created_at,
        updated_at,
        officers (
          id,
          full_name,
          rank,
          avatar_initials
        ),
        incident_media (
          id,
          file_name,
          file_url,
          file_type,
          file_size,
          uploaded_at
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setCases(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  return { cases, loading, error, refetch: fetchCases };
}