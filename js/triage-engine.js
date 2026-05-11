/**
 * Triage Engine
 * 
 * Core processing logic: classify severity, gather diagnostic checks,
 * build the triage checklist, and generate a triage report.
 */

class TriageEngine {
  /**
   * Run full triage on an alert payload.
   * @param {Object} alert - Parsed alert JSON payload.
   * @returns {Object} Full triage result.
   */
  static analyze(alert) {
    const classification = this.classify(alert);
    const diagnostics = this.getDiagnostics(alert);
    const checklist = this.buildChecklist(classification.severity);
    const timeline = this.extractTimeline(alert);
    const context = this.extractContext(alert);

    return {
      classification,
      diagnostics,
      checklist,
      timeline,
      context,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Classify the alert severity based on rules.
   */
  static classify(alert) {
    for (const rule of CLASSIFICATION_RULES) {
      try {
        if (rule.condition(alert)) {
          return {
            severity: rule.severity,
            ruleId: rule.id,
            ruleName: rule.name,
            reason: rule.reason,
            ...SEVERITY_LEVELS[rule.severity],
          };
        }
      } catch (e) {
        // Rule evaluation error — skip this rule
        console.warn(`Rule ${rule.id} evaluation failed:`, e);
      }
    }

    // Default fallback: use severity label if present
    const labelSeverity = (alert.labels?.severity || "").toLowerCase();
    if (labelSeverity === "critical" || labelSeverity === "page") {
      return {
        severity: "SEV2",
        ruleId: "R-FALLBACK",
        ruleName: "Fallback: Critical label",
        reason: "Alert has critical/page severity label but no specific rule matched",
        ...SEVERITY_LEVELS.SEV2,
      };
    }

    if (labelSeverity === "warning") {
      return {
        severity: "SEV3",
        ruleId: "R-FALLBACK",
        ruleName: "Fallback: Warning label",
        reason: "Alert has warning severity label but no specific rule matched",
        ...SEVERITY_LEVELS.SEV3,
      };
    }

    // Ultimate fallback
    return {
      severity: "SEV4",
      ruleId: "R-DEFAULT",
      ruleName: "Default classification",
      reason: "No specific rule matched — classified as low severity by default",
      ...SEVERITY_LEVELS.SEV4,
    };
  }

  /**
   * Get relevant diagnostic checks for the alert.
   */
  static getDiagnostics(alert) {
    const categories = getDiagnosticCategories(alert);
    const diagnostics = [];

    for (const cat of categories) {
      if (DIAGNOSTIC_CHECKS[cat]) {
        diagnostics.push({
          category: cat,
          categoryLabel: this.formatCategoryLabel(cat),
          checks: DIAGNOSTIC_CHECKS[cat],
        });
      }
    }

    return diagnostics;
  }

  /**
   * Build the triage checklist, highlighting critical items for higher severities.
   */
  static buildChecklist(severity) {
    const phases = Object.entries(TRIAGE_CHECKLIST).map(([phase, items]) => ({
      phase,
      phaseLabel: this.formatPhaseLabel(phase),
      items: items.map((item) => ({
        ...item,
        applicable: severity === "SEV1" || severity === "SEV2" || !item.critical ? true : true,
        highlight:
          item.critical && (severity === "SEV1" || severity === "SEV2"),
      })),
    }));

    return phases;
  }

  /**
   * Extract timeline information from the alert.
   */
  static extractTimeline(alert) {
    const timeline = [];

    if (alert.startsAt && alert.startsAt !== "0001-01-01T00:00:00Z") {
      const start = new Date(alert.startsAt);
      timeline.push({
        time: alert.startsAt,
        label: "Alert Started",
        relative: this.getRelativeTime(start),
      });
    }

    timeline.push({
      time: new Date().toISOString(),
      label: "Triage Initiated",
      relative: "Just now",
    });

    if (alert.endsAt && alert.endsAt !== "0001-01-01T00:00:00Z") {
      timeline.push({
        time: alert.endsAt,
        label: "Alert Resolved",
        relative: this.getRelativeTime(new Date(alert.endsAt)),
      });
    }

    return timeline;
  }

  /**
   * Extract contextual information from the alert.
   */
  static extractContext(alert) {
    // Build auto-summary for custom-format alerts (flat JSON without labels/annotations)
    let autoSummary = alert.annotations?.summary || "";
    let autoDescription = alert.annotations?.description || "";

    if (!autoSummary && alert.type) {
      const typeName = alert.type.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      autoSummary = `${typeName} detected on ${alert.service || "unknown service"}`;
    }

    if (!autoDescription && alert.type) {
      const details = Object.entries(alert)
        .filter(([k]) => !["type", "service", "status"].includes(k))
        .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
        .join(", ");
      autoDescription = `Alert details — ${details}`;
    }

    return {
      service: alert.labels?.service || alert.service || "Unknown",
      environment: alert.labels?.environment || alert.environment || "Unknown",
      cluster: alert.labels?.cluster || alert.cluster || "—",
      team: alert.labels?.team || alert.team || "Unknown",
      alertName: alert.labels?.alertname || alert.type?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "Unnamed Alert",
      status: alert.status || "unknown",
      summary: autoSummary || "No summary provided",
      description: autoDescription || "No description available",
      runbookUrl: alert.annotations?.runbook_url || null,
      dashboardUrl: alert.annotations?.dashboard_url || null,
      fingerprint: alert.fingerprint || "—",
    };
  }

  /**
   * Utility: format category key to human-readable label.
   */
  static formatCategoryLabel(key) {
    const labels = {
      service_outage: "🔌 Service & Availability",
      performance: "⚡ Performance & Latency",
      infrastructure: "🖥️ Infrastructure & Resources",
      security: "🔒 Security & Compliance",
      data: "🗄️ Data & Storage",
    };
    return labels[key] || key;
  }

  /**
   * Utility: format phase key to human-readable label.
   */
  static formatPhaseLabel(key) {
    const labels = {
      initial_assessment: "📋 Initial Assessment",
      communication: "📣 Communication",
      investigation: "🔍 Investigation",
      mitigation: "🛠️ Mitigation",
      closure: "✅ Closure",
    };
    return labels[key] || key;
  }

  /**
   * Utility: get a human-readable relative time string.
   */
  static getRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 0) return "In the future";
    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ${diffMin % 60}m ago`;
    return `${diffDay}d ago`;
  }

  /**
   * Generate a plain-text triage report for export.
   */
  static generateReport(result) {
    const { classification, diagnostics, checklist, timeline, context } = result;
    const divider = "═".repeat(60);
    const thinDivider = "─".repeat(60);

    let report = `
${divider}
  INCIDENT TRIAGE REPORT
  Generated: ${new Date().toLocaleString()}
${divider}

▸ CLASSIFICATION
  Severity:  ${classification.label}
  Rule:      [${classification.ruleId}] ${classification.ruleName}
  Reason:    ${classification.reason}
  SLA:       Respond within ${classification.slaMinutes} minutes
  Escalation: ${classification.escalation}

${thinDivider}

▸ INCIDENT CONTEXT
  Alert Name:   ${context.alertName}
  Service:      ${context.service}
  Environment:  ${context.environment}
  Cluster:      ${context.cluster}
  Team:         ${context.team}
  Status:       ${context.status}
  Fingerprint:  ${context.fingerprint}

  Summary:
  ${context.summary}

  Description:
  ${context.description}

${thinDivider}

▸ TIMELINE
${timeline.map((t) => `  [${t.relative}] ${t.label} — ${t.time}`).join("\n")}

${thinDivider}

▸ DIAGNOSTIC CHECKS
${diagnostics
  .map(
    (d) =>
      `\n  ${d.categoryLabel}\n${d.checks
        .map((c) => `    [ ] ${c.text}\n        $ ${c.command}`)
        .join("\n")}`
  )
  .join("\n")}

${thinDivider}

▸ TRIAGE CHECKLIST
${checklist
  .map(
    (phase) =>
      `\n  ${phase.phaseLabel}\n${phase.items
        .map((item) => `    [${item.highlight ? "!" : " "}] ${item.text}`)
        .join("\n")}`
  )
  .join("\n")}

${divider}
  Links:
  ${context.runbookUrl ? `Runbook:   ${context.runbookUrl}` : ""}
  ${context.dashboardUrl ? `Dashboard: ${context.dashboardUrl}` : ""}
${divider}
`;
    return report.trim();
  }
}

window.TriageEngine = TriageEngine;
