import supabase from "../supabaseClient";

export async function createUser(formData) {
  const {
    email,
    password,
    role,
    full_name,
    rank,
    unit,
    badge_number,
    avatar_initials,
    zone_id,
    area_command,
    current_zone_id,
    current_deployment_location,
  } = formData;

  const { data, error } = await supabase.rpc("create_cupis_user", {
    p_email:                       email,
    p_password:                    password,
    p_role:                        role,
    p_full_name:                   full_name,
    p_rank:                        rank,
    p_unit:                        unit,
    p_badge_number:                badge_number,
    p_avatar_initials:             avatar_initials,
    p_zone_id:                     zone_id        || null,
    p_area_command:                area_command   || null,
    p_current_zone_id:             current_zone_id || null,
    p_current_deployment_location: current_deployment_location || null,
  });

  if (error) {
    return { error: error.message };
  }

  if (!data.success) {
    return { error: data.error };
  }

  return { success: true, data };
}