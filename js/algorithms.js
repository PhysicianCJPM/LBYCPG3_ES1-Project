(function (root) {
  'use strict';

  const Data =
    typeof module !== 'undefined' && module.exports
      ? require('./data.js')
      : root.AnimoTrackData;

  const COURSE_CODE_REGEX = /^[A-Z]{3,7}[0-9]{0,2}[A-Z]?$/;

  /**
   * Algorithm 1: Weighted GWA / Term GPA Calculation — O(n)
   * Excludes 0-unit non-academic courses from total academic units and grade points.
   */
  function calculateWeightedGWA(courses) {
    if (!Array.isArray(courses) || courses.length === 0) {
      return { gwa: 0, totalUnits: 0, totalGradePoints: 0, academicCourses: 0, failedCourses: 0 };
    }

    let totalUnits = 0;
    let totalGradePoints = 0;
    let academicCourses = 0;
    let failedCourses = 0;

    for (let i = 0; i < courses.length; i += 1) {
      const units = Number(courses[i].units);
      const grade = Number(courses[i].grade);
      if (units > 0) {
        totalUnits += units;
        totalGradePoints += units * grade;
        academicCourses += 1;
        if (grade === 0) {
          failedCourses += 1;
        }
      }
    }

    const gwa = totalUnits > 0 ? totalGradePoints / totalUnits : 0;
    return {
      gwa,
      totalUnits,
      totalGradePoints,
      academicCourses,
      failedCourses
    };
  }

  /**
   * Algorithm 2A: DLSU Per-Term Dean's Lister Classification — O(n)
   * Requires >= 12 academic units and no academic course grade below 2.0.
   */
  function classifyDeansLister(termCourses) {
    const metrics = calculateWeightedGWA(termCourses);
    const rules = Data.HONORS_RULES;

    if (metrics.totalUnits === 0) {
      return { status: 'No Academic Units', badgeClass: 'bg-secondary', eligible: false };
    }

    const hasGradeBelowMin = termCourses.some(
      (c) => Number(c.units) > 0 && Number(c.grade) < rules.DEANS_LIST_MIN_GRADE
    );

    if (metrics.totalUnits < rules.DEANS_LIST_MIN_UNITS) {
      return { status: 'Underload (<12u)', badgeClass: 'bg-secondary', eligible: false };
    }
    if (hasGradeBelowMin) {
      return { status: 'Ineligible (<2.0)', badgeClass: 'bg-warning text-dark', eligible: false };
    }
    if (metrics.gwa >= rules.FIRST_HONORS_GPA) {
      return { status: '1st Honors DL', badgeClass: 'bg-success', eligible: true };
    }
    if (metrics.gwa >= rules.SECOND_HONORS_GPA) {
      return { status: '2nd Honors DL', badgeClass: 'bg-primary', eligible: true };
    }
    return { status: 'Regular Standing', badgeClass: 'bg-light text-dark border', eligible: false };
  }

  /**
   * Algorithm 2B: Cumulative Latin Honors Projection — O(n)
   */
  function classifyLatinHonors(courses) {
    const metrics = calculateWeightedGWA(courses);
    const rules = Data.HONORS_RULES;

    if (metrics.totalUnits === 0) {
      return { label: 'No Records', note: 'Add courses to calculate projection' };
    }
    if (metrics.failedCourses > 0) {
      return {
        label: metrics.gwa >= rules.GOOD_STANDING ? 'Good Standing' : 'Academic Warning',
        note: 'Failing grade (0.0) disqualifies Latin Honors'
      };
    }
    if (metrics.gwa >= rules.SUMMA_CUM_LAUDE) {
      return { label: 'Summa Cum Laude', note: 'Cumulative GWA >= 3.800' };
    }
    if (metrics.gwa >= rules.MAGNA_CUM_LAUDE) {
      return { label: 'Magna Cum Laude', note: 'Cumulative GWA >= 3.600' };
    }
    if (metrics.gwa >= rules.CUM_LAUDE) {
      return { label: 'Cum Laude', note: 'Cumulative GWA >= 3.400' };
    }
    if (metrics.gwa >= rules.HONORABLE_MENTION) {
      return { label: 'Honorable Mention', note: 'Cumulative GWA >= 3.200' };
    }
    if (metrics.gwa >= rules.GOOD_STANDING) {
      return { label: 'Good Standing', note: 'Cumulative GWA >= 2.000' };
    }
    return { label: 'Academic Warning', note: 'Cumulative GWA below 2.000' };
  }

  /**
   * Group courses chronologically by term and compute per-term GPA + DL status.
   */
  function groupCoursesByTerm(courses) {
    const termMap = new Map();
    for (let i = 0; i < courses.length; i += 1) {
      const c = courses[i];
      if (!termMap.has(c.term)) {
        termMap.set(c.term, []);
      }
      termMap.get(c.term).push(c);
    }

    const sortedTerms = Array.from(termMap.keys()).sort((a, b) => a.localeCompare(b));
    return sortedTerms.map((term) => {
      const list = termMap.get(term);
      const stats = calculateWeightedGWA(list);
      const standing = classifyDeansLister(list);
      return {
        term,
        courses: list,
        totalUnits: stats.totalUnits,
        gpa: stats.gwa,
        standing
      };
    });
  }

  /**
   * Algorithm 3: Target Cumulative GWA Predictor — O(1)
   * G_req = (T * (U_curr + U_next) - P_curr) / U_next
   */
  function predictRequiredGPA(currentUnits, currentGradePoints, targetGwa, upcomingUnits) {
    const uCurr = Number(currentUnits);
    const pCurr = Number(currentGradePoints);
    const target = Number(targetGwa);
    const uNext = Number(upcomingUnits);

    if (
      !Number.isFinite(target) ||
      target < 1.0 ||
      target > 4.0 ||
      !Number.isFinite(uNext) ||
      uNext <= 0
    ) {
      return {
        feasibility: 'INVALID',
        requiredGpa: null,
        maxPossibleGwa: null,
        message: 'Enter a target GWA between 1.000 and 4.000 and upcoming units > 0.'
      };
    }

    const totalFutureUnits = uCurr + uNext;
    const requiredPoints = target * totalFutureUnits - pCurr;
    const requiredGpa = requiredPoints / uNext;
    const maxPossibleGwa = (pCurr + 4.0 * uNext) / totalFutureUnits;

    if (requiredGpa <= 0) {
      return {
        feasibility: 'ALREADY_MET',
        requiredGpa: 0,
        maxPossibleGwa,
        message: `Target of ${target.toFixed(3)} is already secured even with minimum passing grades.`
      };
    }

    if (requiredGpa <= 4.0) {
      return {
        feasibility: 'ACHIEVABLE',
        requiredGpa,
        maxPossibleGwa,
        message: `Maintain an average of ${requiredGpa.toFixed(3)} across your next ${uNext} units.`
      };
    }

    return {
      feasibility: 'UNACHIEVABLE',
      requiredGpa,
      maxPossibleGwa,
      message: `Needs ${requiredGpa.toFixed(3)} (> 4.000). Maximum possible GWA with ${uNext} upcoming units is ${maxPossibleGwa.toFixed(3)}.`
    };
  }

  /**
   * Algorithm 4: Multi-Criteria Search, Term Filter & Deterministic Sort — O(n log n)
   */
  function filterAndSortCourses(courses, options) {
    const opts = options || {};
    const query = (opts.query || '').trim().toLowerCase();
    const term = opts.term || 'ALL';
    const sortBy = opts.sortBy || 'term-asc';

    const filtered = courses.filter((c) => {
      const matchesTerm = term === 'ALL' || c.term === term;
      const matchesQuery =
        query === '' ||
        c.code.toLowerCase().includes(query) ||
        c.title.toLowerCase().includes(query) ||
        c.term.toLowerCase().includes(query);
      return matchesTerm && matchesQuery;
    });

    return filtered.slice().sort((a, b) => {
      switch (sortBy) {
        case 'term-desc':
          return b.term.localeCompare(a.term) || a.code.localeCompare(b.code);
        case 'grade-desc':
          return Number(b.grade) - Number(a.grade) || a.code.localeCompare(b.code);
        case 'grade-asc':
          return Number(a.grade) - Number(b.grade) || a.code.localeCompare(b.code);
        case 'code-asc':
          return a.code.localeCompare(b.code) || a.term.localeCompare(b.term);
        case 'units-desc':
          return Number(b.units) - Number(a.units) || a.code.localeCompare(b.code);
        case 'term-asc':
        default:
          return a.term.localeCompare(b.term) || a.code.localeCompare(b.code);
      }
    });
  }

  /**
   * Algorithm 5: Form Input & Duplicate Validation using Regular Expressions — O(n)
   */
  function validateCourseInput(input, existingCourses, editingId) {
    const errors = [];
    const term = String(input.term || '').trim();
    const code = String(input.code || '').trim().toUpperCase();
    const title = String(input.title || '').trim();
    const units = Number(input.units);
    const grade = Number(input.grade);

    if (term.length < 2) {
      errors.push('Academic term is required (e.g., AY 2025-2026 T3).');
    }
    if (!COURSE_CODE_REGEX.test(code)) {
      errors.push('Course code must match DLSU format (3–7 letters + optional digits/letter, e.g., LBYCPG3).');
    }
    if (title.length < 3) {
      errors.push('Course title must be at least 3 characters.');
    }
    if (!Number.isInteger(units) || units < 0 || units > 6) {
      errors.push('Units must be an integer between 0 and 6.');
    }
    if (!Data.VALID_GRADE_VALUES.includes(grade)) {
      errors.push('Grade must be a valid DLSU 4.0 scale value (0.0 to 4.0 in 0.5 increments).');
    }

    if (Array.isArray(existingCourses)) {
      const duplicate = existingCourses.some(
        (c) =>
          c.id !== editingId &&
          c.term.toLowerCase() === term.toLowerCase() &&
          c.code.toUpperCase() === code
      );
      if (duplicate) {
        errors.push(`Duplicate entry: ${code} already exists in ${term}.`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      normalized: { term, code, title, units, grade }
    };
  }

  const api = {
    COURSE_CODE_REGEX,
    calculateWeightedGWA,
    classifyDeansLister,
    classifyLatinHonors,
    groupCoursesByTerm,
    predictRequiredGPA,
    filterAndSortCourses,
    validateCourseInput
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.AnimoTrackAlgorithms = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
