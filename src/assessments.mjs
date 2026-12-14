export const checks = {
  DevSecOps: [
    [
      "Are changes reviewed before release?",
      "Require a second reviewer for production changes.",
    ],
    [
      "Do builds check code and dependencies?",
      "Add code and dependency scanning to one pipeline.",
    ],
    [
      "Can you trace a release to its source?",
      "Record the commit and artifact digest for each release.",
    ],
    [
      "Do exceptions expire?",
      "Assign an owner and expiry date to every exception.",
    ],
    [
      "Has rollback been rehearsed?",
      "Restore a previous version in staging and verify it.",
    ],
  ],
  AI: [
    [
      "Is the business outcome measurable?",
      "Set a baseline and target for one workflow.",
    ],
    [
      "Is the pilot data approved?",
      "Inventory inputs and agree permitted uses with data owners.",
    ],
    [
      "Do you test representative cases?",
      "Build a reviewed evaluation set including edge cases.",
    ],
    [
      "Is a human reviewer accountable?",
      "Assign a reviewer for uncertain outputs.",
    ],
    [
      "Can the team stop the pilot?",
      "Define stop conditions and a manual fallback.",
    ],
  ],
  Cloud: [
    [
      "Are workload dependencies documented?",
      "Map identity, DNS, data stores and network paths.",
    ],
    [
      "Are recovery targets agreed?",
      "Agree recovery times and acceptable data loss with service owners.",
    ],
    [
      "Can environments be rebuilt?",
      "Recreate a test environment from versioned configuration.",
    ],
    [
      "Is spend attributed to teams?",
      "Tag resources and establish a monthly baseline.",
    ],
    [
      "Has cutover been rehearsed?",
      "Test routing changes and reversal on a pilot workload.",
    ],
  ],
  Fraud: [
    [
      "Are transaction feeds reconciled?",
      "Compare source counts with received events by channel.",
    ],
    [
      "Are rule changes reviewed?",
      "Introduce peer review and a record of rule changes.",
    ],
    [
      "Do analysts own alert queues?",
      "Name a queue owner and escalation route.",
    ],
    [
      "Are false positives measured?",
      "Sample closed alerts and record review outcomes.",
    ],
    [
      "Is degraded operation rehearsed?",
      "Agree and test an outage procedure with risk owners.",
    ],
  ],
};
