import supabase from "../supabaseClient";

export async function generateEvidenceNumber() {
  const year = new Date().getFullYear();

  // Count how many evidence records exist this year
  const { count } = await supabase
    .from("evidence")
    .select("id", { count: "exact", head: true })
    .like("reference_number", `EV-${year}-%`);

  const next   = (count ?? 0) + 1;
  const padded = String(next).padStart(5, "0");

  return `EV-${year}-${padded}`;
}