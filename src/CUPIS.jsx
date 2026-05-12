import { useState, useEffect } from "react";
import "./styles/global.css";
import { useAuth } from "./context/AuthContext";
import ncsCrest   from "./assets/ncs-crest.png";

import Login    from "./pages/Login";
import Sidebar  from "./components/layout/Sidebar";
import Topbar   from "./components/layout/Topbar";

import Dashboard      from "./pages/Dashboard";
import Cases          from "./pages/Cases";
import Suspects       from "./pages/Suspects";
import Evidence       from "./pages/Evidence";
import Officers       from "./pages/Officers";
import Analytics      from "./pages/Analytics";
import Reports        from "./pages/Reports";
import UserManagement from "./pages/UserManagement";

// ── Page access by role ──────────────────────────────────────
const PAGE_ACCESS = {
  dashboard:       ["field_officer", "area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  cases:           ["field_officer", "area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  suspects:        ["field_officer", "area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  evidence:        ["field_officer", "area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  officers:        ["area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  analytics:       ["area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  reports:         ["area_controller", "zonal_commander",
                    "national_commander", "administrator"],
  user_management: ["administrator"],
};

const PAGE_COMPONENTS = {
  dashboard:       <Dashboard />,
  cases:           <Cases />,
  suspects:        <Suspects />,
  evidence:        <Evidence />,
  officers:        <Officers />,
  analytics:       <Analytics />,
  reports:         <Reports />,
  user_management: <UserManagement />,
};

// ── Access Denied ────────────────────────────────────────────
function AccessDenied() {
  return (
    <div style={{
      height: "100%", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: 12, fontFamily: "'Share Tech Mono', monospace",
    }}>
      <div style={{ fontSize: 48 }}>🔒</div>
      <div style={{
        fontSize: 18, fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700, color: "#C8281E", letterSpacing: 2,
      }}>
        ACCESS DENIED
      </div>
      <div style={{ fontSize: 12, color: "#3A5C42", letterSpacing: 1 }}>
        You do not have permission to view this page
      </div>
    </div>
  );
}

// ── Loading Screen ───────────────────────────────────────────
function LoadingScreen() {
  return (
    <div style={{
      height: "100vh", width: "100vw", background: "#040D06",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: 16, fontFamily: "'Share Tech Mono', monospace",
    }}>
      {/* NCS flag stripe */}
      <div style={{ display: "flex", width: 80, height: 4, borderRadius: 2, overflow: "hidden", marginBottom: 8 }}>
        <div style={{ flex: 1, background: "#1A5C2A" }} />
        <div style={{ flex: 1, background: "#FFFFFF" }} />
        <div style={{ flex: 1, background: "#808080" }} />
      </div>

      {/* NCS crest */}
      <div style={{
        width: 72, height: 72, borderRadius: "50%",
        background: "rgba(26,92,42,0.15)",
        border: "2px solid rgba(26,122,60,0.3)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 6, boxShadow: "0 0 32px rgba(26,122,60,0.25)",
      }}>
        <img src={ncsCrest} alt="NCS Crest"
          style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>

      <div style={{
        fontFamily: "'Rajdhani', sans-serif", fontSize: 20,
        fontWeight: 700, color: "#1A7A3C", letterSpacing: 4,
      }}>
        CUPIS
      </div>

      <div style={{ fontSize: 11, color: "#3A5C42", letterSpacing: 2 }}>
        INITIALIZING SYSTEM...
      </div>

      {/* Loading bar */}
      <div style={{ width: 200, height: 2, background: "#0C1C14", borderRadius: 1, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          background: "linear-gradient(90deg, transparent, #1A7A3C, transparent)",
          animation: "scan 1.5s linear infinite",
        }} />
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────
export default function CUPIS() {
  const { user, role, loading } = useAuth();
  const [page,        setPage]        = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect if page becomes inaccessible
  useEffect(() => {
    if (role && !PAGE_ACCESS[page]?.includes(role)) setPage("dashboard");
  }, [role, page]);

  // Close sidebar on page change (mobile)
  function handleSetPage(p) {
    setPage(p);
    setSidebarOpen(false);
  }

  if (loading) return <LoadingScreen />;
  if (!user)   return <Login onSuccess={() => setPage("dashboard")} />;

  const canAccess   = role && PAGE_ACCESS[page]?.includes(role);
  const pageContent = canAccess ? PAGE_COMPONENTS[page] : <AccessDenied />;

  return (
    <div className="cupis-root">
      <div className="grid-bg" />
      <div className="scan-line" />

      {/* Sidebar overlay — mobile only */}
      <div
        className={`sidebar-overlay${sidebarOpen ? " open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar
        page={page}
        setPage={handleSetPage}
        isOpen={sidebarOpen}
      />

      <div className="main">
        <Topbar
          page={page}
          onMenuToggle={() => setSidebarOpen(o => !o)}
        />
        <div className="content">
          {pageContent}
        </div>
      </div>
    </div>
  );
}