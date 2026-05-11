# 📕 Incident Triage Runbook

> **Version:** 1.0  
> **Last Updated:** 2026-05-11  
> **Owner:** Platform Engineering / SRE Team

---

## Table of Contents

1. [Overview](#overview)
2. [Severity Definitions](#severity-definitions)
3. [Triage Workflow](#triage-workflow)
4. [Escalation Matrix](#escalation-matrix)
5. [Playbooks by Incident Type](#playbooks-by-incident-type)
6. [Communication Templates](#communication-templates)
7. [Post-Incident Process](#post-incident-process)

---

## Overview

This runbook provides a structured approach to triaging production incidents. It defines severity levels, outlines the triage workflow, and provides specific playbooks for common incident types.

### When to Use This Runbook

- An automated alert fires from Prometheus/Alertmanager/PagerDuty
- A customer reports a service disruption
- Internal monitoring detects anomalous behavior
- A security event is escalated

### Key Principles

| Principle | Description |
|-----------|-------------|
| **Acknowledge Fast** | Acknowledge alerts within 5 minutes |
| **Classify Accurately** | Use the severity matrix — don't over- or under-classify |
| **Communicate Early** | Stakeholders prefer early "we're looking into it" over late "we found the cause" |
| **Mitigate First** | Restore service before root-cause analysis |
| **Document Everything** | Timeline and actions taken are critical for post-incident review |

---

## Severity Definitions

### SEV-1 · Critical 🔴

| Attribute | Detail |
|-----------|--------|
| **Impact** | Complete service outage or data loss affecting all/most customers |
| **Response SLA** | 15 minutes |
| **Examples** | Full API outage, database corruption, security breach, multi-region failure |
| **Escalation** | Page on-call lead + engineering manager immediately |
| **Communication** | Status page update within 15 min; stakeholder bridge call |

### SEV-2 · High 🟠

| Attribute | Detail |
|-----------|--------|
| **Impact** | Major degradation; significant subset of customers affected |
| **Response SLA** | 30 minutes |
| **Examples** | Error rate 10-50%, elevated latency, DB connection exhaustion, cert expiring <7 days |
| **Escalation** | Notify on-call lead within 15 minutes |
| **Communication** | Status page update within 30 min if customer-facing |

### SEV-3 · Moderate 🟡

| Attribute | Detail |
|-----------|--------|
| **Impact** | Partial service impact; workaround available |
| **Response SLA** | 2 hours |
| **Examples** | Elevated error rate 1-10%, disk/memory warnings, pod restart loops, queue backlogs |
| **Escalation** | Assign to on-call engineer during business hours |
| **Communication** | Internal notification only |

### SEV-4 · Low 🟢

| Attribute | Detail |
|-----------|--------|
| **Impact** | Minimal customer impact; informational |
| **Response SLA** | 8 hours (next business day) |
| **Examples** | Informational alerts, cert expiring >7 days, low error rates |
| **Escalation** | Add to next sprint triage |
| **Communication** | None required |

---

## Triage Workflow

```
┌──────────────────┐
│  Alert Received   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  1. Acknowledge   │  ← Within 5 minutes
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  2. Classify      │  ← Use severity matrix
│     Severity      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  3. Open Incident │  ← #inc-YYYY-MM-DD channel
│     Channel       │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  4. Investigate   │  ← Check dashboards, logs, recent deploys
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  5. Mitigate      │  ← Rollback / restart / scale / block
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  6. Verify        │  ← Confirm metrics return to normal
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  7. Close &       │  ← Document timeline, schedule PIR
│     Follow-up     │
└──────────────────┘
```

### Step-by-Step

#### 1. Acknowledge
- [ ] Acknowledge the alert in PagerDuty / monitoring system
- [ ] Record the alert start time (UTC)
- [ ] Note: Who is the on-call engineer handling this?

#### 2. Classify Severity
- [ ] Review alert payload (labels, annotations, current values)
- [ ] Determine customer impact and blast radius
- [ ] Assign severity using the matrix above
- [ ] If unsure, **classify higher** and downgrade later

#### 3. Open Incident Channel
- [ ] Create `#inc-YYYY-MM-DD-<short-name>` Slack channel
- [ ] Post initial incident summary (see templates below)
- [ ] Assign roles: Incident Commander (IC), Communications Lead

#### 4. Investigate
- [ ] Check for recent deployments or config changes
- [ ] Review relevant Grafana dashboards
- [ ] Examine application and infrastructure logs
- [ ] Check for correlated alerts
- [ ] Test affected endpoints / services

#### 5. Mitigate
- [ ] Apply immediate fix: rollback, restart, scale up, feature flag, IP block
- [ ] If rollback needed: `kubectl rollout undo deployment/<name>`
- [ ] Document what mitigation was applied and when

#### 6. Verify
- [ ] Confirm key metrics (error rate, latency, availability) return to baseline
- [ ] Verify customer-facing behavior is restored
- [ ] Monitor for 15-30 minutes for recurrence

#### 7. Close & Follow-up
- [ ] Resolve the alert in the monitoring system
- [ ] Post final summary in incident channel
- [ ] Update status page to "Resolved"
- [ ] Schedule post-incident review (within 48 hours for SEV-1/SEV-2)
- [ ] Create follow-up tickets (Jira/Linear) for permanent fixes

---

## Escalation Matrix

| Severity | Primary | Secondary | Executive |
|----------|---------|-----------|-----------|
| **SEV-1** | On-call lead (immediate) | Engineering Manager (5 min) | VP Eng / CTO (15 min) |
| **SEV-2** | On-call lead (15 min) | Engineering Manager (30 min) | — |
| **SEV-3** | On-call engineer (2 hr) | Team lead (4 hr) | — |
| **SEV-4** | Sprint triage | — | — |

### When to Escalate Further

- Mitigation attempt fails after 15 minutes (SEV-1) or 30 minutes (SEV-2)
- Impact is spreading to additional services / regions
- Root cause is unclear and specialized expertise is needed
- Data loss is confirmed or suspected

---

## Playbooks by Incident Type

### 🔌 Service Outage

**Symptoms:** 5xx errors, health check failures, zero throughput

1. Check service health endpoint: `curl -s https://<service>/healthz`
2. Review recent deployments: `kubectl rollout history deployment/<name>`
3. Check pod status: `kubectl get pods -n <namespace>`
4. View pod logs: `kubectl logs -f <pod> -n <namespace>`
5. Verify DNS resolution: `nslookup <service-domain>`
6. Check load balancer targets: `aws elbv2 describe-target-health`
7. **Mitigate:** Rollback if recent deploy; restart pods; scale up replicas

### ⚡ Performance Degradation

**Symptoms:** High p99 latency, slow responses, timeouts

1. Check resource utilization: `kubectl top pods -n <namespace>`
2. Review APM traces for slow spans
3. Check database query performance: `SELECT * FROM pg_stat_activity WHERE state = 'active'`
4. Review connection pool metrics in Grafana
5. Check for noisy neighbors / resource contention
6. **Mitigate:** Scale up; optimize queries; increase connection pool; enable caching

### 🖥️ Infrastructure Issues

**Symptoms:** High CPU/memory, disk full, node pressure, OOM kills

1. Check node status: `kubectl get nodes`
2. Review resource usage: `kubectl top nodes`
3. Check for OOM events: `dmesg | grep -i 'oom\|killed'`
4. Review disk usage: `df -h`
5. Check memory: `free -m`
6. **Mitigate:** Scale node pool; evict low-priority pods; clean disk; increase limits

### 🔒 Security Incidents

**Symptoms:** Auth anomalies, brute-force attempts, cert issues

1. Review SIEM alerts and auth logs
2. Check WAF and access logs for attack patterns
3. Verify TLS certificates: `openssl s_client -connect <host>:443`
4. Review firewall / security group rules
5. Scan for exposed secrets or credentials
6. **Mitigate:** Block IPs; rotate credentials; revoke sessions; enable stricter rate limits

### 🗄️ Data Issues

**Symptoms:** Replication lag, backup failures, consistency errors

1. Check replication lag: `SELECT pg_last_xlog_replay_location()`
2. Verify backup status in monitoring dashboard
3. Review transaction logs for anomalies
4. Test data consistency across replicas
5. **Mitigate:** Pause writes if corruption; failover to replica; restore from backup

---

## Communication Templates

### Initial Incident Notification

```
🚨 INCIDENT — [SEV-X] [Short Description]

• Status: Investigating
• Impact: [Who/what is affected]
• Start Time: [UTC timestamp]
• Channel: #inc-YYYY-MM-DD-name
• IC: [Name]

We are actively investigating. Next update in [X] minutes.
```

### Status Update

```
📋 UPDATE — [SEV-X] [Short Description]

• Status: [Investigating / Identified / Mitigating / Resolved]
• Current Impact: [Updated impact assessment]
• Root Cause: [If identified]
• Actions Taken: [What has been done]
• Next Steps: [What's happening next]
• Next Update: [Time]
```

### Resolution Notice

```
✅ RESOLVED — [SEV-X] [Short Description]

• Duration: [Start time] → [End time] ([X] minutes)
• Root Cause: [Brief summary]
• Resolution: [What fixed it]
• Follow-up: [Tickets / PIR scheduled]

Monitoring for recurrence. Post-incident review scheduled for [date].
```

---

## Post-Incident Process

### Post-Incident Review (PIR)

Schedule within **48 hours** for SEV-1 and SEV-2 incidents.

#### PIR Document Template

1. **Summary** — What happened? One paragraph.
2. **Timeline** — Minute-by-minute account of events.
3. **Root Cause** — Technical root cause analysis.
4. **Contributing Factors** — What made the impact worse?
5. **What Went Well** — Detection, response, mitigation wins.
6. **What Needs Improvement** — Gaps in tooling, process, or knowledge.
7. **Action Items** — Specific, assigned, time-boxed follow-ups.

#### PIR Ground Rules

- **Blameless** — Focus on systems, not individuals
- **Honest** — Accurate timelines and root causes
- **Action-Oriented** — Every finding produces an action item
- **Time-boxed** — 60 minutes maximum

---

## Quick Reference

| Action | SEV-1 | SEV-2 | SEV-3 | SEV-4 |
|--------|-------|-------|-------|-------|
| Response SLA | 15 min | 30 min | 2 hr | 8 hr |
| Status page update | ✅ | ✅ | ❌ | ❌ |
| Bridge call | ✅ | Optional | ❌ | ❌ |
| Exec notification | ✅ | ❌ | ❌ | ❌ |
| PIR required | ✅ | ✅ | Optional | ❌ |
| Customer comms | ✅ | ✅ | ❌ | ❌ |

---

*This runbook is a living document. Update it as processes evolve. Last reviewed: 2026-05-11.*
