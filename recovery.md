# What makes a recovery exercise credible?

ImmutableOps | Engineering paper and exercise worksheet

## Define the service boundary

A green infrastructure dashboard can coexist with an unavailable service. Pick one journey a customer or operator must be able to complete. Write down what counts as success before the exercise. For a payment, that might include a response, a single ledger entry and an item in the correct reconciliation batch. Use synthetic records in an isolated exercise.

## Measure elapsed time and data loss separately

Agree the recovery time objective (RTO) and recovery point objective (RPO) with the service owner. Use a common clock. Record both the interruption and the point at which the business validates service. Report detection and approval delays alongside restoration time.

Compare the last acknowledged write before interruption to the last contiguous record recovered. Sequence gaps matter even if the most recent timestamp looks correct. Investigate missing references separately from delayed events. If timestamps cannot be trusted, report that measurement as unknown.

## Worked example

In a fictional exercise, requests stop at 09:00. An alert arrives at 09:03. The database is restored at 09:16, but routing and downstream validation take another 12 minutes. The measured interruption is 28 minutes. If the last contiguous recovered write is at 08:58 and acknowledged writes continue until 09:00, two minutes of writes require investigation. Meeting a 30-minute time objective would say nothing about meeting a one-minute data loss objective.

## Trace hidden dependencies

For each dependency record its owner, access path and recovery procedure. Include DNS, identity, certificate issuance, network routing, backups, encryption keys, queue offsets and external providers. Rehearse access without assuming that the primary identity service is reachable.

## Decide whether to resume

Before reopening traffic, confirm which site can accept writes. Check for duplicate processing, stale queues and unresolved transactions. Stop if data ownership is ambiguous. Returning traffic to the old site after new writes requires reconciliation and a tested reverse replication plan.

## Exercise record

| Evidence | Observation | Owner |
| --- | --- | --- |
| Journey and success criteria | | |
| RTO and RPO agreed before exercise | | |
| Interruption and detection times | | |
| Restore start and completion | | |
| Last acknowledged and recovered references | | |
| Missing or duplicate records | | |
| Business validation time | | |
| Resume or stop decision | | |
| Corrective action and retest date | | |

Retain the evidence in the approved internal repository. Keep sensitive identifiers out of summaries shared beyond the operating team.
