// Phase 3 기초 채점 엔진(Stage 1: 출력 정규화 기반 PASS/FAIL 비교 유틸리티)
// Python, Java, C++, Kotlin 4개 언어의 미세한 출력 포맷 차이(따옴표, 공백, True/true 등)를
// 표준화하여 기댓값과 공정하게 1:1 비교합니다.

export function normalizeOutputValue(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/['"]/g, '')        // Python 리스트 ['a', 'b'] 와 Java/Kotlin [a, b] 따옴표 통일
    .replace(/\s*,\s*/g, ',')    // 콤마 주변 공백 통일 ([0, 1] === [0,1])
    .replace(/\s+/g, ' ')        // 연속 공백 단일화
    .toLowerCase();              // Python True/False 와 Java/C++/Kotlin true/false 통일
}

/**
 * 실행 결과(stdout)를 줄 단위로 분리해 문제의 expectedOutputs와 대조합니다.
 */
export function evaluateProblemOutput(problem, rawOutput, exitCode) {
  const expectedList = problem.expectedOutputs || problem.examples.map((ex) => ex.output);
  const actualLines = String(rawOutput ?? '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (exitCode !== 0) {
    return {
      problemId: problem.id,
      problemTitle: problem.title,
      allPassed: false,
      passedCount: 0,
      totalCount: expectedList.length,
      errorExitCode: exitCode,
      rawOutput: String(rawOutput ?? ''),
      cases: expectedList.map((expected, idx) => ({
        index: idx + 1,
        input: problem.examples[idx]?.input || '',
        expected,
        actual: '(실행 오류로 출력 없음)',
        passed: false,
      })),
    };
  }

  const cases = expectedList.map((expected, idx) => {
    const actual = actualLines[idx] ?? '(출력 없음)';
    const passed =
      actualLines[idx] !== undefined &&
      normalizeOutputValue(actual) === normalizeOutputValue(expected);
    return {
      index: idx + 1,
      input: problem.examples[idx]?.input || '',
      expected,
      actual,
      passed,
    };
  });

  const passedCount = cases.filter((c) => c.passed).length;

  return {
    problemId: problem.id,
    problemTitle: problem.title,
    allPassed: passedCount === expectedList.length && expectedList.length > 0,
    passedCount,
    totalCount: expectedList.length,
    errorExitCode: 0,
    rawOutput: String(rawOutput ?? ''),
    cases,
  };
}
