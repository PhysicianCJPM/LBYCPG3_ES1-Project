import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Data = require('../js/data.js');
const Alg = require('../js/algorithms.js');

const results = [];

function runTest(id, name, fn) {
  try {
    fn();
    results.push({ id, name, status: 'PASS' });
    console.log(`[PASS] ${id}: ${name}`);
  } catch (err) {
    results.push({ id, name, status: 'FAIL', error: err.message });
    console.error(`[FAIL] ${id}: ${name} -> ${err.message}`);
    process.exitCode = 1;
  }
}

runTest('TC-01', 'Weighted Cumulative GWA excludes 0-unit non-academic courses', () => {
  const res = Alg.calculateWeightedGWA(Data.SAMPLE_COURSES);
  assert.equal(res.totalUnits, 42);
  assert.equal(res.academicCourses, 17);
  assert.equal(res.failedCourses, 0);
  assert.ok(Math.abs(res.gwa - 148.5 / 42) < 1e-9);
});

runTest('TC-02', 'Weighted GWA handles empty course list safely without NaN', () => {
  const res = Alg.calculateWeightedGWA([]);
  assert.equal(res.gwa, 0);
  assert.equal(res.totalUnits, 0);
});

runTest('TC-03', 'Per-term grouping and Dean\'s Lister 1st & 2nd Honors classification', () => {
  const grouped = Alg.groupCoursesByTerm(Data.SAMPLE_COURSES);
  assert.equal(grouped.length, 3);
  assert.equal(grouped[0].standing.status, '1st Honors DL');
  assert.ok(Math.abs(grouped[0].gpa - 3.6) < 1e-9);
  assert.equal(grouped[1].standing.status, '2nd Honors DL');
  assert.ok(Math.abs(grouped[1].gpa - 46 / 14) < 1e-9);
  assert.equal(grouped[2].standing.status, '1st Honors DL');
  assert.ok(Math.abs(grouped[2].gpa - 48.5 / 13) < 1e-9);
});

runTest('TC-04', 'Dean\'s Lister disqualifies underload (<12u) and grades below 2.0', () => {
  const underload = [{ term: 'T1', code: 'CALENG1', title: 'Calc', units: 9, grade: 4.0 }];
  assert.equal(Alg.classifyDeansLister(underload).status, 'Underload (<12u)');

  const lowGrade = [
    { term: 'T1', code: 'SUBJ1', title: 'Course A', units: 6, grade: 4.0 },
    { term: 'T1', code: 'SUBJ2', title: 'Course B', units: 6, grade: 1.5 }
  ];
  assert.equal(Alg.classifyDeansLister(lowGrade).status, 'Ineligible (<2.0)');
});

runTest('TC-05', 'Cumulative Latin Honors classification & 0.0 disqualification', () => {
  const sampleHonors = Alg.classifyLatinHonors(Data.SAMPLE_COURSES);
  assert.equal(sampleHonors.label, 'Cum Laude');

  const withFail = Data.SAMPLE_COURSES.concat([
    { id: 'fail-1', term: 'AY 2025-2026 T3', code: 'TEST101', title: 'Test Fail', units: 3, grade: 0.0 }
  ]);
  assert.equal(Alg.classifyLatinHonors(withFail).label, 'Good Standing');
});

runTest('TC-06', 'Target GWA Predictor solves achievable Magna Cum Laude (3.600) goal', () => {
  const overall = Alg.calculateWeightedGWA(Data.SAMPLE_COURSES);
  const pred = Alg.predictRequiredGPA(overall.totalUnits, overall.totalGradePoints, 3.6, 15);
  assert.equal(pred.feasibility, 'ACHIEVABLE');
  assert.ok(Math.abs(pred.requiredGpa - 3.78) < 1e-9);
});

runTest('TC-07', 'Target GWA Predictor flags mathematically unachievable (>4.0) targets', () => {
  const overall = Alg.calculateWeightedGWA(Data.SAMPLE_COURSES);
  const pred = Alg.predictRequiredGPA(overall.totalUnits, overall.totalGradePoints, 3.9, 6);
  assert.equal(pred.feasibility, 'UNACHIEVABLE');
  assert.ok(pred.requiredGpa > 4.0);
  assert.ok(pred.maxPossibleGwa < 3.9);
});

runTest('TC-08', 'Target GWA Predictor detects already-secured low targets and invalid inputs', () => {
  const already = Alg.predictRequiredGPA(42, 148.5, 2.0, 15);
  assert.equal(already.feasibility, 'ALREADY_MET');

  const invalid = Alg.predictRequiredGPA(42, 148.5, 4.5, 15);
  assert.equal(invalid.feasibility, 'INVALID');
});

runTest('TC-09', 'Multi-criteria search, term filter, and deterministic grade sorting', () => {
  const filtered = Alg.filterAndSortCourses(Data.SAMPLE_COURSES, {
    query: 'lab',
    term: 'AY 2025-2026 T3',
    sortBy: 'grade-desc'
  });
  assert.equal(filtered.length, 3);
  assert.equal(filtered[0].code, 'LBYCPG1');
  assert.equal(filtered[1].code, 'LBYCPG3');
  assert.equal(filtered[2].code, 'LBYARCH');
});

runTest('TC-10', 'Regex course code, boundary units, DLSU grade scale, and duplicate validation', () => {
  const good = Alg.validateCourseInput(
    { term: 'AY 2026-2027 T1', code: 'lbycpg4', title: 'Embedded Web Lab', units: 2, grade: 4.0 },
    Data.SAMPLE_COURSES,
    null
  );
  assert.equal(good.valid, true);
  assert.equal(good.normalized.code, 'LBYCPG4');

  const badCodeAndDup = Alg.validateCourseInput(
    { term: 'AY 2025-2026 T3', code: 'LBYCPG3', title: 'Web Apps', units: 2, grade: 3.75 },
    Data.SAMPLE_COURSES,
    null
  );
  assert.equal(badCodeAndDup.valid, false);
  assert.equal(badCodeAndDup.errors.length, 2);
});

const passed = results.filter((r) => r.status === 'PASS').length;
console.log(`\nSummary: ${passed}/${results.length} tests passed.`);
