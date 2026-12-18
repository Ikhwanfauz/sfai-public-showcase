(function () {
  "use strict";

  const showcase = window.SFAI_SHOWCASE;
  if (!showcase) {
    return;
  }

  const classes = showcase.classes;
  const classById = new Map(classes.map((item) => [item.id, item]));
  const seedRecords = showcase.records;
  const sectionTitles = {
    overview: "Overview",
    "inspection-station": "Inspection Station",
    "review-queue": "Review Queue",
    "inspection-records": "Inspection Records",
    "quality-analytics": "Quality Analytics",
    "model-evaluation": "Model Evaluation",
    "system-settings": "System Settings"
  };

  let records = cloneRecords(seedRecords);
  let activeSection = "overview";
  let selectedReviewId = null;
  let selectedRecordId = null;
  let recordFilter = "ALL";
  let recordQuery = "";
  let toastTimer = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const shell = $("#dashboard-shell");
  const sidebarToggle = $("[data-sidebar-toggle]");
  const toast = $("#toast");

  function cloneRecords(source) {
    return JSON.parse(JSON.stringify(source));
  }

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function className(id) {
    return classById.get(id)?.name || id;
  }

  function classColor(id) {
    return classById.get(id)?.color || "#F5B942";
  }

  function formatUtc(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "Unknown time";
    }
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC"
    }).format(date) + " UTC";
  }

  function summarize(list) {
    const total = list.length;
    const detected = list.filter((record) => record.aiStatus === "DEFECT_DETECTED").length;
    const pending = list.filter((record) => record.qcStatus === "PENDING").length;
    const accepted = list.filter((record) => record.qcStatus === "ACCEPTED").length;
    const rejected = list.filter((record) => record.qcStatus === "REJECTED").length;
    const reviewed = accepted + rejected;
    const boxes = list.reduce((sum, record) => sum + record.detections.length, 0);
    const classCounts = classes.map((item) => ({
      ...item,
      count: list.reduce(
        (sum, record) => sum + record.detections.filter((detection) => detection.classId === item.id).length,
        0
      )
    }));
    return {
      total,
      detected,
      pending,
      accepted,
      rejected,
      reviewed,
      boxes,
      classCounts,
      acceptanceRate: reviewed ? accepted / reviewed : 0
    };
  }

  function qcClass(status) {
    if (status === "ACCEPTED") {
      return "status-accepted";
    }
    if (status === "REJECTED") {
      return "status-rejected";
    }
    return "status-pending";
  }

  function qcLabel(status) {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  function aiClass(status) {
    return status === "DEFECT_DETECTED" ? "status-defect" : "status-clear";
  }

  function aiLabel(status) {
    return status === "DEFECT_DETECTED" ? "Defect detected" : "No defect detected";
  }

  function ocrLabel(record) {
    if (record.ocr.status === "TEXT_DETECTED") {
      return record.ocr.text || "Text detected";
    }
    if (record.ocr.status === "NO_TEXT") {
      return "No text";
    }
    return "Off";
  }

  function getRecord(id) {
    return records.find((record) => record.id === id) || null;
  }

  function renderClassChart(target, classCounts) {
    if (!target) {
      return;
    }
    const max = Math.max(1, ...classCounts.map((item) => item.count));
    target.innerHTML = classCounts.map((item) => {
      const width = item.count ? Math.max(4, (item.count / max) * 100) : 0;
      return `
        <div class="bar-row">
          <span class="bar-label">${esc(item.name)}</span>
          <span class="bar-track"><span class="bar-fill" style="width:${width}%;background:${item.color}"></span></span>
          <span class="bar-value">${item.count}</span>
        </div>`;
    }).join("");
  }

  function renderReviewSplit(target, summary) {
    if (!target) {
      return;
    }
    target.innerHTML = `
      <div class="split-card pending"><strong>${summary.pending}</strong><span>Pending</span></div>
      <div class="split-card accepted"><strong>${summary.accepted}</strong><span>Accepted</span></div>
      <div class="split-card rejected"><strong>${summary.rejected}</strong><span>Rejected</span></div>`;
  }

  function recordsTable(list) {
    if (!list.length) {
      return '<div class="empty-state">No sample records match the current filter.</div>';
    }
    const rows = list.map((record) => {
      const detectionTags = record.detections.length
        ? record.detections.map((detection) => `<span class="mini-tag">${esc(className(detection.classId))}</span>`).join(" ")
        : '<span class="mini-tag">None</span>';
      return `
        <tr>
          <td class="mono-cell">${esc(record.id)}<br><span style="color:var(--muted);font-size:0.62rem;">${esc(record.fileName)}</span></td>
          <td class="mono-cell">${esc(formatUtc(record.createdAt))}</td>
          <td><span class="status-pill ${aiClass(record.aiStatus)}">${esc(aiLabel(record.aiStatus))}</span></td>
          <td><span class="status-pill ${qcClass(record.qcStatus)}">${esc(qcLabel(record.qcStatus))}</span></td>
          <td>${detectionTags}</td>
          <td class="mono-cell">${esc(ocrLabel(record))}</td>
          <td><button class="table-link" type="button" data-open-record="${esc(record.id)}">View</button></td>
        </tr>`;
    }).join("");
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th scope="col">Record</th><th scope="col">Time</th><th scope="col">AI result</th><th scope="col">QC</th><th scope="col">Classes</th><th scope="col">OCR sample</th><th scope="col">Detail</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function detectionRows(record) {
    if (!record.detections.length) {
      return '<div class="empty-state">No detections in this synthetic sample. This is not a material-quality guarantee.</div>';
    }
    return `<div class="detection-list">${record.detections.map((detection) => `
      <div class="detection-row">
        <span class="detection-class">${esc(className(detection.classId))}</span>
        <span class="detection-bar"><span style="width:${Math.round(detection.confidence * 100)}%;background:${classColor(detection.classId)}"></span></span>
        <span class="detection-conf">${detection.confidence.toFixed(2)}</span>
        <span class="detection-box">${esc(detection.box)}</span>
      </div>`).join("")}</div>`;
  }

  function reviewHistory(record) {
    if (!record.reviewHistory.length) {
      return '<div class="review-history">No human review recorded. AI findings remain unchanged.</div>';
    }
    const items = record.reviewHistory.map((event) => `
      <li><strong>${esc(qcLabel(event.decision))}</strong> · ${esc(event.reviewer)} · ${esc(formatUtc(event.at))}<br>${esc(event.note)}</li>`).join("");
    return `<div class="review-history"><strong>Append-only sample history</strong><ul>${items}</ul></div>`;
  }

  function qcActions(record, context) {
    if (context === "review" && record.qcStatus === "PENDING") {
      return `
        <div class="qc-actions">
          <button class="btn btn-small btn-accept" type="button" data-qc="ACCEPTED" data-record-id="${esc(record.id)}">Accept sample</button>
          <button class="btn btn-small btn-reject" type="button" data-qc="REJECTED" data-record-id="${esc(record.id)}">Reject sample</button>
          <p class="action-note">Preview-only decision. It updates browser memory and resets on reload; no database or API is contacted.</p>
        </div>`;
    }
    if (context === "records") {
      if (record.qcStatus === "PENDING") {
        return `<div class="qc-actions"><button class="btn btn-small btn-reopen" type="button" data-open-review="${esc(record.id)}">Open in review queue</button><p class="action-note">This sample is pending human review.</p></div>`;
      }
      return `<div class="qc-actions"><button class="btn btn-small btn-secondary" type="button" data-qc="PENDING" data-record-id="${esc(record.id)}">Reopen sample review</button><p class="action-note">Reopening appends a sample history event in browser memory only.</p></div>`;
    }
    return "";
  }

  function detailMarkup(record, context) {
    const ocrText = record.ocr.status === "TEXT_DETECTED"
      ? `${esc(record.ocr.text)} · ${record.ocr.regions} region${record.ocr.regions === 1 ? "" : "s"}`
      : record.ocr.status === "NO_TEXT"
        ? "No text detected in sample"
        : "OCR disabled for this sample";
    return `
      <div class="detail-head">
        <div>
          <h3>${esc(record.id)}</h3>
          <p>${esc(record.fileName)} · ${esc(formatUtc(record.createdAt))} · synthetic sample</p>
        </div>
        <span class="status-pill ${qcClass(record.qcStatus)}">${esc(qcLabel(record.qcStatus))}</span>
      </div>
      <div class="detail-meta">
        <div class="meta-block"><span>AI result</span><strong>${esc(aiLabel(record.aiStatus))}</strong></div>
        <div class="meta-block"><span>QC status</span><strong>${esc(qcLabel(record.qcStatus))}</strong></div>
        <div class="meta-block"><span>OCR sample</span><strong>${esc(ocrText)}</strong></div>
        <div class="meta-block"><span>Model profile</span><strong>${esc(record.model.name)} · ${esc(record.model.device)}</strong></div>
      </div>
      <div class="detail-subhead"><h4>AI detections</h4><span class="chip">${record.detections.length} box${record.detections.length === 1 ? "" : "es"}</span></div>
      ${detectionRows(record)}
      <div class="detail-subhead"><h4>Stored sample fields</h4><span class="chip">Scoped</span></div>
      <div class="ocr-box"><strong>OCR:</strong> ${esc(ocrText)}<br><strong>Thresholds:</strong> ${esc(record.model.thresholds)}<br><strong>Artifacts:</strong> original · annotated preview · detection JSON (${record.artifacts.length} sample references)</div>
      <div class="detail-subhead"><h4>Human QC history</h4></div>
      ${reviewHistory(record)}
      ${qcActions(record, context)}`;
  }

  function renderOverview() {
    const summary = summarize(records);
    $("#overview-total").textContent = String(summary.total);
    $("#overview-detected").textContent = String(summary.detected);
    $("#overview-detected-meta").textContent = `${summary.detected} of ${summary.total} · ${Math.round((summary.detected / summary.total) * 100)}% of samples`;
    $("#overview-pending").textContent = String(summary.pending);
    $("#overview-pending-meta").textContent = `${summary.pending} awaiting explicit human QC`;
    $("#overview-acceptance").textContent = summary.reviewed ? `${Math.round(summary.acceptanceRate * 100)}%` : "—";
    $("#overview-acceptance-meta").textContent = `${summary.accepted} accepted of ${summary.reviewed} reviewed`;
    renderClassChart($("#overview-class-chart"), summary.classCounts);
    $("#overview-class-note").textContent = `${summary.boxes} boxes across ${summary.detected} defect-bearing sample records. Counts are boxes, not unique images.`;
    renderReviewSplit($("#overview-review-split"), summary);
    $("#overview-recent").innerHTML = recordsTable(records.slice(0, 5));
  }

  function renderStation() {
    const select = $("#station-record-select");
    if (!select) {
      return;
    }
    const previous = select.value;
    select.innerHTML = records.map((record) => {
      const count = record.detections.length;
      return `<option value="${esc(record.id)}">${esc(record.id)} · ${count} box${count === 1 ? "" : "es"} · ${esc(qcLabel(record.qcStatus))}</option>`;
    }).join("");
    if (previous && getRecord(previous)) {
      select.value = previous;
    }
    const record = getRecord(select.value) || records[0];
    if (record) {
      select.value = record.id;
      $("#station-detail").innerHTML = detailMarkup(record, "station");
    }
  }

  function renderReviewQueue() {
    const pending = records.filter((record) => record.qcStatus === "PENDING");
    const count = $("#review-queue-count");
    if (count) {
      count.textContent = `${pending.length} awaiting review`;
    }
    const list = $("#review-queue-list");
    if (!pending.length) {
      if (list) {
        list.innerHTML = '<div class="empty-state">All sample records have a preview QC decision. Reset the sample data to explore the queue again.</div>';
      }
      const detail = $("#review-detail");
      if (detail) {
        detail.innerHTML = '<div class="empty-state">No pending sample records. This is a preview state only.</div>';
      }
      selectedReviewId = null;
      return;
    }
    const selected = pending.find((record) => record.id === selectedReviewId) || pending[0];
    selectedReviewId = selected.id;
    if (list) {
      list.innerHTML = pending.map((record) => {
        const tags = record.detections.map((detection) => `<span class="mini-tag">${esc(className(detection.classId))}</span>`).join("");
        return `
          <button class="review-item${record.id === selected.id ? " is-selected" : ""}" type="button" data-review-id="${esc(record.id)}">
            <span class="review-item-top"><span class="review-item-id">${esc(record.id)}</span><span class="status-pill status-pending">Pending</span></span>
            <span class="review-item-meta">${esc(formatUtc(record.createdAt))} · ${esc(record.fileName)}</span>
            <span class="review-item-classes">${tags || '<span class="mini-tag">No detections</span>'}</span>
          </button>`;
      }).join("");
    }
    const detail = $("#review-detail");
    if (detail) {
      detail.innerHTML = `<div class="panel-head"><div><h3>Sample review</h3><p>AI findings are separate from the human decision.</p></div><span class="chip">Preview</span></div>${detailMarkup(selected, "review")}`;
    }
  }

  function filteredRecords() {
    const query = recordQuery.trim().toLowerCase();
    return records.filter((record) => {
      if (recordFilter !== "ALL" && record.qcStatus !== recordFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        record.id,
        record.fileName,
        record.aiStatus,
        record.qcStatus,
        record.ocr.text || "",
        ...record.detections.map((detection) => className(detection.classId))
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }

  function renderRecords() {
    const filtered = filteredRecords();
    const resultCount = $("#records-result-count");
    if (resultCount) {
      resultCount.textContent = `${filtered.length} of ${records.length} sample records`;
    }
    if (!selectedRecordId || !getRecord(selectedRecordId)) {
      selectedRecordId = filtered[0]?.id || null;
    }
    const table = $("#records-table");
    if (table) {
      table.innerHTML = recordsTable(filtered);
    }
    const detail = $("#records-detail");
    if (detail) {
      const selected = selectedRecordId ? getRecord(selectedRecordId) : null;
      detail.innerHTML = selected
        ? `<div class="panel-head"><div><h3>Record detail</h3><p>Static sample evidence and human review history.</p></div><span class="chip">Synthetic</span></div>${detailMarkup(selected, "records")}`
        : '<div class="empty-state">Select a sample record to inspect its evidence.</div>';
    }
  }

  function renderAnalytics() {
    const summary = summarize(records);
    $("#analytics-total").textContent = String(summary.total);
    $("#analytics-detected").textContent = String(summary.detected);
    $("#analytics-detected-meta").textContent = `${summary.detected} of ${summary.total} sample records`;
    $("#analytics-boxes").textContent = String(summary.boxes);
    $("#analytics-reviewed").textContent = String(summary.reviewed);
    $("#analytics-reviewed-meta").textContent = `${summary.accepted} accepted · ${summary.rejected} rejected`;
    renderClassChart($("#analytics-class-chart"), summary.classCounts);
    renderReviewSplit($("#analytics-review-split"), summary);
    $("#analytics-acceptance-note").textContent = summary.reviewed
      ? `Acceptance share: ${summary.accepted} / ${summary.reviewed} reviewed samples (${Math.round(summary.acceptanceRate * 100)}%). Pending records are excluded until a preview decision is made.`
      : "No reviewed samples yet. Acceptance share is undefined while every sample is pending.";
    $("#settings-record-count").textContent = `${summary.total} RECORDS`;
  }

  function updateCounts() {
    const summary = summarize(records);
    const pending = $("#nav-pending-count");
    const total = $("#nav-records-count");
    if (pending) {
      pending.textContent = String(summary.pending);
      pending.setAttribute("aria-label", `${summary.pending} pending sample reviews`);
    }
    if (total) {
      total.textContent = String(summary.total);
      total.setAttribute("aria-label", `${summary.total} sample records`);
    }
  }

  function renderAll() {
    renderOverview();
    renderStation();
    renderReviewQueue();
    renderRecords();
    renderAnalytics();
    updateCounts();
  }

  function showSection(name, updateHash = true) {
    const next = sectionTitles[name] ? name : "overview";
    activeSection = next;
    $$(".dash-section").forEach((section) => {
      section.hidden = section.dataset.section !== next;
    });
    $$("[data-nav]").forEach((button) => {
      const active = button.dataset.nav === next;
      button.classList.toggle("is-active", active);
      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });
    const title = $("#topbar-title");
    if (title) {
      title.textContent = sectionTitles[next];
    }
    if (updateHash) {
      history.replaceState(null, "", `#${next}`);
    }
    closeSidebar();
  }

  function setSidebar(open) {
    if (!shell || !sidebarToggle) {
      return;
    }
    shell.classList.toggle("sidebar-open", open);
    sidebarToggle.setAttribute("aria-expanded", String(open));
  }

  function closeSidebar() {
    setSidebar(false);
  }

  function showToast(message) {
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 4200);
  }

  function applyQc(recordId, decision) {
    const record = getRecord(recordId);
    if (!record) {
      return;
    }
    record.qcStatus = decision;
    record.reviewHistory.push({
      decision,
      at: new Date().toISOString(),
      reviewer: "Preview reviewer",
      note: decision === "PENDING"
        ? "Reopened for preview exploration; no record was saved."
        : "Preview-only sample decision in browser memory; no record was saved."
    });
    selectedReviewId = null;
    selectedRecordId = record.id;
    if (activeSection === "inspection-records") {
      recordFilter = "ALL";
      const status = $("#records-status");
      if (status) {
        status.value = "ALL";
      }
    }
    renderAll();
    showToast(decision === "PENDING"
      ? "Sample reopened in browser memory only. Reload resets it."
      : "Sample QC decision updated in browser memory only. Reload resets it.");
  }

  function resetSampleData() {
    records = cloneRecords(seedRecords);
    selectedReviewId = null;
    selectedRecordId = null;
    recordFilter = "ALL";
    recordQuery = "";
    const search = $("#records-search");
    const status = $("#records-status");
    if (search) {
      search.value = "";
    }
    if (status) {
      status.value = "ALL";
    }
    renderAll();
    showToast("Sample data reset to 12 synthetic records.");
  }

  function openRecord(id, targetSection = "inspection-records") {
    selectedRecordId = id;
    showSection(targetSection);
    if (targetSection === "review-queue") {
      selectedReviewId = id;
      renderReviewQueue();
    } else {
      renderRecords();
    }
  }

  function openReview(id) {
    selectedReviewId = id;
    showSection("review-queue");
    renderReviewQueue();
  }

  $$("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      showSection(button.dataset.nav);
    });
  });

  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-nav]");
    if (nav) {
      return;
    }

    const qcButton = event.target.closest("[data-qc]");
    if (qcButton) {
      applyQc(qcButton.dataset.recordId, qcButton.dataset.qc);
      return;
    }

    const reviewItem = event.target.closest("[data-review-id]");
    if (reviewItem) {
      selectedReviewId = reviewItem.dataset.reviewId;
      renderReviewQueue();
      return;
    }

    const recordButton = event.target.closest("[data-open-record]");
    if (recordButton) {
      openRecord(recordButton.dataset.openRecord, "inspection-records");
      return;
    }

    const reviewButton = event.target.closest("[data-open-review]");
    if (reviewButton) {
      openReview(reviewButton.dataset.openReview);
      return;
    }

    const gotoButton = event.target.closest("[data-goto]");
    if (gotoButton) {
      showSection(gotoButton.dataset.goto);
      return;
    }

    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "reset-sample") {
      resetSampleData();
    } else if (action === "clear-filters") {
      recordFilter = "ALL";
      recordQuery = "";
      if ($("#records-search")) {
        $("#records-search").value = "";
      }
      if ($("#records-status")) {
        $("#records-status").value = "ALL";
      }
      renderRecords();
    }
  });

  const stationSelect = $("#station-record-select");
  if (stationSelect) {
    stationSelect.addEventListener("change", renderStation);
  }

  const recordsSearch = $("#records-search");
  if (recordsSearch) {
    recordsSearch.addEventListener("input", () => {
      recordQuery = recordsSearch.value;
      renderRecords();
    });
  }

  const recordsStatus = $("#records-status");
  if (recordsStatus) {
    recordsStatus.addEventListener("change", () => {
      recordFilter = recordsStatus.value;
      renderRecords();
    });
  }

  if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
      setSidebar(sidebarToggle.getAttribute("aria-expanded") !== "true");
    });
  }

  $$("[data-sidebar-close]").forEach((element) => {
    element.addEventListener("click", closeSidebar);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && shell?.classList.contains("sidebar-open")) {
      closeSidebar();
      sidebarToggle?.focus();
    }
  });

  const initialSection = window.location.hash.replace("#", "");
  renderAll();
  showSection(sectionTitles[initialSection] ? initialSection : "overview", false);
})();
