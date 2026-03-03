import { createContext, useContext, useEffect, useState } from "react";
import supabase from "../supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchProfile(authUser) {
    if (!authUser) {
      setProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from("user_profiles")
      .select(`
        id,
        role,
        is_active,
        area_command,
        zones (
          id,
          name,
          headquarters
        ),
        officers (
          id,
          full_name,
          rank,
          unit,
          badge_number,
          avatar_initials,
          current_deployment_location,
          current_zone:zones (
            id,
            name,
            headquarters
          )
        )
      `)
      .eq("id", authUser.id)
      .single();

    if (error) {
      console.error("Error fetching profile:", error.message);
      setProfile(null);
    } else {
      setProfile(data);
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const authUser = session?.user ?? null;
      setUser(authUser);
      fetchProfile(authUser).finally(() => setLoading(false));
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const authUser = session?.user ?? null;
        setUser(authUser);
        fetchProfile(authUser);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  const role    = profile?.role    ?? null;
  const officer = profile?.officers ?? null;
  const zone    = profile?.zones    ?? null;

  const value = {
    user,
    profile,
    role,
    officer,
    zone,

    // Deployment info
    currentZone:       officer?.current_zone ?? null,
    deploymentLocation: officer?.current_deployment_location ?? null,
    areaCommand:       profile?.area_command ?? null,

    // Role boolean helpers
    isFieldOfficer:    role === "field_officer",
    isAreaController:  role === "area_controller",
    isZonalCommander:  role === "zonal_commander",
    isNationalCommander: role === "national_commander",
    isAdministrator:   role === "administrator",

    // Visibility helpers
    hasZoneVisibility: ["area_controller", "zonal_commander",
                        "national_commander", "administrator"].includes(role),
    hasNationalVisibility: ["national_commander", "administrator"].includes(role),
    canAssignCases:    ["area_controller", "zonal_commander",
                        "administrator"].includes(role),
    canApproveCases:   ["area_controller", "zonal_commander",
                        "administrator"].includes(role),
    canManageOfficers: ["zonal_commander", "administrator"].includes(role),
    canDeployOfficers: ["zonal_commander", "administrator"].includes(role),
    canManageUsers:    role === "administrator",

    loading,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}