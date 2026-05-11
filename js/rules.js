/**
 * Incident Triage Rules Engine
 * 
 * Defines severity classification rules, escalation paths,
 * diagnostic checks, and triage checklists for incident response.
 */

const SEVERITY_LEVELS = {
  SEV1: {
    label: "SEV-1 · Critical",
    color: "#ff3b5c",
    icon: "🔴",
    description: "Customer-facing outage or data loss. Immediate response required.",
    slaMinutes: 15,
    escalation: "Page on-call lead + engineering manager immediately",
    commsRequired: true,
  },
  SEV2: {
    label: "SEV-2 · High",
    color: "#ff9f1c",
    icon: "🟠",
    description: "Major degradation of service. Significant customer impact.",
    slaMinutes: 30,
    escalation: "Notify on-call lead within 15 minutes",
    commsRequired: true,
  },
  SEV3: {
    label: "SEV-3 · Moderate",
    color: "#ffcc02",
    icon: "🟡",
    description: "Partial service impact. Workaround available.",
    slaMinutes: 120,
    escalation: "Assign to on-call engineer during business hours",
    commsRequired: false,
  },
  SEV4: {
    label: "SEV-4 · Low",
    color: "#4ecdc4",
    icon: "🟢",
    description: "Minor issue with minimal customer impact.",
    slaMinutes: 480,
    escalation: "Add to next sprint triage",
    commsRequired: false,
  },
};

/**
 * Classification Rules
 * Each rule has a condition function and a resulting severity.
 * Rules are evaluated in priority order (first match wins).
 */
const CLASSIFICATION_RULES = [
  // ─── SEV-1 Rules ───
  {
    id: "R-001",
    name: "Complete Service Outage",
    severity: "SEV1",
    condition: (alert) =>
      alert.status === "firing" &&
      (alert.labels?.severity === "critical" || alert.labels?.severity === "page") &&
      (alert.labels?.service_impact === "full_outage" ||
        alert.annotations?.description?.toLowerCase().includes("outage")),
    reason: "Full service outage detected — critical customer impact",
  },
  {
    id: "R-002",
    name: "Data Loss or Corruption",
    severity: "SEV1",
    condition: (alert) =>
      alert.labels?.alert_type === "data_loss" ||
      alert.labels?.alert_type === "data_corruption" ||
      alert.annotations?.description?.toLowerCase().includes("data loss"),
    reason: "Potential data loss or corruption — immediate action required",
  },
  {
    id: "R-003",
    name: "Security Breach",
    severity: "SEV1",
    condition: (alert) =>
      alert.labels?.alert_type === "security" &&
      (alert.labels?.severity === "critical" || alert.labels?.severity === "page"),
    reason: "Critical security incident — immediate containment required",
  },
  {
    id: "R-004",
    name: "Error Rate Spike (>50%)",
    severity: "SEV1",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("error_rate") &&
      parseFloat(alert.annotations?.current_value) > 50,
    reason: "Error rate exceeds 50% — likely full outage",
  },
  {
    id: "R-005",
    name: "Multiple Region Failure",
    severity: "SEV1",
    condition: (alert) => {
      const regions = alert.labels?.affected_regions;
      return Array.isArray(regions) && regions.length > 1;
    },
    reason: "Multi-region failure detected — widespread impact",
  },
  {
    id: "R-006",
    name: "DDoS Attack Detected",
    severity: "SEV1",
    condition: (alert) =>
      alert.type === "ddos_attack" ||
      (alert.status === "under_attack" && alert.requests_per_second > 10000),
    reason: "DDoS attack in progress — immediate mitigation required",
  },
  {
    id: "R-007",
    name: "Firewall Breach",
    severity: "SEV1",
    condition: (alert) =>
      alert.type === "firewall_breach" ||
      (alert.status === "critical" && alert.intrusion_attempts > 0),
    reason: "Firewall breach detected — critical security incident",
  },
  {
    id: "R-008",
    name: "Brute-Force Attack",
    severity: "SEV1",
    condition: (alert) =>
      alert.type === "bruteforce_attack" ||
      (alert.status === "under_attack" && alert.failed_login_attempts > 100),
    reason: "Brute-force attack detected — credential stuffing in progress",
  },
  {
    id: "R-009",
    name: "Port Scanning Activity",
    severity: "SEV2",
    condition: (alert) =>
      alert.type === "port_scanning" ||
      (alert.status === "security_alert" && alert.port_scan_attempts > 0),
    reason: "Port scanning detected — possible reconnaissance activity",
  },

  // ─── SEV-2 Rules ───
  {
    id: "R-010",
    name: "High Error Rate (10-50%)",
    severity: "SEV2",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("error_rate") &&
      parseFloat(alert.annotations?.current_value) > 10 &&
      parseFloat(alert.annotations?.current_value) <= 50,
    reason: "Error rate between 10-50% — significant degradation",
  },
  {
    id: "R-011",
    name: "Elevated Latency",
    severity: "SEV2",
    condition: (alert) =>
      alert.status === "firing" &&
      (alert.labels?.alertname?.toLowerCase().includes("latency") ||
        alert.labels?.alertname?.toLowerCase().includes("slow")) &&
      alert.labels?.severity === "warning",
    reason: "Service latency exceeding acceptable thresholds",
  },
  {
    id: "R-012",
    name: "Database Connection Pool Exhaustion",
    severity: "SEV2",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("connection_pool") ||
      alert.labels?.alertname?.toLowerCase().includes("db_connections"),
    reason: "Database connection pool nearing exhaustion",
  },
  {
    id: "R-013",
    name: "Partial Service Degradation",
    severity: "SEV2",
    condition: (alert) =>
      alert.status === "firing" &&
      alert.labels?.severity === "critical" &&
      alert.labels?.service_impact === "degraded",
    reason: "Critical alert with degraded service impact",
  },
  {
    id: "R-014",
    name: "Certificate Expiring Soon",
    severity: "SEV2",
    condition: (alert) => {
      if (!alert.labels?.alertname?.toLowerCase().includes("cert")) return false;
      const days = parseFloat(alert.annotations?.days_remaining);
      return !isNaN(days) && days <= 7;
    },
    reason: "TLS certificate expiring within 7 days",
  },

  // ─── SEV-3 Rules ───
  {
    id: "R-020",
    name: "Elevated Error Rate (1-10%)",
    severity: "SEV3",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("error_rate") &&
      parseFloat(alert.annotations?.current_value) > 1 &&
      parseFloat(alert.annotations?.current_value) <= 10,
    reason: "Error rate slightly elevated but within tolerable range",
  },
  {
    id: "R-021",
    name: "Disk Space Warning",
    severity: "SEV3",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("disk") &&
      alert.labels?.severity === "warning",
    reason: "Disk usage approaching capacity",
  },
  {
    id: "R-022",
    name: "Memory Pressure",
    severity: "SEV3",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("memory") &&
      alert.labels?.severity === "warning",
    reason: "Memory usage elevated — monitor for OOM risk",
  },
  {
    id: "R-023",
    name: "Pod Restart Loop",
    severity: "SEV3",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("restart") ||
      alert.labels?.alertname?.toLowerCase().includes("crashloop"),
    reason: "Pod experiencing restart loop — investigate root cause",
  },
  {
    id: "R-024",
    name: "Queue Backlog Growing",
    severity: "SEV3",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("queue") &&
      alert.labels?.severity === "warning",
    reason: "Message queue backlog growing — potential processing delay",
  },

  // ─── SEV-4 Rules ───
  {
    id: "R-030",
    name: "Informational Alert",
    severity: "SEV4",
    condition: (alert) =>
      alert.labels?.severity === "info" || alert.labels?.severity === "none",
    reason: "Informational alert — no immediate action required",
  },
  {
    id: "R-031",
    name: "Certificate Expiring (>7 days)",
    severity: "SEV4",
    condition: (alert) => {
      if (!alert.labels?.alertname?.toLowerCase().includes("cert")) return false;
      const days = parseFloat(alert.annotations?.days_remaining);
      return !isNaN(days) && days > 7 && days <= 30;
    },
    reason: "TLS certificate expiring within 30 days — schedule renewal",
  },
  {
    id: "R-032",
    name: "Low Error Rate (<1%)",
    severity: "SEV4",
    condition: (alert) =>
      alert.labels?.alertname?.toLowerCase().includes("error_rate") &&
      parseFloat(alert.annotations?.current_value) <= 1,
    reason: "Error rate within normal bounds — monitor only",
  },
];

/**
 * Diagnostic Checks by Category
 * Suggested checks for the triage engineer based on alert type.
 */
const DIAGNOSTIC_CHECKS = {
  service_outage: [
    { id: "DC-01", text: "Check service health endpoint", command: "curl -s https://<service>/healthz" },
    { id: "DC-02", text: "Review deployment history for recent changes", command: "kubectl rollout history deployment/<name>" },
    { id: "DC-03", text: "Check pod status and logs", command: "kubectl get pods -n <namespace> && kubectl logs -f <pod>" },
    { id: "DC-04", text: "Verify DNS resolution", command: "nslookup <service-domain>" },
    { id: "DC-05", text: "Check load balancer health", command: "aws elbv2 describe-target-health --target-group-arn <arn>" },
  ],
  performance: [
    { id: "DC-10", text: "Check CPU and memory utilization", command: "kubectl top pods -n <namespace>" },
    { id: "DC-11", text: "Review APM traces for slow endpoints", command: "Open Datadog/Grafana APM dashboard" },
    { id: "DC-12", text: "Check database query performance", command: "SELECT * FROM pg_stat_activity WHERE state = 'active'" },
    { id: "DC-13", text: "Review connection pool metrics", command: "Check Grafana connection pool dashboard" },
    { id: "DC-14", text: "Inspect network latency between services", command: "traceroute <service-ip>" },
  ],
  infrastructure: [
    { id: "DC-20", text: "Check disk usage across nodes", command: "df -h" },
    { id: "DC-21", text: "Review memory usage and swap", command: "free -m && vmstat 1 5" },
    { id: "DC-22", text: "Check for OOM kills", command: "dmesg | grep -i 'oom\\|killed'" },
    { id: "DC-23", text: "Verify node health in cluster", command: "kubectl get nodes" },
    { id: "DC-24", text: "Check system load averages", command: "uptime" },
  ],
  security: [
    { id: "DC-30", text: "Review authentication logs", command: "Check SIEM for auth anomalies" },
    { id: "DC-31", text: "Check for unauthorized access patterns", command: "Review WAF and access logs" },
    { id: "DC-32", text: "Verify TLS certificate validity", command: "openssl s_client -connect <host>:443 -servername <host>" },
    { id: "DC-33", text: "Scan for exposed secrets", command: "Run secret scanning tool" },
    { id: "DC-34", text: "Review firewall / security group rules", command: "aws ec2 describe-security-groups" },
  ],
  data: [
    { id: "DC-40", text: "Check database replication lag", command: "SELECT pg_last_xlog_replay_location()" },
    { id: "DC-41", text: "Verify backup integrity", command: "Check backup monitoring dashboard" },
    { id: "DC-42", text: "Review transaction logs for anomalies", command: "Check DB transaction logs" },
    { id: "DC-43", text: "Validate data consistency across replicas", command: "Run data consistency check script" },
  ],
};

/**
 * Determine which diagnostic categories apply to a given alert.
 */
function getDiagnosticCategories(alert) {
  const categories = new Set();
  const alertName = (alert.labels?.alertname || "").toLowerCase();
  const alertType = (alert.labels?.alert_type || alert.type || "").toLowerCase();
  const desc = (alert.annotations?.description || "").toLowerCase();

  // Service outage
  if (
    alertName.includes("error_rate") ||
    alertName.includes("availability") ||
    alertType === "outage" ||
    alertType === "ddos_attack" ||
    alert.labels?.service_impact === "full_outage" ||
    desc.includes("outage") ||
    desc.includes("down")
  ) {
    categories.add("service_outage");
  }

  // Performance
  if (
    alertName.includes("latency") ||
    alertName.includes("slow") ||
    alertName.includes("connection_pool") ||
    alertName.includes("queue") ||
    desc.includes("latency") ||
    desc.includes("slow")
  ) {
    categories.add("performance");
  }

  // Infrastructure
  if (
    alertName.includes("disk") ||
    alertName.includes("memory") ||
    alertName.includes("cpu") ||
    alertName.includes("restart") ||
    alertName.includes("crashloop") ||
    alertName.includes("node") ||
    desc.includes("memory") ||
    desc.includes("disk")
  ) {
    categories.add("infrastructure");
  }

  // Security
  if (
    alertType === "security" ||
    alertType === "bruteforce_attack" ||
    alertType === "firewall_breach" ||
    alertType === "port_scanning" ||
    alertName.includes("cert") ||
    alertName.includes("auth") ||
    alertName.includes("ssl") ||
    desc.includes("security") ||
    desc.includes("certificate")
  ) {
    categories.add("security");
  }

  // Data
  if (
    alertType === "data_loss" ||
    alertType === "data_corruption" ||
    alertName.includes("replication") ||
    alertName.includes("backup") ||
    desc.includes("data loss") ||
    desc.includes("corruption")
  ) {
    categories.add("data");
  }

  // Default to service_outage if nothing matched
  if (categories.size === 0) {
    categories.add("service_outage");
  }

  return [...categories];
}

/**
 * Triage Checklist Items
 * Standard triage procedures organized by phase.
 */
const TRIAGE_CHECKLIST = {
  initial_assessment: [
    { id: "TC-01", text: "Acknowledge the alert in the monitoring system", critical: true },
    { id: "TC-02", text: "Record incident start time (UTC)", critical: true },
    { id: "TC-03", text: "Identify affected service(s) and team ownership", critical: true },
    { id: "TC-04", text: "Determine blast radius — which customers / regions are affected?", critical: true },
    { id: "TC-05", text: "Check for related alerts firing simultaneously", critical: false },
  ],
  communication: [
    { id: "TC-10", text: "Open incident channel (e.g., #inc-YYYY-MM-DD in Slack)", critical: true },
    { id: "TC-11", text: "Post initial incident summary to channel", critical: true },
    { id: "TC-12", text: "Notify stakeholders per escalation matrix", critical: true },
    { id: "TC-13", text: "Update status page if customer-facing", critical: false },
    { id: "TC-14", text: "Set up a bridge call if SEV-1 / SEV-2", critical: false },
  ],
  investigation: [
    { id: "TC-20", text: "Check for recent deployments or config changes", critical: true },
    { id: "TC-21", text: "Review relevant dashboards and metrics", critical: true },
    { id: "TC-22", text: "Examine application and infrastructure logs", critical: true },
    { id: "TC-23", text: "Identify and test potential root cause", critical: false },
    { id: "TC-24", text: "Document timeline of events in incident channel", critical: false },
  ],
  mitigation: [
    { id: "TC-30", text: "Apply immediate mitigation (rollback, restart, scale)", critical: true },
    { id: "TC-31", text: "Verify mitigation is effective via metrics", critical: true },
    { id: "TC-32", text: "Communicate resolution status to stakeholders", critical: false },
    { id: "TC-33", text: "Monitor for recurrence (15-30 min stabilization window)", critical: false },
  ],
  closure: [
    { id: "TC-40", text: "Confirm service is fully recovered", critical: true },
    { id: "TC-41", text: "Update status page to resolved", critical: false },
    { id: "TC-42", text: "Record incident end time and total duration", critical: true },
    { id: "TC-43", text: "Schedule post-incident review (within 48 hours)", critical: false },
    { id: "TC-44", text: "Create follow-up tickets for permanent fixes", critical: false },
  ],
};

// Make available globally
window.SEVERITY_LEVELS = SEVERITY_LEVELS;
window.CLASSIFICATION_RULES = CLASSIFICATION_RULES;
window.DIAGNOSTIC_CHECKS = DIAGNOSTIC_CHECKS;
window.getDiagnosticCategories = getDiagnosticCategories;
window.TRIAGE_CHECKLIST = TRIAGE_CHECKLIST;
