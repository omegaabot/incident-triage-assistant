/**
 * Sample Incident Alert Scenarios
 * 
 * Realistic alert payloads modeled after Prometheus / Alertmanager format.
 */

const SAMPLE_SCENARIOS = [
  {
    id: "scenario-1",
    name: "Production API Outage",
    badge: "SEV-1",
    badgeColor: "#ff3b5c",
    description: "Complete API gateway failure in production — all customer requests returning 503.",
    payload: {
      status: "firing",
      labels: {
        alertname: "HighErrorRate_API_Gateway",
        severity: "critical",
        service: "api-gateway",
        environment: "production",
        cluster: "us-east-1-prod",
        team: "platform",
        service_impact: "full_outage",
        alert_type: "availability"
      },
      annotations: {
        summary: "API Gateway error rate at 98.5%",
        description: "The API Gateway service in us-east-1-prod is experiencing a full outage. Error rate has spiked to 98.5% across all endpoints. All customer-facing requests are failing with 503 Service Unavailable.",
        current_value: "98.5",
        threshold: "5",
        runbook_url: "https://wiki.internal/runbooks/api-gateway-outage",
        dashboard_url: "https://grafana.internal/d/api-gw/overview"
      },
      startsAt: "2026-05-11T07:45:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://prometheus.internal/graph?g0.expr=rate(http_requests_total{code=~'5..'}[5m])",
      fingerprint: "a1b2c3d4e5f6"
    }
  },
  {
    id: "scenario-2",
    name: "Database Replication Lag",
    badge: "SEV-2",
    badgeColor: "#ff9f1c",
    description: "PostgreSQL read replica lagging behind primary by 45 seconds.",
    payload: {
      status: "firing",
      labels: {
        alertname: "HighLatency_DB_Replication",
        severity: "warning",
        service: "postgres-replica-02",
        environment: "production",
        cluster: "db-cluster-east",
        team: "data-platform",
        service_impact: "degraded"
      },
      annotations: {
        summary: "Database replication lag exceeding 30s threshold",
        description: "PostgreSQL read replica postgres-replica-02 is lagging behind the primary by 45 seconds. Read-heavy services may be serving stale data. Slow queries or high write volume may be the cause.",
        current_value: "45",
        threshold: "30",
        runbook_url: "https://wiki.internal/runbooks/db-replication-lag",
        dashboard_url: "https://grafana.internal/d/postgres/replication"
      },
      startsAt: "2026-05-11T08:12:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://prometheus.internal/graph?g0.expr=pg_replication_lag_seconds",
      fingerprint: "b2c3d4e5f6a1"
    }
  },
  {
    id: "scenario-3",
    name: "Memory Pressure on Worker Nodes",
    badge: "SEV-3",
    badgeColor: "#ffcc02",
    description: "Kubernetes worker nodes reporting 92% memory utilization.",
    payload: {
      status: "firing",
      labels: {
        alertname: "HighMemoryUsage_K8s_Workers",
        severity: "warning",
        service: "kubernetes",
        environment: "production",
        cluster: "us-west-2-prod",
        team: "infrastructure",
        node: "worker-node-07"
      },
      annotations: {
        summary: "Worker node memory usage at 92%",
        description: "Kubernetes worker node worker-node-07 in us-west-2-prod is reporting 92% memory utilization. Pods may be evicted if memory pressure continues to increase. Consider scaling the node pool or investigating high-memory workloads.",
        current_value: "92",
        threshold: "85",
        runbook_url: "https://wiki.internal/runbooks/k8s-memory-pressure",
        dashboard_url: "https://grafana.internal/d/k8s/node-resources"
      },
      startsAt: "2026-05-11T09:30:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://prometheus.internal/graph?g0.expr=node_memory_MemAvailable_bytes",
      fingerprint: "c3d4e5f6a1b2"
    }
  },
  {
    id: "scenario-4",
    name: "TLS Certificate Expiring",
    badge: "SEV-4",
    badgeColor: "#4ecdc4",
    description: "Wildcard certificate for *.example.com expiring in 21 days.",
    payload: {
      status: "firing",
      labels: {
        alertname: "CertificateExpiringSoon",
        severity: "info",
        service: "cert-manager",
        environment: "production",
        domain: "*.example.com",
        team: "security"
      },
      annotations: {
        summary: "TLS certificate expiring in 21 days",
        description: "The wildcard TLS certificate for *.example.com is set to expire in 21 days. Auto-renewal should handle this, but verify cert-manager is functioning correctly.",
        days_remaining: "21",
        expiry_date: "2026-06-01T00:00:00Z",
        runbook_url: "https://wiki.internal/runbooks/tls-certificate-renewal"
      },
      startsAt: "2026-05-11T06:00:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://prometheus.internal/graph?g0.expr=cert_expiry_seconds",
      fingerprint: "d4e5f6a1b2c3"
    }
  },
  {
    id: "scenario-5",
    name: "Security: Brute-Force Detected",
    badge: "SEV-1",
    badgeColor: "#ff3b5c",
    description: "Automated brute-force attack detected against admin authentication endpoints.",
    payload: {
      status: "firing",
      labels: {
        alertname: "BruteForceAttackDetected",
        severity: "critical",
        service: "auth-service",
        environment: "production",
        cluster: "us-east-1-prod",
        team: "security",
        alert_type: "security",
        source_ip: "203.0.113.42"
      },
      annotations: {
        summary: "Brute-force attack detected on admin auth endpoint",
        description: "Over 15,000 failed login attempts detected from IP 203.0.113.42 targeting the /admin/login endpoint in the last 10 minutes. Multiple account lockouts triggered. Possible credential stuffing attack.",
        current_value: "15247",
        threshold: "100",
        runbook_url: "https://wiki.internal/runbooks/security-brute-force",
        dashboard_url: "https://grafana.internal/d/security/auth-events"
      },
      startsAt: "2026-05-11T10:05:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://prometheus.internal/graph?g0.expr=rate(auth_failed_total[10m])",
      fingerprint: "e5f6a1b2c3d4"
    }
  },
  {
    id: "scenario-6",
    name: "Kafka Consumer Lag Spike",
    badge: "SEV-3",
    badgeColor: "#ffcc02",
    description: "Order processing consumer group falling behind — 50K messages in backlog.",
    payload: {
      status: "firing",
      labels: {
        alertname: "HighQueueBacklog_Kafka",
        severity: "warning",
        service: "order-processor",
        environment: "production",
        cluster: "kafka-prod-01",
        team: "orders",
        consumer_group: "order-processing-cg",
        topic: "orders.placed"
      },
      annotations: {
        summary: "Kafka consumer lag exceeding 50,000 messages",
        description: "The order-processing consumer group is lagging behind on the orders.placed topic. Current backlog is approximately 50,000 messages. Order processing delays expected. Possible causes: slow downstream dependency, consumer crash, or partition rebalance.",
        current_value: "50342",
        threshold: "10000",
        runbook_url: "https://wiki.internal/runbooks/kafka-consumer-lag",
        dashboard_url: "https://grafana.internal/d/kafka/consumer-lag"
      },
      startsAt: "2026-05-11T11:20:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://prometheus.internal/graph?g0.expr=kafka_consumer_group_lag",
      fingerprint: "f6a1b2c3d4e5"
    }
  },

  // ─── Custom Security Alert Scenarios (from data/ files) ───
  {
    id: "scenario-7",
    name: "Brute-Force Attack (Custom)",
    badge: "SEV-1",
    badgeColor: "#ff3b5c",
    description: "500 failed login attempts with 45 blocked IPs on auth-service.",
    payload: {
      type: "bruteforce_attack",
      service: "auth-service",
      status: "under_attack",
      failed_login_attempts: 500,
      blocked_ips: 45,
      response_time: 450
    }
  },
  {
    id: "scenario-8",
    name: "DDoS Attack (Custom)",
    badge: "SEV-1",
    badgeColor: "#ff3b5c",
    description: "25K req/s flood with 40% packet loss on api-gateway.",
    payload: {
      type: "ddos_attack",
      service: "api-gateway",
      status: "under_attack",
      requests_per_second: 25000,
      network_latency: 1200,
      packet_loss: 40,
      response_time: 2000
    }
  },
  {
    id: "scenario-9",
    name: "Firewall Breach (Custom)",
    badge: "SEV-1",
    badgeColor: "#ff3b5c",
    description: "75 intrusion attempts with 1,200 malicious packets detected.",
    payload: {
      type: "firewall_breach",
      service: "firewall-system",
      status: "critical",
      intrusion_attempts: 75,
      malicious_packets_detected: 1200,
      blocked_connections: 500
    }
  },
  {
    id: "scenario-10",
    name: "Port Scanning (Custom)",
    badge: "SEV-2",
    badgeColor: "#ff9f1c",
    description: "450 port scan attempts from 32 suspicious IPs.",
    payload: {
      type: "port_scanning",
      service: "network-firewall",
      status: "security_alert",
      port_scan_attempts: 450,
      suspicious_ip_count: 32,
      blocked_ips: 18
    }
  }
];

window.SAMPLE_SCENARIOS = SAMPLE_SCENARIOS;
