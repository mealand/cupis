import { useState, useEffect } from "react";
import "./styles/global.css";
import { useAuth } from "./context/AuthContext";

import Login    from "./pages/Login";
import Sidebar  from "./components/layout/Sidebar";
import Topbar   from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import Cases     from "./pages/Cases";
import Suspects  from "./pages/Suspects";
import Evidence  from "./pages/Evidence";
import Officers  from "./pages/Officers";
import Analytics from "./pages/Analytics";
import Reports   from "./pages/Reports";
import UserManagement from "./pages/UserManagement";

// Page access by role
const PAGE_ACCESS = {
  dashboard: ["field_officer", "area_controller", "zonal_commander",
              "national_commander", "administrator"],
  cases:     ["field_officer", "area_controller", "zonal_commander",
              "national_commander", "administrator"],
  suspects:  ["field_officer", "area_controller", "zonal_commander",
              "national_commander", "administrator"],
  evidence:  ["field_officer", "area_controller", "zonal_commander",
              "national_commander", "administrator"],
  officers:  ["area_controller", "zonal_commander",
              "national_commander", "administrator"],
  analytics: ["area_controller", "zonal_commander",
              "national_commander", "administrator"],
  reports:   ["area_controller", "zonal_commander",
              "national_commander", "administrator"],
  user_management: ["administrator"], 
};

const PAGE_COMPONENTS = {
  dashboard: <Dashboard />,
  cases:     <Cases />,
  suspects:  <Suspects />,
  evidence:  <Evidence />,
  officers:  <Officers />,
  analytics: <Analytics />,
  reports:   <Reports />,
  user_management: <UserManagement />,
};

function AccessDenied() {
  return (
    <div style={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      fontFamily: "'Share Tech Mono', monospace",
    }}>
      <div style={{ fontSize: 48 }}>🔒</div>
      <div style={{
        fontSize: 18,
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        color: "#FF3B5C",
        letterSpacing: 2,
      }}>
        ACCESS DENIED
      </div>
      <div style={{ fontSize: 12, color: "#3A5577", letterSpacing: 1 }}>
        You do not have permission to view this page
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      height: "100vh",
      width: "100vw",
      background: "#060A0F",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 16,
      fontFamily: "'Share Tech Mono', monospace",
    }}>
      <div style={{
        width: 48, height: 48,
        background: "linear-gradient(135deg, #00D4FF, #0088AA)",
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        fontSize: 16,
        color: "#060A0F",
        boxShadow: "0 0 24px rgba(0,212,255,0.4)",
      }}>
        CU
      </div>
      <div style={{ fontSize: 12, color: "#3A5577", letterSpacing: 2 }}>
        INITIALIZING CUPIS...
      </div>
    </div>
  );
}

export default function CUPIS() {
  const { user, role, loading } = useAuth();
  const [page, setPage] = useState("dashboard");

  // Redirect to dashboard if current page becomes inaccessible
  useEffect(() => {
    if (role && !PAGE_ACCESS[page]?.includes(role)) {
      setPage("dashboard");
    }
  }, [role, page]);

  if (loading) return <LoadingScreen />;
  if (!user)   return <Login onSuccess={() => setPage("dashboard")} />;

  const canAccess   = role && PAGE_ACCESS[page]?.includes(role);
  const pageContent = canAccess ? PAGE_COMPONENTS[page] : <AccessDenied />;

  return (
    <div className="cupis-root">
      <div className="grid-bg" />
      <div className="scan-line" />

      <Sidebar page={page} setPage={setPage} />

      <div className="main">
        <Topbar page={page} />
        <div className="content">
          {pageContent}
        </div>
      </div>
    </div>
  );
}