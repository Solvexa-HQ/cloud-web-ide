import { useState, useMemo } from 'react';
import { Search, BookOpen, ArrowLeft, X, Sparkles, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { SAMPLE_PROBLEMS } from '../data/sampleProblems';

// 난이도별 배지 스타일 매핑
const LEVEL_BADGE_STYLES = {
  1: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  2: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  3: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

/**
 * 프로그래머스 스타일 좌측 문제 검색 및 문제 설명 패널
 * - 데스크톱: 좌측 분할 패널로 표시
 * - 모바일: 좌측 상단 토글 버튼 클릭 시 오버레이 슬라이드 드로어로 표시
 */
export default function ProblemPanel({
  selectedProblem,
  onSelectProblem,
  onApplyStarterCode,
  onClose,
}) {
  // 'search' (문제 검색/목록 뷰) | 'detail' (선택된 문제 설명 뷰)
  const [viewMode, setViewMode] = useState(selectedProblem ? 'detail' : 'search');
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');

  // 난이도별 전체 문제 수 집계
  const levelCounts = useMemo(() => {
    const counts = { ALL: SAMPLE_PROBLEMS.length, 1: 0, 2: 0, 3: 0 };
    for (const p of SAMPLE_PROBLEMS) {
      if (counts[p.level] !== undefined) counts[p.level] += 1;
    }
    return counts;
  }, []);

  // 검색어 및 난이도 필터에 따른 문제 목록 필터링
  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAMPLE_PROBLEMS.filter((problem) => {
      const matchLevel = levelFilter === 'ALL' || problem.level === Number(levelFilter);
      if (!matchLevel) return false;
      if (!q) return true;
      return (
        String(problem.id).includes(q) ||
        problem.title.toLowerCase().includes(q) ||
        problem.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, levelFilter]);

  // 현재 열린 문제의 이전/다음 문제 계산
  const currentIdx = selectedProblem
    ? SAMPLE_PROBLEMS.findIndex((p) => p.id === selectedProblem.id)
    : -1;
  const prevProblem = currentIdx > 0 ? SAMPLE_PROBLEMS[currentIdx - 1] : null;
  const nextProblem =
    currentIdx >= 0 && currentIdx < SAMPLE_PROBLEMS.length - 1
      ? SAMPLE_PROBLEMS[currentIdx + 1]
      : null;

  // 목록에서 문제 클릭 시 선택 후 상세 보기로 전환
  const handlePickProblem = (problem) => {
    onSelectProblem(problem);
    setViewMode('detail');
  };

  return (
    <aside className="flex flex-col h-full w-full bg-slate-900/95 text-slate-200 overflow-hidden select-text">
      {/* 문제 패널 상단 헤더: 제목/검색 전환 및 모바일 닫기 버튼 */}
      <div className="flex items-center justify-between px-3.5 h-10 bg-slate-900 border-b border-slate-800 shrink-0 gap-2">
        {viewMode === 'detail' && selectedProblem ? (
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setViewMode('search')}
              title="다른 문제 검색"
              className="flex items-center gap-1 text-xs text-indigo-300 hover:text-indigo-200 bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>문제 검색</span>
            </button>
            <span className="text-xs font-semibold text-slate-100 truncate">
              #{selectedProblem.id} {selectedProblem.title}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>코딩 문제 검색</span>
            <span className="text-[11px] font-normal text-slate-400">({filteredProblems.length}/{SAMPLE_PROBLEMS.length})</span>
          </div>
        )}

        <div className="flex items-center gap-1 shrink-0">
          {viewMode === 'search' && selectedProblem && (
            <button
              onClick={() => setViewMode('detail')}
              className="text-[11px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700 cursor-pointer"
            >
              열린 문제 보기
            </button>
          )}
          <button
            onClick={onClose}
            title="문제 패널 닫기"
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 본문 영역: 문제 검색 목록 뷰 또는 문제 상세 설명 뷰 */}
      {viewMode === 'search' || !selectedProblem ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* 검색 입력창 및 난이도별 카운트 필터 */}
          <div className="p-3 border-b border-slate-800 space-y-2.5 shrink-0 bg-slate-900/60">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="문제 번호, 제목, 알고리즘 태그 검색..."
                className="w-full pl-9 pr-8 py-2 bg-slate-950 text-xs md:text-sm text-slate-100 placeholder-slate-500 rounded-lg border border-slate-700 focus:outline-none focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  title="검색어 지우기"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {['ALL', '1', '2', '3'].map((lv) => (
                <button
                  key={lv}
                  onClick={() => setLevelFilter(lv)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border transition cursor-pointer shrink-0 ${
                    levelFilter === lv
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {lv === 'ALL'
                    ? `전체 (${levelCounts.ALL})`
                    : `Lv.${lv} (${levelCounts[lv]})`}
                </button>
              ))}
            </div>
          </div>

          {/* 필터링된 문제 목록 */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredProblems.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500">
                검색 조건에 맞는 문제가 없습니다.
              </div>
            ) : (
              filteredProblems.map((problem) => {
                const isSelected = selectedProblem?.id === problem.id;
                return (
                  <button
                    key={problem.id}
                    type="button"
                    onClick={() => handlePickProblem(problem)}
                    className={`w-full text-left p-3 rounded-lg border transition cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/50 border-indigo-500/60'
                        : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                            LEVEL_BADGE_STYLES[problem.level] || LEVEL_BADGE_STYLES[1]
                          }`}
                        >
                          Lv.{problem.level}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">#{problem.id}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {problem.category}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-100">{problem.title}</div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-5 text-xs md:text-sm leading-relaxed">
            {/* 문제 메타 정보 및 기본 코드 적용 버튼 */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                      LEVEL_BADGE_STYLES[selectedProblem.level] || LEVEL_BADGE_STYLES[1]
                    }`}
                  >
                    Lv.{selectedProblem.level}
                  </span>
                  <span className="text-xs text-slate-400">{selectedProblem.category}</span>
                </div>
                <h2 className="text-base md:text-lg font-bold text-slate-100">
                  {selectedProblem.title}
                </h2>
              </div>

              <button
                onClick={() => onApplyStarterCode(selectedProblem)}
                className="flex items-center gap-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow transition cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>기본 코드 불러오기</span>
              </button>
            </div>

            {/* 문제 설명 */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">문제 설명</h3>
              <p className="text-slate-300 whitespace-pre-line">{selectedProblem.description}</p>
            </section>

            {/* 제한사항 */}
            <section className="space-y-2 pt-2 border-t border-slate-800/80">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">제한사항</h3>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {selectedProblem.constraints.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>

            {/* 입출력 예 테이블 (프로그래머스 스타일) */}
            <section className="space-y-2 pt-2 border-t border-slate-800/80">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">입출력 예</h3>
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400">
                      <th className="px-3 py-2 font-semibold">입력</th>
                      <th className="px-3 py-2 font-semibold border-l border-slate-800">출력</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProblem.examples.map((ex, idx) => (
                      <tr key={idx} className="border-b last:border-b-0 border-slate-800/70 bg-slate-900/40">
                        <td className="px-3 py-2 text-slate-200 break-all">{ex.input}</td>
                        <td className="px-3 py-2 text-emerald-300 border-l border-slate-800 break-all">{ex.output}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 입출력 예 설명 */}
            {selectedProblem.exampleNote && (
              <section className="space-y-2 pt-2 border-t border-slate-800/80 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">입출력 예 설명</h3>
                <p className="text-slate-400 whitespace-pre-line">{selectedProblem.exampleNote}</p>
              </section>
            )}
          </div>

          {/* 하단 이전/다음 문제 빠른 탐색 바 */}
          <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-t border-slate-800 shrink-0 gap-2">
            <button
              type="button"
              disabled={!prevProblem}
              onClick={() => prevProblem && onSelectProblem(prevProblem)}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 transition cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>이전 문제</span>
            </button>
            <span className="text-[11px] font-mono text-slate-500">
              {currentIdx + 1} / {SAMPLE_PROBLEMS.length}
            </span>
            <button
              type="button"
              disabled={!nextProblem}
              onClick={() => nextProblem && onSelectProblem(nextProblem)}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 transition cursor-pointer"
            >
              <span>다음 문제</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
