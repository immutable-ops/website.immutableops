// Each explanation corresponds to a step in the service's flow.
export const steps = {
  devsecops: [
    "A reviewer checks the proposed change and the tests that demonstrate its behaviour.",
    "The build scans dependencies and records findings against the exact artifact being released.",
    "Only the reviewed artifact moves forward. Keep the previous version available for rollback.",
  ],
  platform: [
    "A pull request records the desired workload version and resource limits.",
    "The controller compares the approved configuration with the live cluster and reports drift.",
    "Readiness checks determine when a new instance can receive traffic.",
  ],
  cloud: [
    "Map network paths, identities and data stores for a single application.",
    "Run a representative workload and compare latency and cost with the existing environment.",
    "Move traffic in stages and agree when to reverse the change.",
  ],
  fraud: [
    "Map incoming fields and compare event counts with the source system.",
    "Evaluate a candidate rule in observation mode and sample the resulting alerts.",
    "Analysts review the evidence, record outcomes and flag false positives.",
  ],
  leadership: [
    "Agree on a measurable business outcome and name the decision owner.",
    "Compare delivery time, operating costs and the impact of vendor dependencies.",
    "Sequence the work by dependency and agree on checkpoints with leadership.",
  ],
  ai: [
    "Choose one repeatable task and measure its current cost and quality.",
    "Review results on the same examples, including ambiguous requests and missing data.",
    "Compare the evidence with the agreed threshold before expanding or stopping.",
  ],
  sre: [
    "Trace the steps a customer takes to complete a task.",
    "Measure successful completions and agree on the minimum acceptable service level.",
    "Route sustained problems to an owner with a tested recovery procedure.",
  ],
  diligence: [
    "Collect design decisions, contracts and incident records.",
    "Rank dependencies by business impact and identify missing evidence.",
    "Document conditions for proceeding and assign remediation owners.",
  ],
  continuity: [
    "Select a realistic outage and agree on recovery objectives.",
    "Rehearse access, restore data and verify the application can serve requests.",
    "Compare recovered records with acknowledged writes before reopening traffic.",
  ],
  observability: [
    "Record request duration, errors and trace identifiers at service boundaries.",
    "Use the trace to locate the dependency causing a slowdown.",
    "Validate the mitigation against customer experience and update the runbook.",
  ],
  finops: [
    "Group resource use by workload and accountable team.",
    "Divide spend by completed business transactions over the same period.",
    "Compare the forecast with budget and protect required recovery capacity.",
  ],
  payments: [
    "Assign a stable business reference so retries can be recognised.",
    "Track the response against that reference and hold ambiguous outcomes for investigation.",
    "Match the final state with settlement records and investigate unmatched entries.",
  ],
};
