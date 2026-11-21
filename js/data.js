(function (root) {
  'use strict';

  /**
   * Official De La Salle University (DLSU) 4.0 Grading Scale
   */
  const DLSU_GRADE_SCALE = [
    { value: 4.0, label: '4.0 — Excellent (97–100%)' },
    { value: 3.5, label: '3.5 — Superior (93–96%)' },
    { value: 3.0, label: '3.0 — Very Good (89–92%)' },
    { value: 2.5, label: '2.5 — Good (85–88%)' },
    { value: 2.0, label: '2.0 — Satisfactory (80–84%)' },
    { value: 1.5, label: '1.5 — Fair (75–79%)' },
    { value: 1.0, label: '1.0 — Pass (70–74%)' },
    { value: 0.0, label: '0.0 — Fail (< 70%)' }
  ];

  const VALID_GRADE_VALUES = DLSU_GRADE_SCALE.map((entry) => entry.value);

  /**
   * DLSU Dean's Lister & Cumulative Latin Honors Thresholds
   */
  const HONORS_RULES = {
    DEANS_LIST_MIN_UNITS: 12,
    DEANS_LIST_MIN_GRADE: 2.0,
    FIRST_HONORS_GPA: 3.4,
    SECOND_HONORS_GPA: 3.0,
    SUMMA_CUM_LAUDE: 3.8,
    MAGNA_CUM_LAUDE: 3.6,
    CUM_LAUDE: 3.4,
    HONORABLE_MENTION: 3.2,
    GOOD_STANDING: 2.0
  };

  /**
   * Realistic BS Computer Engineering (DLSU) sample curriculum across 3 terms
   * Includes a 0-unit non-academic course (LASARE1) to demonstrate divisor exclusion.
   */
  const SAMPLE_COURSES = [
    { id: 'c-101', term: 'AY 2025-2026 T1', code: 'CALENG1', title: 'Differential Calculus', units: 3, grade: 3.5 },
    { id: 'c-102', term: 'AY 2025-2026 T1', code: 'ENGPHYS', title: 'Physics for Engineers', units: 3, grade: 3.5 },
    { id: 'c-103', term: 'AY 2025-2026 T1', code: 'LBYPH11', title: 'Engineering Physics Laboratory', units: 1, grade: 4.0 },
    { id: 'c-104', term: 'AY 2025-2026 T1', code: 'FNDSTAT', title: 'Engineering Data Analysis', units: 3, grade: 3.5 },
    { id: 'c-105', term: 'AY 2025-2026 T1', code: 'LBYCPA1', title: 'Computer Programming 1 Lab', units: 2, grade: 4.0 },
    { id: 'c-106', term: 'AY 2025-2026 T1', code: 'GEPCOMM', title: 'Purposive Communication', units: 3, grade: 3.5 },
    { id: 'c-107', term: 'AY 2025-2026 T1', code: 'LASARE1', title: 'Lasallian Recollection 1 (Non-Acad)', units: 0, grade: 4.0 },
    { id: 'c-201', term: 'AY 2025-2026 T2', code: 'CALENG2', title: 'Integral Calculus', units: 3, grade: 3.0 },
    { id: 'c-202', term: 'AY 2025-2026 T2', code: 'LOGCIRT', title: 'Logic Circuits & Switching Theory', units: 3, grade: 3.5 },
    { id: 'c-203', term: 'AY 2025-2026 T2', code: 'LBYCPA2', title: 'Data Structures & Algorithms Lab', units: 2, grade: 3.5 },
    { id: 'c-204', term: 'AY 2025-2026 T2', code: 'DATASTR', title: 'Data Structures & Algorithms', units: 3, grade: 3.0 },
    { id: 'c-205', term: 'AY 2025-2026 T2', code: 'GEETHIC', title: 'Ethics', units: 3, grade: 3.5 },
    { id: 'c-301', term: 'AY 2025-2026 T3', code: 'LBYCPG3', title: 'Web Applications Laboratory', units: 2, grade: 4.0 },
    { id: 'c-302', term: 'AY 2025-2026 T3', code: 'MICPROC', title: 'Microprocessor Systems', units: 3, grade: 3.5 },
    { id: 'c-303', term: 'AY 2025-2026 T3', code: 'LBYCPG1', title: 'Microprocessors Laboratory', units: 1, grade: 4.0 },
    { id: 'c-304', term: 'AY 2025-2026 T3', code: 'COMPNET', title: 'Computer Networks & Architecture', units: 3, grade: 3.5 },
    { id: 'c-305', term: 'AY 2025-2026 T3', code: 'SOFTDES', title: 'Software Design & Engineering', units: 3, grade: 4.0 },
    { id: 'c-306', term: 'AY 2025-2026 T3', code: 'LBYARCH', title: 'Computer Architecture Lab', units: 1, grade: 3.5 }
  ];

  const api = {
    DLSU_GRADE_SCALE,
    VALID_GRADE_VALUES,
    HONORS_RULES,
    SAMPLE_COURSES
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.AnimoTrackData = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
