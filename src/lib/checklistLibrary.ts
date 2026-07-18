export type ChecklistCategory =
  | "IT Systems"
  | "Regulatory"
  | "Distribution"
  | "Finance & Actuarial"
  | "Talent & Culture"
  | "Reinsurance"
  | "Operations"
  | "Brand & Communications";

export interface ChecklistTemplate {
  id: string;
  category: ChecklistCategory;
  name: string;
  description: string;
  items: string[];
}

export const CHECKLIST_LIBRARY: ChecklistTemplate[] = [
  {
    id: "it-core-migration",
    category: "IT Systems",
    name: "Policy Admin & Core Systems Migration",
    description: "Map and migrate policy administration, billing, and claims platforms.",
    items: [
      "Inventory legacy policy admin systems (PAS) on both sides",
      "Define target-state PAS architecture",
      "Data mapping & migration runway (lines of business)",
      "Parallel-run strategy and cutover criteria",
      "Decommission plan for retired systems",
    ],
  },
  {
    id: "it-cyber",
    category: "IT Systems",
    name: "Cybersecurity & Access Controls",
    description: "Day-1 cyber posture and identity unification.",
    items: [
      "Joint identity & access management (SSO/MFA)",
      "Network segmentation between legacy entities",
      "Combined SOC monitoring & incident response runbook",
      "Vendor security review for new combined surface",
    ],
  },
  {
    id: "reg-doi",
    category: "Regulatory",
    name: "State DOI Approvals & Filings",
    description: "Track state-by-state insurance regulatory approvals.",
    items: [
      "Form A filings in all domiciliary & commercially-domiciled states",
      "Producer license transfers / appointments",
      "Holding company act compliance",
      "Form B/D updates post-close",
      "Market conduct examination readiness",
    ],
  },
  {
    id: "reg-naic",
    category: "Regulatory",
    name: "NAIC & Group Supervision",
    description: "Group-wide supervisory and capital coordination.",
    items: [
      "ORSA refresh for combined group",
      "RBC recalculation and stress testing",
      "Lead state coordination meeting",
      "Updated corporate governance annual disclosure",
    ],
  },
  {
    id: "dist-broker",
    category: "Distribution",
    name: "Broker & Agent Channel Integration",
    description: "Protect and grow the distribution franchise.",
    items: [
      "Top-200 broker outreach plan with retention messaging",
      "Commission schedule harmonization",
      "Producer portal / quoting consolidation",
      "Channel conflict resolution playbook",
      "Cross-sell roadmap into combined book",
    ],
  },
  {
    id: "dist-policyholder",
    category: "Distribution",
    name: "Policyholder Communications",
    description: "Communications strategy for in-force policyholders.",
    items: [
      "Day-1 policyholder letter (state-compliant)",
      "Renewal continuity messaging",
      "Updated declarations page branding",
      "Customer service script & FAQ refresh",
    ],
  },
  {
    id: "fin-actuarial",
    category: "Finance & Actuarial",
    name: "Reserving & Actuarial Harmonization",
    description: "Align reserving methodologies and assumptions.",
    items: [
      "Reserve adequacy review of acquired book",
      "Harmonize loss triangles & development factors",
      "Align IBNR methodology",
      "PBR / GAAP reserve reconciliation",
      "Appointed actuary opinion plan",
    ],
  },
  {
    id: "fin-close",
    category: "Finance & Actuarial",
    name: "Finance Close & Reporting",
    description: "Unified close calendar and reporting stack.",
    items: [
      "Combined close calendar (stat + GAAP)",
      "Chart of accounts mapping",
      "Consolidated statutory schedules workflow",
      "Investment portfolio consolidation",
    ],
  },
  {
    id: "talent-retention",
    category: "Talent & Culture",
    name: "Key Talent Retention",
    description: "Lock down top performers and critical roles.",
    items: [
      "Identify top 50 critical roles & flight risks",
      "Retention bonus / equity packages",
      "30/60/90-day check-ins with key talent",
      "Career path clarity for combined org",
    ],
  },
  {
    id: "talent-culture",
    category: "Talent & Culture",
    name: "Cultural Integration",
    description: "Diagnose and bridge cultural gaps.",
    items: [
      "Cultural diagnostic across both legacy entities",
      "Shared values & operating principles charter",
      "Mixed integration teams at every level",
      "Listening tours with top 200 leaders",
      "Manager enablement on combined culture",
    ],
  },
  {
    id: "reins-novation",
    category: "Reinsurance",
    name: "Treaty Review & Novation",
    description: "Inventory, assess, and novate reinsurance arrangements.",
    items: [
      "Inventory all in-force treaties (quota share, XOL, fac)",
      "Counterparty consent & novation process",
      "Capacity gap analysis post-deal",
      "Collateral & LOC requirements review",
    ],
  },
  {
    id: "reins-capacity",
    category: "Reinsurance",
    name: "Combined Capacity Strategy",
    description: "Rebuild reinsurance program for combined entity.",
    items: [
      "Aggregate PML modeling (cat & non-cat)",
      "Treaty restructure for combined exposures",
      "Broker selection (Aon, Guy Carp, Howden, etc.)",
      "Rating agency capital adequacy preview",
    ],
  },
  {
    id: "ops-claims",
    category: "Operations",
    name: "Claims Operations Consolidation",
    description: "Unify claims handling, vendors, and SLAs.",
    items: [
      "Claims vendor panel rationalization (TPAs, IMEs, attorneys)",
      "SLA harmonization across lines of business",
      "Subrogation & salvage workflow alignment",
      "Litigation strategy unification",
    ],
  },
  {
    id: "ops-procurement",
    category: "Operations",
    name: "Procurement & Vendor Rationalization",
    description: "Capture quick procurement synergies.",
    items: [
      "Spend cube analysis across combined entity",
      "Top-50 vendor renegotiation",
      "Software license consolidation",
      "Real estate & footprint review",
    ],
  },
  {
    id: "brand-architecture",
    category: "Brand & Communications",
    name: "Brand Architecture & Go-to-Market",
    description: "Decide brand strategy and roll out unified messaging.",
    items: [
      "Brand architecture decision (monolithic, endorsed, hybrid)",
      "Digital properties consolidation (web, social)",
      "Trade press & analyst briefing plan",
      "Internal launch & sales enablement",
    ],
  },
  {
    id: "brand-internal-comms",
    category: "Brand & Communications",
    name: "Internal Communications Cadence",
    description: "Keep employees informed through the transition.",
    items: [
      "All-hands cadence (Day-1, 30, 60, 90)",
      "Manager toolkit for cascading updates",
      "Q&A channel and pulse surveys",
      "Milestone celebration moments",
    ],
  },
];

export const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  "IT Systems",
  "Regulatory",
  "Distribution",
  "Finance & Actuarial",
  "Talent & Culture",
  "Reinsurance",
  "Operations",
  "Brand & Communications",
];

export type ItemStatus = "todo" | "in_progress" | "done" | "blocked";
