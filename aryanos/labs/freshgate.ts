export interface EvidenceItem {
  id: string;
  sourceName: string;
  snippet: string;
  publishedDaysAgo: number;
  stance: "supports" | "contradicts" | "neutral";
  confidence: number; // 0..1
}

export interface ClaimCase {
  id: string;
  title: string;
  claim: string;
  evidence: EvidenceItem[];
}

export interface PolicyConfig {
  maxAgeDays: number;
  minConfidence: number;
}

export type Verdict = "Supported" | "Contradicted" | "Stale / Insufficient";

export const SYNTHETIC_CASES: ClaimCase[] = [
  {
    id: "case-supported",
    title: "Recent Release Fact (Synthetic)",
    claim: "Synthetic WidgetOS 4.2 added deterministic replay snapshots.",
    evidence: [
      {
        id: "ev-1",
        sourceName: "Synthetic Release Notes",
        snippet: "WidgetOS 4.2 ships deterministic replay snapshots in core.",
        publishedDaysAgo: 4,
        stance: "supports",
        confidence: 0.92,
      },
      {
        id: "ev-2",
        sourceName: "Synthetic Changelog",
        snippet: "Added snapshot replay API in v4.2.",
        publishedDaysAgo: 6,
        stance: "supports",
        confidence: 0.85,
      },
    ],
  },
  {
    id: "case-contradicted",
    title: "Changed Policy Claim (Synthetic)",
    claim: "Synthetic Public Transit Line B runs 24 hours on Sundays.",
    evidence: [
      {
        id: "ev-3",
        sourceName: "Synthetic Transit Bulletin",
        snippet: "Effective this month, Line B Sunday service ends at 23:30.",
        publishedDaysAgo: 2,
        stance: "contradicts",
        confidence: 0.95,
      },
    ],
  },
  {
    id: "case-stale",
    title: "Time-Sensitive / Stale Claim (Synthetic)",
    claim: "Synthetic Harbor Bridge north lane is open for maintenance-free traffic.",
    evidence: [
      {
        id: "ev-4",
        sourceName: "Synthetic Road Archive",
        snippet: "North lane reported open during summer inspection.",
        publishedDaysAgo: 120,
        stance: "supports",
        confidence: 0.88,
      },
    ],
  },
];

export function evaluateClaim(
  claimCase: ClaimCase,
  policy: PolicyConfig,
): {
  verdict: Verdict;
  freshCount: number;
  staleCount: number;
  trace: string[];
} {
  const trace: string[] = [
    `1. Claim input: "${claimCase.claim}"`,
    `2. Policy: maxAgeDays=${policy.maxAgeDays}, minConfidence=${policy.minConfidence.toFixed(2)}`,
  ];

  const fresh = claimCase.evidence.filter(
    (e) => e.publishedDaysAgo <= policy.maxAgeDays && e.confidence >= policy.minConfidence,
  );
  const staleCount = claimCase.evidence.length - fresh.length;
  trace.push(`3. Evidence filter: ${fresh.length} fresh/confident, ${staleCount} filtered out.`);

  if (fresh.length === 0) {
    trace.push("4. Verdict: Stale / Insufficient (no evidence satisfies time & confidence policy).");
    return { verdict: "Stale / Insufficient", freshCount: 0, staleCount, trace };
  }

  const hasContradiction = fresh.some((e) => e.stance === "contradicts");
  const hasSupport = fresh.some((e) => e.stance === "supports");

  if (hasContradiction) {
    trace.push("4. Verdict: Contradicted (fresh high-confidence evidence refutes claim).");
    return { verdict: "Contradicted", freshCount: fresh.length, staleCount, trace };
  }
  if (hasSupport) {
    trace.push("4. Verdict: Supported (fresh evidence corroborates claim).");
    return { verdict: "Supported", freshCount: fresh.length, staleCount, trace };
  }
  trace.push("4. Verdict: Stale / Insufficient (only neutral evidence available).");
  return { verdict: "Stale / Insufficient", freshCount: fresh.length, staleCount, trace };
}
