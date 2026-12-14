import { readFileSync } from "node:fs";
const core = JSON.parse(readFileSync("src/core.json"));
export const services = [
  [
    "devsecops",
    "Code review|Security checks|Release",
    "A pipeline template, release criteria and a process for recording exceptions.",
    "Start with a pipeline review or embed an engineer for rollout.",
    "DevSecOps",
  ],
  [
    "platform",
    "Git repository|GitOps controller|Cluster",
    "A reference cluster design, workload templates and an upgrade runbook.",
    "Choose a platform design workshop or ongoing cluster management.",
  ],
  [
    "cloud",
    "Dependencies|Pilot workload|Cutover",
    "A migration sequence, cost baseline and tested rollback checklist.",
    "Begin with a workload assessment or plan a phased migration.",
    "Cloud",
  ],
  [
    "fraud",
    "Transaction feed|Rule engine|Analyst queue",
    "A field mapping, integration test pack and rollout plan with analyst handover.",
    "Start with a vendor integration review or run a deployment pilot.",
    "Fraud",
  ],
  [
    "leadership",
    "Business goals|Trade-offs|Roadmap",
    "A decision register, vendor scorecard and prioritised investment plan.",
    "Arrange recurring fractional CTO support or a focused architecture review.",
  ],
  [
    "ai",
    "Use cases|Evaluation|Pilot decision",
    "A shortlist of use cases, governance checklist and measurable pilot plan.",
    "Run an AI strategy workshop or retain an adviser through the pilot.",
    "AI",
  ],
].map(([id, flow, output, engagement, assessment], i) => {
  const [icon, title, summary, approach] = core[i];
  return {
    id,
    flow,
    output,
    engagement,
    assessment,
    icon,
    title,
    summary,
    approach,
  };
});
const specialistIcons = [
  "M2 12h5l3-9 4 18 3-9h5",
  "M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0ZM16 16l6 6M6 10l3 3 5-6",
  "M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v6l3 2",
  "M2 3v18h20M6 16l5-7 4 4 7-9M17 4h5v5",
  "M3 5h18v14H3zM3 9h18M8 14h3M15 14h2",
  "M3 7h17l-4-4M21 17H4l4 4M3 7v2m18 8v-2",
];
export const specialties = [
  [
    "sre",
    "Site reliability engineering",
    "Identify where customer journeys fail and define how the team will respond.",
    "Map user journeys to service indicators and review recurring incidents.",
    "User journey|Service level|On-call response",
    "Service objectives, alert thresholds and an on-call playbook.",
    "Reliability review or embedded SRE coaching.",
  ],
  [
    "diligence",
    "Technology due diligence",
    "Understand the engineering risks behind a purchase or partnership.",
    "Review architecture, delivery history, ownership and supplier dependencies.",
    "Evidence|Risk review|Decision",
    "A risk register with evidence gaps and remediation priorities.",
    "Time-boxed independent review.",
  ],
  [
    "continuity",
    "Business continuity and disaster recovery",
    "Plan how to keep critical operations running during an outage.",
    "Set recovery time and data loss targets with business owners and rehearse restoration.",
    "Outage scenario|Recovery|Reconciliation",
    "A recovery sequence, exercise plan and evidence checklist.",
    "Facilitated tabletop exercise or recovery rehearsal.",
  ],
  [
    "observability",
    "Observability and monitoring",
    "Trace a failed customer request across services without searching every log.",
    "Connect metrics, logs and traces, then tune alerts against user impact.",
    "Telemetry|Correlation|Response",
    "A telemetry design, dashboard and escalation guide.",
    "Instrumentation sprint or alert review.",
  ],
  [
    "finops",
    "FinOps and cloud cost optimisation",
    "Find which workloads drive spend and where savings would affect resilience.",
    "Attribute usage by team and compare cost per transaction with capacity requirements.",
    "Usage|Unit cost|Budget",
    "A cost allocation model, budget alerts and ranked savings opportunities.",
    "Cost review or monthly optimisation sessions.",
  ],
  [
    "payments",
    "Payments infrastructure consulting",
    "Plan for delayed responses, duplicate messages and settlement exceptions.",
    "Map transaction states, review retry behaviour and rehearse reconciliation.",
    "Payment request|Switch|Reconciliation",
    "A transaction flow diagram, exception matrix and cutover checklist.",
    "Architecture review or integration planning workshop.",
  ],
].map(([id, title, summary, approach, flow, output, engagement], i) => ({
  id,
  title,
  summary,
  approach,
  flow,
  output,
  engagement,
  icon: specialistIcons[i],
}));
export const industries = [
  [
    "Banking and financial services",
    "Rehearse failover and reconcile balances before a core platform change.",
    "continuity",
  ],
  [
    "Fintech and payments",
    "Track delayed responses across switches, processors and settlement files.",
    "payments",
  ],
  [
    "Insurance",
    "Route suspicious claims to analysts with the evidence they need.",
    "fraud",
  ],
  [
    "Telecommunications",
    "Trace service degradation across high-volume customer journeys.",
    "observability",
  ],
  [
    "Technology startups",
    "Decide when to hire, what to build and where to use a vendor.",
    "leadership",
  ],
  [
    "Enterprise organisations",
    "Choose an AI pilot with an accountable owner and a measurable outcome.",
    "ai",
  ],
];
export const technologies = [
  [
    "Cloud",
    "AWS · Google Cloud · Azure",
    "Compare regional coverage, identity integration and recovery options before placing a workload.",
    "cloud",
  ],
  [
    "Containers",
    "Kubernetes · Docker · Rancher",
    "Package workloads and manage consistent deployment policies across clusters.",
    "platform",
  ],
  [
    "Automation",
    "Terraform · Ansible · Argo CD",
    "Review infrastructure changes in Git and reconcile running environments with approved configuration.",
    "devsecops",
  ],
  [
    "Security",
    "Vault · Trivy · SonarQube",
    "Manage secrets, scan container images and surface code quality issues in CI.",
    "devsecops",
  ],
  [
    "Observability",
    "Grafana · Prometheus · OpenTelemetry",
    "Connect customer-facing errors to service traces and infrastructure metrics.",
    "observability",
  ],
  [
    "Data",
    "PostgreSQL · Kafka · Redis",
    "Separate durable records from event delivery and temporary caches.",
    "payments",
  ],
  [
    "AI",
    "OpenAI · Gemini · LangChain",
    "Compare model behaviour on the same evaluation set before selecting an integration.",
    "ai",
  ],
];
export const studies = [
  [
    "Payments",
    "When a payment times out",
    "A switch accepts a transfer, but its response arrives after the channel times out. A second submission could create a duplicate.",
    "Store the original reference, mark the outcome as pending and reconcile late responses against that record.",
    "Replay the delayed response in a test environment. Check for a single posting and a matching settlement entry.",
    "payments",
  ],
  [
    "Fraud",
    "Rolling out a fraud engine",
    "A new rule generates more alerts than the operations team can investigate.",
    "Run the candidate rule in observation mode. Compare alerts with reviewed cases and measure handling time per queue.",
    "Agree an alert volume limit with analysts and rehearse disabling the rule before enabling live decisions.",
    "fraud",
  ],
  [
    "Platform",
    "Moving a service to Kubernetes",
    "A team needs to move a busy API without disrupting existing clients.",
    "Start with one stateless endpoint. Mirror representative synthetic traffic and compare latency and error rates with the current service.",
    "Shift a small share of traffic, then rehearse returning it to the old endpoint. Verify open requests finish.",
    "platform",
  ],
  [
    "AI",
    "Evaluating an internal assistant",
    "Support staff spend time searching policy documents. An inaccurate answer could lead to an incorrect escalation.",
    "Limit the pilot to approved documents. Require source references and route uncertain answers to a reviewer.",
    "Compare handling time, citation accuracy and escalation quality against manual search on the same questions.",
    "ai",
  ],
];
export const insights = [
  [
    "Engineering article",
    "What belongs in a release gate?",
    "Start with a failure your team has already seen. Turn it into a reproducible test, then run it against the proposed build and a known bad example.",
    "For the first week, record which changes would have been blocked. Review false positives with the engineers who would fix them. Give each exception an owner and an expiry date.",
    "devsecops",
  ],
  [
    "Architecture blueprint",
    "Following a transaction across services",
    "Keep the business reference stable across retries. Give each attempt a distinct trace so operations can distinguish a replay from a new transaction.",
    "Draw the request, asynchronous response and settlement paths separately. At each boundary, record who owns a missing acknowledgement and which record resolves the final state.",
    "payments",
  ],
  [
    "Technical whitepaper",
    "What makes a recovery exercise credible?",
    "A database restore measures only part of an outage. The recovery clock starts with the interruption and ends when the business can complete a verified transaction.",
    "Record detection, escalation, access approval, restoration, routing and reconciliation timestamps. Compare the most recent recovered record with the last acknowledged write. This reveals the actual data gap independently of elapsed time.",
    "continuity",
  ],
  [
    "Industry perspective",
    "The operational cost of another fraud rule",
    "A rule that catches additional suspicious activity may also shift work to analysts. Estimate the new review load by multiplying additional daily alerts by median handling time.",
    "Split results by channel and time of day. A manageable daily average can hide a queue that grows throughout the busiest hour. Set a review date before activating the rule.",
    "fraud",
  ],
  [
    "Governance guide",
    "Designing an AI pilot with a stopping rule",
    "Name the person who can stop the pilot. Agree which errors require immediate review, which inputs are permitted and when evaluation records will be deleted.",
    "Compare the pilot with the current process on a fixed set of examples. Include incomplete questions and requests outside scope. Record the decision to expand, revise or stop alongside the evidence.",
    "ai",
  ],
];
