# Resiliency Baseline Clarification Questions

You opted into the Resiliency Baseline extension. These questions are required before finalizing the requirements document. Please answer each one by filling in the letter choice after the `[Answer]:` tag.

---

## Question R1 — RTO/RPO Goals and Disaster Recovery Strategy (RESILIENCY-02)
What are your Recovery Time Objective (RTO) and Recovery Point Objective (RPO) goals?

A) RPO/RTO: Hours — Backup & Restore strategy. Lowest cost. Data backed up, no services kept deployed. Redeploy from scratch and restore from backups on failure. Suitable for non-critical workloads.

B) RPO/RTO: Tens of minutes — Pilot Light strategy. Data live, services idle. Infrastructure deployed but not running; scaled up on failover. Suitable for important workloads.

C) RPO/RTO: Minutes — Warm Standby strategy. Data live, services run at reduced capacity; scaled up during failover. Suitable for business-critical applications.

D) RPO/RTO: Near real-time — Multi-site Active/Active strategy. Highest cost. Data live, live services in multiple regions simultaneously. Suitable for mission-critical, zero-downtime requirements.

E) N/A — Single-region deployment is acceptable, no cross-region DR needed. Rely on multi-zone availability within one region.

F) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R2 — Change Management Process (RESILIENCY-03)
How should production changes for this workload be governed?

A) Use our existing organizational change management process — provide the name/tool (e.g., ServiceNow, Jira Change, internal CAB) after [Answer]:

B) No formal process exists — propose a lightweight change management process for the team to adopt

C) N/A — this workload is exempt from formal change management (e.g., internal tooling, prototype). Document the exemption rationale after [Answer]:

D) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R3 — CI/CD and Deployment Tooling (RESILIENCY-04)
What CI/CD tooling and deployment process should this workload use?

A) Use our existing CI/CD pipeline — provide the tool (e.g., GitHub Actions, GitLab CI, Jenkins, CodePipeline) after [Answer]:

B) No pipeline exists — propose a CI/CD pipeline appropriate to the chosen stack

C) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R4 — Rollback Mechanism (RESILIENCY-04)
How should a failed production deployment be rolled back?

A) Redeploy previous version (version-pinned rollback)

B) Blue/green swap back to the previous environment

C) Canary auto-rollback on health/metric regression

D) Database-aware rollback required (schema/data migration reversal)

E) Use our organization's existing rollback procedure — provide reference after [Answer]:

F) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R5 — Deployment Style (RESILIENCY-04)
What deployment strategy is acceptable for this workload's risk profile?

A) Direct / in-place (lowest cost, highest blast radius) — acceptable for non-critical or local workloads

B) Rolling (gradual instance replacement)

C) Blue/green (zero-downtime cutover, higher cost)

D) Canary (progressive traffic shift with automated rollback)

E) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R6 — Regional Topology (RESILIENCY-08)
Does this workload require multi-region deployment, or is single-region with multi-zone redundancy sufficient?

A) Single-region, multi-zone — tolerates zone failure, not full-region failure. Lower cost.

B) Multi-region active-passive — survives region failure with failover. Higher cost.

C) Multi-region active-active — survives region failure with no downtime. Highest cost.

D) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R7 — Incident Response Process (RESILIENCY-15)
How are production incidents handled for this workload?

A) Use our existing incident response process — provide the reference (e.g., PagerDuty, internal on-call runbooks) after [Answer]:

B) No formal process exists — propose a lightweight incident response and Correction of Errors (COE) process

C) Other (please describe after [Answer]: tag below)

[Answer]: 

---

## Question R8 — Resiliency Testing Approach (RESILIENCY-14)
How will resiliency mechanisms (failover, recovery) be validated?

A) Use our existing DR testing / game day / chaos engineering practice — provide the reference after [Answer]:

B) No practice exists — propose a DR testing schedule and chaos experiment plan

C) Defer to the Operations phase — capture test scenarios now, execute later

D) Other (please describe after [Answer]: tag below)

[Answer]: 
