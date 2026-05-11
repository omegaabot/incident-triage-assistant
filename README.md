# 🚨 Incident Triage Assistant

> A rules-based incident response tool that classifies alert severity, suggests diagnostic checks, and generates actionable triage checklists — all from a single JSON alert payload.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-yellow)

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [How to Use](#-how-to-use)
- [Rules Engine](#-rules-engine)
- [Sample Scenarios](#-sample-scenarios)
- [Runbook](#-runbook)
- [Customization](#-customization)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 About the Project

The **Incident Triage Assistant** is a web-based tool designed for **Site Reliability Engineers (SREs)**, **DevOps teams**, and **on-call engineers** to quickly triage production incidents. When an alert fires from monitoring systems like Prometheus, Alertmanager, PagerDuty, or Datadog, the engineer can paste the raw alert JSON into this tool and instantly receive:

- **Severity classification** (SEV-1 through SEV-4) based on configurable rules
- **Diagnostic checks** with ready-to-run CLI commands
- **A structured triage checklist** organized by incident response phase
- **Escalation guidance** and SLA timelines
- **An exportable triage report** for documentation and handoff

### Why This Tool?

During a production incident, every minute counts. Engineers often waste critical time deciding:
- *"How severe is this?"*
- *"Who do I escalate to?"*
- *"What should I check first?"*
- *"Am I forgetting any steps?"*

This tool **eliminates that decision fatigue** by codifying your team's incident response playbook into an automated triage engine.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **🔍 Severity Classification** | Automatically classifies alerts into SEV-1 (Critical), SEV-2 (High), SEV-3 (Moderate), or SEV-4 (Low) using 24+ configurable rules |
| **🛠️ Diagnostic Checks** | Suggests relevant diagnostic commands based on alert type — service outage, performance, infrastructure, security, or data issues |
| **📋 Interactive Checklist** | Phase-based triage checklist (Assessment → Communication → Investigation → Mitigation → Closure) with progress tracking |
| **⚡ One-Click Scenarios** | 10 built-in sample scenarios to test and demonstrate the tool (including 4 custom security alerts) |
| **📄 Report Export** | Export the full triage report as a `.txt` file or copy to clipboard |
| **✅ JSON Validation** | Real-time validation of the input JSON with visual feedback |
| **⌨️ Keyboard Shortcuts** | `Ctrl+Enter` to analyze instantly |
| **📱 Responsive Design** | Works on desktop, tablet, and mobile screens |
| **🎨 Premium Dark UI** | Glassmorphism design with smooth animations and micro-interactions |
| **🔗 Runbook Links** | Automatically surfaces runbook and dashboard URLs from alert annotations |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Semantic page structure and layout |
| **CSS3** | Styling with custom properties, glassmorphism, gradients, animations, and responsive grid |
| **Vanilla JavaScript (ES6+)** | Application logic, rules engine, DOM manipulation, and event handling |
| **Google Fonts** | Typography — [Inter](https://fonts.google.com/specimen/Inter) (UI) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (code) |

### Why No Framework?

This project intentionally uses **zero dependencies** and **no build tools**. This means:

- ✅ No `npm install` required
- ✅ No build step — just open and run
- ✅ No framework lock-in
- ✅ Instant load times
- ✅ Easy to embed, fork, or customize
- ✅ Can be hosted on any static file server (GitHub Pages, S3, Nginx, etc.)

---

## 📁 Project Structure

```
incident-triage-assistant/
│
├── index.html                  # Main HTML page (entry point)
├── README.md                   # This file
├── runbook.md                  # Comprehensive incident response runbook
│
├── css/
│   └── styles.css              # Complete stylesheet (dark theme, animations)
│
├── data/                       # 📂 Sample alert data files (custom JSON format)
│   ├── bruteforce_alert.json   # Brute-force attack alert payload
│   ├── ddos_attack.json        # DDoS attack alert payload
│   ├── firewall_breach.json    # Firewall breach alert payload
│   └── port_scanning_alert.json# Port scanning alert payload
│
└── js/
    ├── rules.js                # ⚙️ Rules engine — severity levels, classification
    │                           #    rules, diagnostic checks, triage checklist
    ├── sample-scenarios.js     # 📦 10 sample alert payloads for testing
    ├── triage-engine.js        # 🧠 Core processing — classify, diagnose, report
    └── app.js                  # 🖥️ UI logic — rendering, events, state management
```

### File Details

| File | Lines | Description |
|------|-------|-------------|
| `js/rules.js` | ~440 | Defines severity levels (SEV-1 to SEV-4), 24+ classification rules with condition functions (including custom security rules), 25 diagnostic checks across 5 categories, and 22 triage checklist items across 5 phases |
| `js/triage-engine.js` | ~310 | The `TriageEngine` class that orchestrates classification, diagnostics gathering, checklist building, timeline extraction, and plain-text report generation. Supports both Prometheus and custom flat-JSON formats |
| `js/sample-scenarios.js` | ~260 | 10 sample alert payloads — 6 Prometheus/Alertmanager-style + 4 custom security alert scenarios |
| `js/app.js` | ~290 | Main application — handles JSON input, validation, rendering results, checklist interactivity, export/copy functionality |
| `css/styles.css` | ~500 | Full dark theme with CSS custom properties, glassmorphism effects, card animations, responsive grid layout |
| `runbook.md` | ~280 | Complete incident response runbook with severity definitions, triage workflow, escalation matrix, 5 incident-type playbooks, communication templates, and post-incident review process |
| `data/*.json` | 4 files | Custom security alert payloads in flat JSON format — used as sample data and integrated into the app as clickable scenarios |

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- (Optional) Python 3.x or any static file server for local development

### Installation

1. **Clone or download the project:**
   ```bash
   git clone <repository-url>
   cd incident-triage-assistant
   ```

2. **Run with a local server (recommended):**

   Using Python:
   ```bash
   python -m http.server 8090
   ```

   Using Node.js (if you have `npx`):
   ```bash
   npx serve .
   ```

   Using PHP:
   ```bash
   php -S localhost:8090
   ```

3. **Open in your browser:**
   ```
   http://localhost:8090
   ```

### Alternative: Open Directly

You can also simply open `index.html` directly in your browser (double-click the file). However, using a local server is recommended for the best experience.

---

## 📖 How to Use

### Step 1: Input an Alert Payload

Paste a JSON alert payload into the editor on the left panel. The tool supports **two formats**:

**Format A: Prometheus / Alertmanager style** (nested `labels` and `annotations`):

```json
{
  "status": "firing",
  "labels": {
    "alertname": "HighErrorRate_API_Gateway",
    "severity": "critical",
    "service": "api-gateway",
    "environment": "production",
    "service_impact": "full_outage"
  },
  "annotations": {
    "summary": "API Gateway error rate at 98.5%",
    "description": "Full outage detected across all endpoints.",
    "current_value": "98.5",
    "threshold": "5"
  }
}
```

**Format B: Custom flat JSON** (as used in the `data/` files):

```json
{
  "type": "bruteforce_attack",
  "service": "auth-service",
  "status": "under_attack",
  "failed_login_attempts": 500,
  "blocked_ips": 45,
  "response_time": 450
}
```

### Step 2: Analyze

Click the **"Analyze & Triage"** button or press `Ctrl+Enter`. The JSON is validated in real-time — you'll see a green ✓ or red ✗ indicator.

### Step 3: Review Results

The right panel displays:

1. **Severity Header** — Color-coded severity level, matched rule ID, SLA timer, and escalation path
2. **Incident Context** — Service, environment, cluster, team, alert status, and description
3. **Timeline** — When the alert started and when triage was initiated
4. **Diagnostic Checks** — Categorized checks with copy-able CLI commands (click any command to copy)
5. **Triage Checklist** — Interactive checklist with progress tracking. Priority items are highlighted for SEV-1/SEV-2 incidents

### Step 4: Export or Copy

- **Export** — Downloads a formatted `.txt` report file
- **Copy** — Copies the full report to clipboard for pasting into Slack, Jira, or incident docs

### Using Sample Scenarios

Click any of the **10 sample scenario pills** at the bottom of the input panel to auto-load and analyze a realistic alert payload. The last 4 scenarios use the custom data files from the `data/` directory. This is great for:
- Learning how the tool works
- Demonstrating to your team
- Testing rule changes

---

## ⚙️ Rules Engine

The rules engine (`js/rules.js`) is the heart of the application. It consists of four components:

### 1. Severity Levels

| Level | Label | SLA | Color |
|-------|-------|-----|-------|
| `SEV1` | Critical | 15 min | 🔴 Red |
| `SEV2` | High | 30 min | 🟠 Orange |
| `SEV3` | Moderate | 2 hours | 🟡 Yellow |
| `SEV4` | Low | 8 hours | 🟢 Teal |

### 2. Classification Rules (24+ rules)

Rules are evaluated **in priority order** — first match wins. Each rule has:
- **`id`** — Unique rule identifier (e.g., `R-001`)
- **`name`** — Human-readable rule name
- **`severity`** — Resulting severity level
- **`condition`** — JavaScript function that evaluates the alert
- **`reason`** — Explanation of why this severity was assigned

**SEV-1 Rules:** Complete outage, data loss/corruption, security breach, error rate >50%, multi-region failure, DDoS attack, firewall breach, brute-force attack  
**SEV-2 Rules:** Error rate 10-50%, elevated latency, DB connection exhaustion, partial degradation, cert expiring <7 days, port scanning  
**SEV-3 Rules:** Error rate 1-10%, disk/memory warnings, pod restart loops, queue backlogs  
**SEV-4 Rules:** Informational alerts, cert expiring >7 days, low error rates  

### 3. Diagnostic Checks (25 checks across 5 categories)

| Category | Checks | Triggered By |
|----------|--------|--------------|
| 🔌 Service & Availability | 5 | Error rate, outage, availability alerts |
| ⚡ Performance & Latency | 5 | Latency, slow, connection pool, queue alerts |
| 🖥️ Infrastructure & Resources | 5 | Disk, memory, CPU, restart, crashloop alerts |
| 🔒 Security & Compliance | 5 | Security, cert, auth, SSL alerts |
| 🗄️ Data & Storage | 5 | Data loss, corruption, replication, backup alerts |

### 4. Triage Checklist (22 items across 5 phases)

| Phase | Items | Purpose |
|-------|-------|---------|
| 📋 Initial Assessment | 5 | Acknowledge, record time, identify scope |
| 📣 Communication | 5 | Open channel, notify stakeholders, status page |
| 🔍 Investigation | 5 | Check deploys, review logs, identify root cause |
| 🛠️ Mitigation | 4 | Apply fix, verify, communicate, monitor |
| ✅ Closure | 5 | Confirm recovery, document, schedule PIR |

---

## 📦 Sample Scenarios

The tool includes 10 pre-built scenarios that demonstrate different incident types:

### Prometheus / Alertmanager Format

| # | Scenario | Expected Severity | Incident Type |
|---|----------|-------------------|---------------|
| 1 | **Production API Outage** | SEV-1 🔴 | 98.5% error rate on API gateway — full customer outage |
| 2 | **Database Replication Lag** | SEV-2 🟠 | PostgreSQL replica lagging 45s behind primary |
| 3 | **Memory Pressure on Workers** | SEV-3 🟡 | K8s worker node at 92% memory utilization |
| 4 | **TLS Certificate Expiring** | SEV-4 🟢 | Wildcard cert expiring in 21 days |
| 5 | **Security: Brute-Force Attack** | SEV-1 🔴 | 15K+ failed login attempts from single IP |
| 6 | **Kafka Consumer Lag Spike** | SEV-3 🟡 | 50K message backlog on order processing topic |

### Custom Security Alerts (from `data/` files)

| # | Scenario | Expected Severity | Source File | Key Metrics |
|---|----------|-------------------|-------------|-------------|
| 7 | **Brute-Force Attack (Custom)** | SEV-1 🔴 | `bruteforce_alert.json` | 500 failed logins, 45 blocked IPs, 450ms response time |
| 8 | **DDoS Attack (Custom)** | SEV-1 🔴 | `ddos_attack.json` | 25K req/s, 1200ms latency, 40% packet loss |
| 9 | **Firewall Breach (Custom)** | SEV-1 🔴 | `firewall_breach.json` | 75 intrusion attempts, 1200 malicious packets |
| 10 | **Port Scanning (Custom)** | SEV-2 🟠 | `port_scanning_alert.json` | 450 scan attempts, 32 suspicious IPs |

---

## 📕 Runbook

The project includes a comprehensive **incident response runbook** (`runbook.md`) covering:

- ✅ Severity definitions with response SLAs
- ✅ Step-by-step triage workflow (7 phases)
- ✅ Escalation matrix by severity level
- ✅ 5 detailed playbooks (Service Outage, Performance, Infrastructure, Security, Data)
- ✅ Communication templates (Initial, Update, Resolution)
- ✅ Post-Incident Review (PIR) process and template
- ✅ Quick-reference comparison table

---

## 🔧 Customization

### Adding New Rules

Open `js/rules.js` and add a new rule object to the `CLASSIFICATION_RULES` array:

```javascript
{
  id: "R-040",
  name: "Custom Rule Name",
  severity: "SEV2",  // SEV1, SEV2, SEV3, or SEV4
  condition: (alert) =>
    alert.labels?.alertname === "YourAlertName" &&
    alert.labels?.severity === "critical",
  reason: "Description of why this severity was assigned",
}
```

> **Note:** Rules are evaluated top-to-bottom. Place higher-severity rules first.

### Adding New Diagnostic Checks

Add checks to the relevant category in `DIAGNOSTIC_CHECKS`:

```javascript
DIAGNOSTIC_CHECKS.service_outage.push({
  id: "DC-06",
  text: "Check CDN cache hit rate",
  command: "curl -s https://cdn-api.internal/stats",
});
```

### Adding New Scenarios

Add a new scenario object to `SAMPLE_SCENARIOS` in `js/sample-scenarios.js`:

```javascript
{
  id: "scenario-7",
  name: "Your Scenario Name",
  badge: "SEV-2",
  badgeColor: "#ff9f1c",
  description: "Brief description of the scenario.",
  payload: {
    status: "firing",
    labels: { /* your labels */ },
    annotations: { /* your annotations */ }
  }
}
```

### Modifying the Triage Checklist

Edit the `TRIAGE_CHECKLIST` object in `js/rules.js` to add, remove, or reorder checklist items:

```javascript
TRIAGE_CHECKLIST.initial_assessment.push({
  id: "TC-06",
  text: "Your custom checklist item",
  critical: true,  // Highlighted for SEV-1/SEV-2
});
```

---

## 🖼️ Screenshots

> Open `http://localhost:8090` in your browser to see the live application.

**Main UI Features:**
- 🌑 Dark glassmorphism theme with ambient background glow
- 📝 JSON editor with real-time validation
- 🏷️ Color-coded severity classification cards
- 📊 Interactive triage checklist with progress tracking
- 💊 One-click sample scenario pills
- 📋 Copy-able diagnostic CLI commands

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-rule`
3. Add your changes (new rules, checks, scenarios, UI improvements)
4. Test with the sample scenarios
5. Submit a pull request

### Ideas for Contribution

- Add rules for your organization's specific alert types
- Add new diagnostic check categories (e.g., networking, DNS)
- Integrate with PagerDuty / OpsGenie / Slack APIs
- Add a "dark/light mode" toggle
- Add localStorage persistence for checklist state
- Add multi-alert batch analysis
- Add a rule testing/validation mode

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- Alert payload format inspired by [Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)
- Incident management best practices from [PagerDuty Incident Response Guide](https://response.pagerduty.com/)
- UI design inspired by modern DevOps dashboards and SRE tooling

---

<p align="center">
  Built with ❤️ for SRE and DevOps teams
</p>
