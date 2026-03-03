// ─── Cases ────────────────────────────────────────────────
export const cases = [
  { id: "CUP-2024-0891", title: "Opium Shipment - Apapa Port",       type: "Narcotics",   status: "active",  priority: "high",   officer: "DSP Bello",    date: "2024-11-15", suspects: 4, value: "₦480M"  },
  { id: "CUP-2024-0890", title: "Electronic Goods Smuggling",         type: "Contraband",  status: "pending", priority: "medium", officer: "Insp. Nwosu",  date: "2024-11-14", suspects: 2, value: "₦92M"   },
  { id: "CUP-2024-0889", title: "Foreign Currency Trafficking",       type: "Financial",   status: "active",  priority: "high",   officer: "ACP Alade",    date: "2024-11-13", suspects: 3, value: "₦1.2B"  },
  { id: "CUP-2024-0888", title: "Arms & Ammunition Cache",            type: "Weapons",     status: "active",  priority: "high",   officer: "DSP Eze",      date: "2024-11-12", suspects: 6, value: "₦340M"  },
  { id: "CUP-2024-0887", title: "Fake NAFDAC Products",               type: "Counterfeit", status: "closed",  priority: "low",    officer: "Sgt. Okoro",   date: "2024-11-10", suspects: 1, value: "₦28M"   },
  { id: "CUP-2024-0886", title: "Petroleum Products Diversion",       type: "Resources",   status: "pending", priority: "medium", officer: "Insp. Chukwu", date: "2024-11-09", suspects: 5, value: "₦760M"  },
  { id: "CUP-2024-0885", title: "Human Trafficking Network",          type: "HT",          status: "active",  priority: "high",   officer: "ACP Lawal",    date: "2024-11-08", suspects: 8, value: "—"      },
];

// ─── Suspects ─────────────────────────────────────────────
export const suspects = [
  { id: "SUS-00441", name: "Abubakar Mahmud",  alias: "Mack",    nationality: "Nigerian", status: "wanted",    risk: "high",   cases: 3, lastSeen: "Kano, Nov 12"       },
  { id: "SUS-00440", name: "Chen Wei Long",    alias: "Dragon",  nationality: "Chinese",  status: "suspect",   risk: "high",   cases: 2, lastSeen: "Lagos, Nov 14"      },
  { id: "SUS-00439", name: "Emeka Obiora",     alias: "Oga E",   nationality: "Nigerian", status: "convicted", risk: "medium", cases: 5, lastSeen: "Kirikiri Prison"    },
  { id: "SUS-00438", name: "Fatima Al-Hassan", alias: "Madam F", nationality: "Nigerian", status: "released",  risk: "medium", cases: 1, lastSeen: "Abuja, Oct 30"     },
  { id: "SUS-00437", name: "Victor Okafor",    alias: "Vee",     nationality: "Nigerian", status: "suspect",   risk: "low",    cases: 1, lastSeen: "Port Harcourt, Nov 10" },
  { id: "SUS-00436", name: "James Adeyemi",    alias: "Baba J",  nationality: "Nigerian", status: "wanted",    risk: "high",   cases: 4, lastSeen: "Ibadan, Nov 11"     },
];

// ─── Officers ─────────────────────────────────────────────
export const officers = [
  { id: "OFF-001", name: "ACP I. Alade",    rank: "ACP",   unit: "Intelligence", badge: "NCS/07881", cases: 12, solved: 9,  avatar: "IA", status: "active" },
  { id: "OFF-002", name: "DSP K. Bello",    rank: "DSP",   unit: "Narcotics",    badge: "NCS/09234", cases: 8,  solved: 6,  avatar: "KB", status: "active" },
  { id: "OFF-003", name: "DSP O. Eze",      rank: "DSP",   unit: "Arms",         badge: "NCS/11023", cases: 7,  solved: 5,  avatar: "OE", status: "active" },
  { id: "OFF-004", name: "Insp. C. Nwosu",  rank: "Insp.", unit: "Contraband",   badge: "NCS/13441", cases: 5,  solved: 4,  avatar: "CN", status: "active" },
  { id: "OFF-005", name: "ACP T. Lawal",    rank: "ACP",   unit: "HT Unit",      badge: "NCS/06612", cases: 10, solved: 8,  avatar: "TL", status: "active" },
  { id: "OFF-006", name: "Insp. B. Chukwu", rank: "Insp.", unit: "Resources",    badge: "NCS/15876", cases: 6,  solved: 4,  avatar: "BC", status: "leave"  },
];

// ─── Evidence ─────────────────────────────────────────────
export const evidence = [
  { id: "EV-00892", caseId: "CUP-2024-0891", type: "Narcotics", desc: "12kg Opium Bricks",           status: "seized", stored: "NCS Vault A-3" },
  { id: "EV-00891", caseId: "CUP-2024-0888", type: "Weapons",   desc: "AK-47 Assault Rifles x4",     status: "seized", stored: "Armory B-1"    },
  { id: "EV-00890", caseId: "CUP-2024-0889", type: "Currency",  desc: "USD $2.4M Cash",              status: "seized", stored: "NCS Vault A-1" },
  { id: "EV-00889", caseId: "CUP-2024-0890", type: "Electronics", desc: "Laptops, Phones (430 pcs)", status: "seized", stored: "Store C-2"     },
  { id: "EV-00888", caseId: "CUP-2024-0885", type: "Documents", desc: "Forged Travel Documents",     status: "seized", stored: "Intel Archive" },
];

// ─── Alerts ───────────────────────────────────────────────
export const alerts = [
  { icon: "🚨", colorKey: "danger",  text: "High-risk vessel KOGI STAR flagged at Apapa Port — manifest discrepancy detected",      time: "3 min ago"  },
  { icon: "⚠️", colorKey: "warning", text: "Suspect SUS-00441 (Abubakar Mahmud) movement tracked near Kano Border",                  time: "18 min ago" },
  { icon: "📋", colorKey: "gold",    text: "Case CUP-2024-0889 court date scheduled for Nov 22, 2024",                               time: "1 hr ago"   },
  { icon: "✅", colorKey: "success", text: "Evidence EV-00890 chain of custody confirmed by vault officer",                          time: "2 hrs ago"  },
  { icon: "🔍", colorKey: "accent",  text: "Intel report received: New smuggling route via Seme Border identified",                  time: "4 hrs ago"  },
];

// ─── Chart data ───────────────────────────────────────────
export const monthlyData = [
  { month: "Jun", cases: 18, seized: 12, closed: 9  },
  { month: "Jul", cases: 24, seized: 18, closed: 14 },
  { month: "Aug", cases: 21, seized: 15, closed: 11 },
  { month: "Sep", cases: 30, seized: 24, closed: 18 },
  { month: "Oct", cases: 27, seized: 20, closed: 16 },
  { month: "Nov", cases: 35, seized: 28, closed: 20 },
];

export const caseTypeData = [
  { name: "Narcotics",   value: 32, color: "#FF3B5C" },
  { name: "Contraband",  value: 24, color: "#FFB800"  },
  { name: "Financial",   value: 18, color: "#00D4FF"  },
  { name: "Weapons",     value: 14, color: "#FF6B35"  },
  { name: "HT",          value: 8,  color: "#FF8C00"  },
  { name: "Other",       value: 4,  color: "#3A5577"  },
];

export const seizureValueData = [
  { month: "Jun", value: 1.2 },
  { month: "Jul", value: 2.4 },
  { month: "Aug", value: 1.8 },
  { month: "Sep", value: 3.6 },
  { month: "Oct", value: 2.9 },
  { month: "Nov", value: 4.2 },
];

export const performanceData = [
  { subject: "Narcotics",  A: 90 },
  { subject: "Arms",       A: 72 },
  { subject: "Smuggling",  A: 85 },
  { subject: "Financial",  A: 65 },
  { subject: "HT",         A: 78 },
  { subject: "Cyber",      A: 55 },
];

export const portData = [
  { port: "Apapa",    cases: 45 },
  { port: "Tin Can",  cases: 30 },
  { port: "Onne",     cases: 22 },
  { port: "Calabar",  cases: 15 },
  { port: "Warri",    cases: 18 },
  { port: "Kano AF",  cases: 12 },
];

export const suspectActivityTimeline = [
  { icon: "🚨", event: "Abubakar Mahmud tracked at Kano Airport",          detail: "CCTV match — 85% confidence. Alert issued.",           ts: "Nov 12, 2024 · 14:32", colorKey: "danger"  },
  { icon: "✈️", event: "Chen Wei Long entered Nigeria via Lagos Airport",   detail: "Passport flagged. Placed under surveillance.",          ts: "Nov 14, 2024 · 09:15", colorKey: "warning" },
  { icon: "⚖️", event: "Emeka Obiora convicted — Case CUP-2024-0880",      detail: "Sentenced to 10 years. Transferred to Kirikiri.",       ts: "Nov 05, 2024 · 11:00", colorKey: "success" },
  { icon: "🔓", event: "Fatima Al-Hassan released on bail",                 detail: "Bail set at ₦5M. Next hearing Nov 30.",                 ts: "Oct 30, 2024 · 16:45", colorKey: "gold"    },
  { icon: "👁️", event: "James Adeyemi spotted in Ibadan",                   detail: "Field officer report. Warrant active.",                 ts: "Nov 11, 2024 · 08:55", colorKey: "accent"  },
];

export const evidenceCategories = [
  { icon: "💊", name: "Narcotics",   count: 34,  value: "₦1.2B"  },
  { icon: "🔫", name: "Weapons",     count: 18,  value: "₦340M"  },
  { icon: "💵", name: "Currency",    count: 12,  value: "₦4.8B"  },
  { icon: "📱", name: "Electronics", count: 430, value: "₦92M"   },
  { icon: "📄", name: "Documents",   count: 89,  value: "—"       },
  { icon: "🛢️", name: "Petroleum",   count: 6,   value: "₦760M"  },
];

export const recentReports = [
  { title: "Oct 2024 Intel Summary", date: "Nov 01, 2024", by: "ACP Alade",  status: "published" },
  { title: "Q3 Seizure Report",      date: "Oct 05, 2024", by: "System",     status: "published" },
  { title: "CUP-0888 Docket",        date: "Nov 13, 2024", by: "DSP Eze",    status: "draft"     },
  { title: "Seme Border Assessment", date: "Nov 10, 2024", by: "ACP Lawal",  status: "review"    },
];

export const reportTemplates = [
  { icon: "📊", title: "Monthly Intelligence Summary",  desc: "Compiled cases, seizures, and arrests per month",           tag: "MONTHLY"   },
  { icon: "⚖️", title: "Court Case Docket Report",      desc: "Cases pending prosecution and hearing schedules",           tag: "LEGAL"     },
  { icon: "🧪", title: "Evidence Chain of Custody",     desc: "Complete audit trail for all seized evidence",              tag: "FORENSIC"  },
  { icon: "👤", title: "Suspect Intelligence Brief",    desc: "Risk profile and movement analysis of tracked suspects",    tag: "INTEL"     },
  { icon: "🏦", title: "Seizure Financial Report",      desc: "Total value, breakdown by category and port",              tag: "FINANCIAL" },
  { icon: "🗺️", title: "Border Threat Assessment",      desc: "Hotspot analysis and recommended deployment",              tag: "STRATEGIC" },
];

export const kpiData = [
  { label: "Case Resolution Rate",        value: "78%", fill: 78, colorKey: "success" },
  { label: "Evidence Preservation Rate",  value: "96%", fill: 96, colorKey: "accent"  },
  { label: "Suspect Apprehension Rate",   value: "62%", fill: 62, colorKey: "gold"    },
  { label: "Prosecution Success Rate",    value: "71%", fill: 71, colorKey: "warning" },
  { label: "High-Priority Case Closure",  value: "44%", fill: 44, colorKey: "danger"  },
];
