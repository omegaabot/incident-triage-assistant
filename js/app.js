/**
 * Incident Triage Assistant — Main Application
 * 
 * Handles UI interactions, renders triage results,
 * manages state, and provides export functionality.
 */

document.addEventListener("DOMContentLoaded", () => {
  // ─── DOM References ───
  const jsonInput = document.getElementById("json-input");
  const analyzeBtn = document.getElementById("analyze-btn");
  const clearBtn = document.getElementById("clear-btn");
  const exportBtn = document.getElementById("export-btn");
  const copyBtn = document.getElementById("copy-btn");
  const scenarioCards = document.getElementById("scenario-cards");
  const resultsPanel = document.getElementById("results-panel");
  const emptyState = document.getElementById("empty-state");
  const errorBanner = document.getElementById("error-banner");
  const errorMessage = document.getElementById("error-message");
  const jsonValidIndicator = document.getElementById("json-valid-indicator");
  const rulesCountEl = document.getElementById("rules-count");
  const scenariosCountEl = document.getElementById("scenarios-count");
  const checksCountEl = document.getElementById("checks-count");

  // ─── State ───
  let currentResult = null;
  let checkedItems = new Set();

  // ─── Init ───
  init();

  function init() {
    // Populate stats
    rulesCountEl.textContent = CLASSIFICATION_RULES.length;
    scenariosCountEl.textContent = SAMPLE_SCENARIOS.length;
    const totalChecks = Object.values(DIAGNOSTIC_CHECKS).reduce(
      (sum, checks) => sum + checks.length,
      0
    );
    checksCountEl.textContent = totalChecks;

    // Render scenario cards
    renderScenarioCards();

    // Bind events
    analyzeBtn.addEventListener("click", handleAnalyze);
    clearBtn.addEventListener("click", handleClear);
    exportBtn.addEventListener("click", handleExport);
    copyBtn.addEventListener("click", handleCopy);
    jsonInput.addEventListener("input", validateJsonInput);

    // Keyboard shortcut
    jsonInput.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        handleAnalyze();
      }
    });

    // Set default placeholder example
    jsonInput.setAttribute(
      "placeholder",
      `Paste your alert JSON here...\n\nExample:\n{\n  "status": "firing",\n  "labels": {\n    "alertname": "HighErrorRate",\n    "severity": "critical",\n    "service": "api-gateway"\n  },\n  "annotations": {\n    "summary": "Error rate at 95%",\n    "current_value": "95"\n  }\n}`
    );
  }

  // ─── Scenario Cards ───
  function renderScenarioCards() {
    scenarioCards.innerHTML = SAMPLE_SCENARIOS.map(
      (s) => `
      <button class="scenario-card" data-scenario-id="${s.id}" title="${s.description}">
        <span class="scenario-badge" style="background:${s.badgeColor}">${s.badge}</span>
        <span class="scenario-name">${s.name}</span>
      </button>
    `
    ).join("");

    scenarioCards.querySelectorAll(".scenario-card").forEach((card) => {
      card.addEventListener("click", () => {
        const scenario = SAMPLE_SCENARIOS.find(
          (s) => s.id === card.dataset.scenarioId
        );
        if (scenario) {
          jsonInput.value = JSON.stringify(scenario.payload, null, 2);
          validateJsonInput();
          jsonInput.scrollTop = 0;

          // Visual feedback
          document
            .querySelectorAll(".scenario-card")
            .forEach((c) => c.classList.remove("active"));
          card.classList.add("active");

          // Auto-analyze
          handleAnalyze();
        }
      });
    });
  }

  // ─── JSON Validation ───
  function validateJsonInput() {
    const value = jsonInput.value.trim();
    if (!value) {
      jsonValidIndicator.className = "json-indicator";
      jsonValidIndicator.textContent = "";
      return;
    }
    try {
      JSON.parse(value);
      jsonValidIndicator.className = "json-indicator valid";
      jsonValidIndicator.textContent = "✓ Valid JSON";
    } catch {
      jsonValidIndicator.className = "json-indicator invalid";
      jsonValidIndicator.textContent = "✗ Invalid JSON";
    }
  }

  // ─── Analyze ───
  function handleAnalyze() {
    hideError();
    const value = jsonInput.value.trim();

    if (!value) {
      showError("Please paste an alert JSON payload or select a sample scenario.");
      return;
    }

    let alert;
    try {
      alert = JSON.parse(value);
    } catch (e) {
      showError(`Invalid JSON: ${e.message}`);
      return;
    }

    // Validate minimum structure
    if (typeof alert !== "object" || alert === null) {
      showError("Alert payload must be a JSON object.");
      return;
    }

    // Run triage
    try {
      currentResult = TriageEngine.analyze(alert);
      checkedItems = new Set();
      renderResults(currentResult);
      emptyState.classList.add("hidden");
      resultsPanel.classList.remove("hidden");
      exportBtn.disabled = false;
      copyBtn.disabled = false;

      // Smooth scroll to results
      resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      showError(`Triage engine error: ${e.message}`);
      console.error(e);
    }
  }

  // ─── Render Results ───
  function renderResults(result) {
    const { classification, diagnostics, checklist, timeline, context } = result;

    resultsPanel.innerHTML = `
      <!-- Severity Header -->
      <div class="severity-header" style="--sev-color: ${classification.color}">
        <div class="severity-header-inner">
          <div class="severity-icon-wrap">
            <span class="severity-icon">${classification.icon}</span>
          </div>
          <div class="severity-info">
            <h2 class="severity-label">${classification.label}</h2>
            <p class="severity-reason">${classification.reason}</p>
            <div class="severity-meta">
              <span class="meta-chip">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                SLA: ${classification.slaMinutes} min
              </span>
              <span class="meta-chip">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                Rule: ${classification.ruleId}
              </span>
              ${classification.commsRequired ? '<span class="meta-chip warn">📢 Comms Required</span>' : ""}
            </div>
          </div>
        </div>
        <div class="escalation-bar">
          <strong>Escalation:</strong> ${classification.escalation}
        </div>
      </div>

      <!-- Context Card -->
      <div class="result-card context-card">
        <h3 class="card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          Incident Context
        </h3>
        <div class="context-grid">
          <div class="context-item">
            <span class="context-label">Alert</span>
            <span class="context-value">${context.alertName}</span>
          </div>
          <div class="context-item">
            <span class="context-label">Service</span>
            <span class="context-value">${context.service}</span>
          </div>
          <div class="context-item">
            <span class="context-label">Environment</span>
            <span class="context-value env-badge ${context.environment}">${context.environment}</span>
          </div>
          <div class="context-item">
            <span class="context-label">Cluster</span>
            <span class="context-value">${context.cluster}</span>
          </div>
          <div class="context-item">
            <span class="context-label">Team</span>
            <span class="context-value">${context.team}</span>
          </div>
          <div class="context-item">
            <span class="context-label">Status</span>
            <span class="context-value status-badge ${context.status}">${context.status}</span>
          </div>
        </div>
        <div class="context-description">
          <p><strong>Summary:</strong> ${context.summary}</p>
          <p class="desc-text">${context.description}</p>
        </div>
        ${
          context.runbookUrl || context.dashboardUrl
            ? `<div class="context-links">
            ${context.runbookUrl ? `<a href="${context.runbookUrl}" target="_blank" class="link-btn runbook-link">📖 Runbook</a>` : ""}
            ${context.dashboardUrl ? `<a href="${context.dashboardUrl}" target="_blank" class="link-btn dashboard-link">📊 Dashboard</a>` : ""}
          </div>`
            : ""
        }
      </div>

      <!-- Timeline -->
      <div class="result-card timeline-card">
        <h3 class="card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Timeline
        </h3>
        <div class="timeline">
          ${timeline
            .map(
              (t, i) => `
            <div class="timeline-item ${i === timeline.length - 1 ? "last" : ""}">
              <div class="timeline-dot" style="background: ${classification.color}"></div>
              <div class="timeline-content">
                <span class="timeline-label">${t.label}</span>
                <span class="timeline-time">${t.relative} · ${new Date(t.time).toLocaleString()}</span>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>

      <!-- Diagnostic Checks -->
      <div class="result-card diagnostics-card">
        <h3 class="card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
          Suggested Diagnostic Checks
        </h3>
        ${diagnostics
          .map(
            (d) => `
          <div class="diagnostic-group">
            <h4 class="diagnostic-category">${d.categoryLabel}</h4>
            ${d.checks
              .map(
                (c) => `
              <div class="diagnostic-check">
                <div class="check-text">${c.text}</div>
                <code class="check-command" title="Click to copy" onclick="navigator.clipboard.writeText('${c.command.replace(/'/g, "\\'")}'); this.classList.add('copied'); setTimeout(() => this.classList.remove('copied'), 1500);">
                  <span class="command-prefix">$</span> ${c.command}
                </code>
              </div>
            `
              )
              .join("")}
          </div>
        `
          )
          .join("")}
      </div>

      <!-- Triage Checklist -->
      <div class="result-card checklist-card">
        <h3 class="card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          Triage Checklist
          <span class="checklist-progress" id="checklist-progress">0 / ${checklist.reduce((sum, p) => sum + p.items.length, 0)}</span>
        </h3>
        ${checklist
          .map(
            (phase) => `
          <div class="checklist-phase">
            <h4 class="phase-title">${phase.phaseLabel}</h4>
            ${phase.items
              .map(
                (item) => `
              <label class="checklist-item ${item.highlight ? "highlight" : ""}" data-item-id="${item.id}">
                <input type="checkbox" class="checklist-checkbox" data-item-id="${item.id}" />
                <span class="custom-checkbox"></span>
                <span class="item-text">${item.text}</span>
                ${item.highlight ? '<span class="priority-badge">Priority</span>' : ""}
              </label>
            `
              )
              .join("")}
          </div>
        `
          )
          .join("")}
      </div>
    `;

    // Bind checklist checkboxes
    const totalItems = checklist.reduce((sum, p) => sum + p.items.length, 0);
    resultsPanel.querySelectorAll(".checklist-checkbox").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const itemId = e.target.dataset.itemId;
        if (e.target.checked) {
          checkedItems.add(itemId);
          e.target.closest(".checklist-item").classList.add("checked");
        } else {
          checkedItems.delete(itemId);
          e.target.closest(".checklist-item").classList.remove("checked");
        }
        document.getElementById("checklist-progress").textContent =
          `${checkedItems.size} / ${totalItems}`;
      });
    });

    // Animate cards in
    resultsPanel.querySelectorAll(".result-card, .severity-header").forEach((card, i) => {
      card.style.animationDelay = `${i * 0.08}s`;
    });
  }

  // ─── Clear ───
  function handleClear() {
    jsonInput.value = "";
    currentResult = null;
    checkedItems = new Set();
    resultsPanel.classList.add("hidden");
    resultsPanel.innerHTML = "";
    emptyState.classList.remove("hidden");
    exportBtn.disabled = true;
    copyBtn.disabled = true;
    hideError();
    validateJsonInput();
    document
      .querySelectorAll(".scenario-card")
      .forEach((c) => c.classList.remove("active"));
  }

  // ─── Export ───
  function handleExport() {
    if (!currentResult) return;
    const report = TriageEngine.generateReport(currentResult);
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `triage-report-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ─── Copy ───
  function handleCopy() {
    if (!currentResult) return;
    const report = TriageEngine.generateReport(currentResult);
    navigator.clipboard.writeText(report).then(() => {
      const originalText = copyBtn.innerHTML;
      copyBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
      copyBtn.classList.add("copied");
      setTimeout(() => {
        copyBtn.innerHTML = originalText;
        copyBtn.classList.remove("copied");
      }, 2000);
    });
  }

  // ─── Error Handling ───
  function showError(msg) {
    errorMessage.textContent = msg;
    errorBanner.classList.remove("hidden");
    errorBanner.classList.add("shake");
    setTimeout(() => errorBanner.classList.remove("shake"), 500);
  }

  function hideError() {
    errorBanner.classList.add("hidden");
  }
});
