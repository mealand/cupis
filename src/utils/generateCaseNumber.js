import supabase from "../supabaseClient";

export async function generateCaseNumber() {
  const year = new Date().getFullYear();

  // Count how many cases exist this year to determine the next number
  const { count } = await supabase
    .from("cases")
    .select("id", { count: "exact", head: true })
    .like("case_number", `CUP-${year}-%`);

  const next   = (count ?? 0) + 1;
  const padded = String(next).padStart(4, "0");

  return `CUP-${year}-${padded}`;
}