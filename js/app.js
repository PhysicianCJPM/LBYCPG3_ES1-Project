(function () {
  'use strict';

  const STORAGE_KEY = 'animotrack_courses_v1';
  const Data = window.AnimoTrackData;
  const Alg = window.AnimoTrackAlgorithms;
  const Charts = window.AnimoTrackCharts;

  let courses = [];
  let courseModal = null;

  // Cached DOM references
  const els = {
    alertContainer: document.getElementById('alertContainer'),
    kpiCumulativeGwa: document.getElementById('kpiCumulativeGwa'),
    kpiTotalPoints: document.getElementById('kpiTotalPoints'),
    kpiTotalUnits: document.getElementById('kpiTotalUnits'),
    kpiCourseCount: document.getElementById('kpiCourseCount'),
    kpiLatestStanding: document.getElementById('kpiLatestStanding'),
    kpiLatestTermMeta: document.getElementById('kpiLatestTermMeta'),
    kpiLatinHonors: document.getElementById('kpiLatinHonors'),
    kpiHonorsMeta: document.getElementById('kpiHonorsMeta'),
    visibleCourseBadge: document.getElementById('visibleCourseBadge'),
    searchInput: document.getElementById('searchInput'),
    termFilter: document.getElementById('termFilter'),
    sortSelect: document.getElementById('sortSelect'),
    btnResetFilters: document.getElementById('btnResetFilters'),
    courseTableBody: document.getElementById('courseTableBody'),
    termSummaryBody: document.getElementById('termSummaryBody'),
    gradeScaleReference: document.getElementById('gradeScaleReference'),
    termTrendCanvas: document.getElementById('termTrendCanvas'),
    gradeDistCanvas: document.getElementById('gradeDistCanvas'),
    predictorForm: document.getElementById('predictorForm'),
    targetGwaInput: document.getElementById('targetGwaInput'),
    upcomingUnitsInput: document.getElementById('upcomingUnitsInput'),
    predictorResult: document.getElementById('predictorResult'),
    btnLoadSample: document.getElementById('btnLoadSample'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    btnExportJson: document.getElementById('btnExportJson'),
    importJsonInput: document.getElementById('importJsonInput'),
    btnOpenAddModal: document.getElementById('btnOpenAddModal'),
    courseModalEl: document.getElementById('courseModal'),
    courseModalLabel: document.getElementById('courseModalLabel'),
    courseForm: document.getElementById('courseForm'),
    modalErrorBox: document.getElementById('modalErrorBox'),
    courseIdInput: document.getElementById('courseIdInput'),
    courseTermInput: document.getElementById('courseTermInput'),
    courseCodeInput: document.getElementById('courseCodeInput'),
    courseTitleInput: document.getElementById('courseTitleInput'),
    courseUnitsInput: document.getElementById('courseUnitsInput'),
    courseGradeInput: document.getElementById('courseGradeInput')
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showAlert(message, type) {
    const variant = type || 'success';
    els.alertContainer.innerHTML =
      `<div class="alert alert-${variant} alert-dismissible fade show py-2 small" role="alert">` +
      `${escapeHtml(message)}` +
      `<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>` +
      `</div>`;
  }

  function loadCourses() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          courses = parsed;
          return;
        }
      }
    } catch (err) {
      // Fallback safely to sample curriculum if localStorage is unavailable
    }
    courses = Data.SAMPLE_COURSES.map((item) => Object.assign({}, item));
    saveCourses();
  }

  function saveCourses() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch (err) {
      // Ignore quota/storage errors in restricted contexts
    }
  }

  function populateStaticControls() {
    els.courseGradeInput.innerHTML = Data.DLSU_GRADE_SCALE.map(
      (g) => `<option value="${g.value.toFixed(1)}">${escapeHtml(g.label)}</option>`
    ).join('');

    els.gradeScaleReference.innerHTML = Data.DLSU_GRADE_SCALE.map((g) => {
      const parts = g.label.split(' — ');
      return `<tr><td class="fw-bold text-animo">${escapeHtml(parts[0])}</td><td>${escapeHtml(parts[1])}</td></tr>`;
    }).join('');
  }

  function syncTermFilterOptions(termSummaries) {
    const currentSelection = els.termFilter.value || 'ALL';
    const options = ['<option value="ALL">All Terms</option>'].concat(
      termSummaries.map((t) => `<option value="${escapeHtml(t.term)}">${escapeHtml(t.term)}</option>`)
    );
    els.termFilter.innerHTML = options.join('');
    if (termSummaries.some((t) => t.term === currentSelection)) {
      els.termFilter.value = currentSelection;
    } else {
      els.termFilter.value = 'ALL';
    }
  }

  function getGradePillClass(grade) {
    if (grade >= 3.5) return 'grade-high';
    if (grade >= 2.5) return 'grade-mid';
    if (grade >= 1.0) return 'grade-low';
    return 'grade-fail';
  }

  function renderPredictor(overallMetrics) {
    const target = parseFloat(els.targetGwaInput.value);
    const upcomingUnits = parseInt(els.upcomingUnitsInput.value, 10);
    const res = Alg.predictRequiredGPA(
      overallMetrics.totalUnits,
      overallMetrics.totalGradePoints,
      target,
      upcomingUnits
    );

    let badgeClass = 'bg-secondary';
    let label = 'Invalid Input';
    if (res.feasibility === 'ACHIEVABLE') {
      badgeClass = 'bg-success';
      label = 'Achievable';
    } else if (res.feasibility === 'ALREADY_MET') {
      badgeClass = 'bg-primary';
      label = 'Already Secured';
    } else if (res.feasibility === 'UNACHIEVABLE') {
      badgeClass = 'bg-danger';
      label = 'Exceeds 4.0 Scale';
    }

    const progressPct =
      res.requiredGpa !== null ? Math.min(Math.max((res.requiredGpa / 4.0) * 100, 0), 100) : 0;

    els.predictorResult.innerHTML =
      `<div class="d-flex justify-content-between align-items-center mb-2">` +
      `<span class="fw-semibold">Forecast Result</span>` +
      `<span class="badge ${badgeClass}">${label}</span>` +
      `</div>` +
      `<p class="mb-2">${escapeHtml(res.message)}</p>` +
      `<div class="progress" style="height: 8px;" role="progressbar" aria-label="Required grade ratio" aria-valuenow="${Math.round(progressPct)}" aria-valuemin="0" aria-valuemax="100">` +
      `<div class="progress-bar ${res.feasibility === 'UNACHIEVABLE' ? 'bg-danger' : 'bg-animo'}" style="width: ${progressPct.toFixed(1)}%"></div>` +
      `</div>`;
  }

  function renderDashboard() {
    const overall = Alg.calculateWeightedGWA(courses);
    const termSummaries = Alg.groupCoursesByTerm(courses);
    const honors = Alg.classifyLatinHonors(courses);

    // 1. Update KPI Cards
    els.kpiCumulativeGwa.textContent = overall.gwa.toFixed(3);
    els.kpiTotalPoints.textContent = `${overall.totalGradePoints.toFixed(2)} weighted points`;
    els.kpiTotalUnits.textContent = String(overall.totalUnits);
    els.kpiCourseCount.textContent = `${courses.length} total (${overall.academicCourses} academic)`;

    if (termSummaries.length > 0) {
      const latest = termSummaries[termSummaries.length - 1];
      els.kpiLatestStanding.innerHTML = `<span class="badge ${latest.standing.badgeClass}">${escapeHtml(latest.standing.status)}</span>`;
      els.kpiLatestTermMeta.textContent = `${latest.term} • GPA ${latest.gpa.toFixed(3)} (${latest.totalUnits}u)`;
    } else {
      els.kpiLatestStanding.textContent = '—';
      els.kpiLatestTermMeta.textContent = 'No active term';
    }

    els.kpiLatinHonors.textContent = honors.label;
    els.kpiHonorsMeta.textContent = honors.note;

    // 2. Sync Filter Dropdown & Render Filtered Table
    syncTermFilterOptions(termSummaries);
    const visibleCourses = Alg.filterAndSortCourses(courses, {
      query: els.searchInput.value,
      term: els.termFilter.value,
      sortBy: els.sortSelect.value
    });

    els.visibleCourseBadge.textContent = `${visibleCourses.length} of ${courses.length} shown`;

    if (visibleCourses.length === 0) {
      els.courseTableBody.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-4">No matching courses found. Add a course or clear filters.</td></tr>';
    } else {
      els.courseTableBody.innerHTML = visibleCourses
        .map((c) => {
          const pillClass = getGradePillClass(Number(c.grade));
          const unitBadge =
            Number(c.units) === 0
              ? '<span class="badge bg-light text-muted border">0 (Non-Acad)</span>'
              : escapeHtml(c.units);
          return (
            `<tr>` +
            `<td class="small text-muted text-nowrap">${escapeHtml(c.term)}</td>` +
            `<td class="fw-bold text-nowrap">${escapeHtml(c.code)}</td>` +
            `<td>${escapeHtml(c.title)}</td>` +
            `<td class="text-center">${unitBadge}</td>` +
            `<td class="text-center"><span class="grade-pill ${pillClass}">${Number(c.grade).toFixed(1)}</span></td>` +
            `<td class="text-end text-nowrap">` +
            `<button type="button" class="btn btn-outline-secondary btn-sm me-1 btn-edit" data-id="${escapeHtml(c.id)}">Edit</button>` +
            `<button type="button" class="btn btn-outline-danger btn-sm btn-delete" data-id="${escapeHtml(c.id)}">Delete</button>` +
            `</td>` +
            `</tr>`
          );
        })
        .join('');
    }

    // 3. Render Term Summary Table
    if (termSummaries.length === 0) {
      els.termSummaryBody.innerHTML =
        '<tr><td colspan="4" class="text-center text-muted py-3 small">No term records available.</td></tr>';
    } else {
      els.termSummaryBody.innerHTML = termSummaries
        .map(
          (t) =>
            `<tr>` +
            `<td class="ps-3 small fw-semibold">${escapeHtml(t.term)}</td>` +
            `<td class="text-center small">${t.totalUnits}</td>` +
            `<td class="text-center small fw-bold">${t.gpa.toFixed(3)}</td>` +
            `<td class="pe-3 text-end"><span class="badge ${t.standing.badgeClass}">${escapeHtml(t.standing.status)}</span></td>` +
            `</tr>`
        )
        .join('');
    }

    // 4. Update Predictor & HTML5 Canvas Charts
    renderPredictor(overall);
    Charts.renderTermTrendChart(els.termTrendCanvas, termSummaries);
    Charts.renderGradeDistributionChart(els.gradeDistCanvas, courses);
  }

  function openCourseModal(courseToEdit) {
    els.modalErrorBox.classList.add('d-none');
    els.modalErrorBox.innerHTML = '';

    if (courseToEdit) {
      els.courseModalLabel.textContent = `Edit Course — ${courseToEdit.code}`;
      els.courseIdInput.value = courseToEdit.id;
      els.courseTermInput.value = courseToEdit.term;
      els.courseCodeInput.value = courseToEdit.code;
      els.courseTitleInput.value = courseToEdit.title;
      els.courseUnitsInput.value = courseToEdit.units;
      els.courseGradeInput.value = Number(courseToEdit.grade).toFixed(1);
    } else {
      els.courseModalLabel.textContent = 'Add New Course';
      els.courseIdInput.value = '';
      els.courseTermInput.value = courses.length > 0 ? courses[courses.length - 1].term : 'AY 2025-2026 T3';
      els.courseCodeInput.value = '';
      els.courseTitleInput.value = '';
      els.courseUnitsInput.value = '3';
      els.courseGradeInput.value = '4.0';
    }
    courseModal.show();
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    triggerDownload('animotrack_courses.json', JSON.stringify(courses, null, 2), 'application/json');
    showAlert('Exported course ledger as animotrack_courses.json.', 'info');
  }

  function exportCsv() {
    const header = 'Term,Code,Title,Units,Grade\n';
    const rows = courses
      .map((c) => {
        const safeTitle = `"${String(c.title).replace(/"/g, '""')}"`;
        const safeTerm = `"${String(c.term).replace(/"/g, '""')}"`;
        return `${safeTerm},${c.code},${safeTitle},${c.units},${Number(c.grade).toFixed(1)}`;
      })
      .join('\n');
    triggerDownload('animotrack_courses.csv', header + rows, 'text/csv;charset=utf-8;');
    showAlert('Exported course ledger as animotrack_courses.csv.', 'info');
  }

  function bindEvents() {
    els.btnOpenAddModal.addEventListener('click', () => openCourseModal(null));

    els.courseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const editingId = els.courseIdInput.value || null;
      const result = Alg.validateCourseInput(
        {
          term: els.courseTermInput.value,
          code: els.courseCodeInput.value,
          title: els.courseTitleInput.value,
          units: parseInt(els.courseUnitsInput.value, 10),
          grade: parseFloat(els.courseGradeInput.value)
        },
        courses,
        editingId
      );

      if (!result.valid) {
        els.modalErrorBox.innerHTML = result.errors.map((err) => `<div>&bull; ${escapeHtml(err)}</div>`).join('');
        els.modalErrorBox.classList.remove('d-none');
        return;
      }

      if (editingId) {
        courses = courses.map((c) => (c.id === editingId ? Object.assign({ id: editingId }, result.normalized) : c));
        showAlert(`Updated ${result.normalized.code} (${result.normalized.term}).`, 'success');
      } else {
        courses.push(Object.assign({ id: `c-${Date.now()}` }, result.normalized));
        showAlert(`Added ${result.normalized.code} (${result.normalized.term}) to ledger.`, 'success');
      }

      saveCourses();
      renderDashboard();
      courseModal.hide();
    });

    els.courseTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.btn-edit');
      const deleteBtn = e.target.closest('.btn-delete');
      if (editBtn) {
        const targetCourse = courses.find((c) => c.id === editBtn.dataset.id);
        if (targetCourse) openCourseModal(targetCourse);
      } else if (deleteBtn) {
        const targetCourse = courses.find((c) => c.id === deleteBtn.dataset.id);
        if (targetCourse) {
          courses = courses.filter((c) => c.id !== targetCourse.id);
          saveCourses();
          renderDashboard();
          showAlert(`Removed ${targetCourse.code} from ${targetCourse.term}.`, 'warning');
        }
      }
    });

    els.searchInput.addEventListener('input', renderDashboard);
    els.termFilter.addEventListener('change', renderDashboard);
    els.sortSelect.addEventListener('change', renderDashboard);
    els.btnResetFilters.addEventListener('click', () => {
      els.searchInput.value = '';
      els.termFilter.value = 'ALL';
      els.sortSelect.value = 'term-asc';
      renderDashboard();
    });

    els.predictorForm.addEventListener('submit', (e) => {
      e.preventDefault();
      renderPredictor(Alg.calculateWeightedGWA(courses));
    });
    els.targetGwaInput.addEventListener('input', () => renderPredictor(Alg.calculateWeightedGWA(courses)));
    els.upcomingUnitsInput.addEventListener('input', () => renderPredictor(Alg.calculateWeightedGWA(courses)));

    els.btnLoadSample.addEventListener('click', () => {
      courses = Data.SAMPLE_COURSES.map((item) => Object.assign({}, item));
      saveCourses();
      renderDashboard();
      showAlert('Restored default DLSU BS Computer Engineering sample curriculum.', 'info');
    });

    els.btnExportJson.addEventListener('click', exportJson);
    els.btnExportCsv.addEventListener('click', exportCsv);

    els.importJsonInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (!Array.isArray(imported)) throw new Error('JSON root must be an array.');
          const validated = [];
          for (let i = 0; i < imported.length; i += 1) {
            const check = Alg.validateCourseInput(imported[i], validated, null);
            if (!check.valid) {
              throw new Error(`Row ${i + 1}: ${check.errors[0]}`);
            }
            validated.push(Object.assign({ id: `imp-${Date.now()}-${i}` }, check.normalized));
          }
          courses = validated;
          saveCourses();
          renderDashboard();
          showAlert(`Successfully imported ${validated.length} courses from ${file.name}.`, 'success');
        } catch (err) {
          showAlert(`Import failed: ${err.message}`, 'danger');
        } finally {
          els.importJsonInput.value = '';
        }
      };
      reader.readAsText(file);
    });

    window.addEventListener('resize', () => {
      Charts.renderTermTrendChart(els.termTrendCanvas, Alg.groupCoursesByTerm(courses));
      Charts.renderGradeDistributionChart(els.gradeDistCanvas, courses);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    courseModal = new bootstrap.Modal(els.courseModalEl);
    populateStaticControls();
    loadCourses();
    bindEvents();
    renderDashboard();
  });
})();
