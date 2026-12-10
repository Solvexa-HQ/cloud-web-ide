import { useState, useRef, useEffect, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorSelection, Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import {
  Play,
  Terminal,
  ChevronDown,
  ChevronUp,
  Loader2,
  Code2,
  Keyboard,
  Save,
  FolderOpen,
  LogOut,
  LogIn,
  Trash2,
  PanelLeftOpen,
  PanelLeftClose,
  FileCode2,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eraser,
  ClipboardCheck,
  XCircle,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import ProblemPanel from './components/ProblemPanel';
import { evaluateProblemOutput } from './utils/judgeEvaluator';

// 환경 변수(.env)에서 AWS EC2 코드 실행 백엔드 서버 주소 로드
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// 보안 입력 검증 상수 및 파일명 정제 유틸리티 (경로 순회·제어문자·용량 폭탄 사전 방어)
const MAX_CODE_BYTES = 32 * 1024;  // 코드 최대 32KB 제한
const MAX_STDIN_BYTES = 16 * 1024; // 표준 입력(stdin) 최대 16KB 제한
const SOLVED_STORAGE_PREFIX = 'solvexa_solved_problems_';

const loadLocalSolvedIds = (userId) => {
  try {
    const raw = localStorage.getItem(`${SOLVED_STORAGE_PREFIX}${userId || 'guest'}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveLocalSolvedIds = (userId, ids) => {
  try {
    localStorage.setItem(`${SOLVED_STORAGE_PREFIX}${userId || 'guest'}`, JSON.stringify(ids));
  } catch {
    // 스토리지 쿼터 초과 등 무시
  }
};
const sanitizeFileTitle = (rawTitle) => {
  const cleaned = String(rawTitle ?? '')
    .replace(/\0/g, '')
    .replace(/\.\./g, '')
    .replace(/[/\\<>:"|?*]/g, '_')
    .trim()
    .slice(0, 100);
  return cleaned || 'main_script';
};

// 언어별 확장자 매핑 (에디터 파일 탭 표시용)
const FILE_EXTENSIONS = {
  python: '.py',
  java: '.java',
  cpp: '.cpp',
  kotlin: '.kt',
};

// 언어별 기본 템플릿 코드 (Python, Java, C++, Kotlin)
const DEFAULT_CODE = {
  python: `# Cloud Web IDE (Python 3.11)\nfor i in range(1, 4):\n    print(f"Hello Universal IDE #{i}")\n`,
  java: `// Cloud Web IDE (Java 17 - 클래스명은 Main으로 유지해주세요)\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello Cloud Web IDE from Java 17!");\n    }\n}\n`,
  cpp: `// Cloud Web IDE (C++ GCC)\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Cross-Platform Cloud IDE Running!" << endl;\n    return 0;\n}\n`,
  kotlin: `// Cloud Web IDE (Kotlin 1.9)\nfun main() {\n    val envs = listOf("Mobile", "Tablet", "Desktop PC")\n    envs.forEach { env -> println("Kotlin optimized for $env") }\n}\n`
};

// 모바일/태블릿 환경을 위한 빠른 특수문자 입력 및 커서 이동 버튼 설정
const QUICK_SYMBOLS = [
  { label: 'Tab', value: '    ', type: 'insert' },
  { label: '{', value: '{}', offset: -1, type: 'insert' },
  { label: '}', value: '}', type: 'insert' },
  { label: '(', value: '()', offset: -1, type: 'insert' },
  { label: ')', value: ')', type: 'insert' },
  { label: '[', value: '[]', offset: -1, type: 'insert' },
  { label: ';', value: ';', type: 'insert' },
  { label: '=', value: ' = ', type: 'insert' },
  { label: '"', value: '""', offset: -1, type: 'insert' },
  { label: "'", value: "''", offset: -1, type: 'insert' },
  { label: ':', value: ':', type: 'insert' },
  { label: '←', value: -1, type: 'move' },
  { label: '→', value: 1, type: 'move' },
];

export default function App() {
  // 에디터, 표준 입력(stdin), 실행 결과 및 기초 채점 리포트 상태 관리
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(DEFAULT_CODE.python);
  const [stdinInput, setStdinInput] = useState('');
  const [consoleTab, setConsoleTab] = useState('output'); // 'output' | 'stdin'
  const [output, setOutput] = useState('실행 결과가 여기에 표시됩니다.\n실행 버튼(또는 Ctrl+Enter)을 눌러 코드를 테스트하세요.');
  const [judgeReport, setJudgeReport] = useState(null); // 예제 채점 결과 리포트
  const [execMeta, setExecMeta] = useState(null); // { status: 'success'|'error'|'timeout', exitCode, timeMs }
  const [isRunning, setIsRunning] = useState(false);

  // 반응형 레이아웃, 프로그래머스 스타일 3분할 패널 크기 및 모바일 가상 키보드 상태 관리
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 768);
  const [isProblemOpen, setIsProblemOpen] = useState(() => window.innerWidth >= 768);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [solvedProblemIds, setSolvedProblemIds] = useState(() => loadLocalSolvedIds(null));
  const [problemWidthPct, setProblemWidthPct] = useState(40); // 데스크톱 좌측 문제 패널 너비(%)
  const [consoleHeightPx, setConsoleHeightPx] = useState(210); // 데스크톱 하단 실행 결과 칸 높이(px)
  const [isConsoleOpen, setIsConsoleOpen] = useState(true);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [showSymbolBar, setShowSymbolBar] = useState(true);
  const [viewportHeight, setViewportHeight] = useState(window.innerHeight);

  // 사용자 인증 및 정규화된 클라우드 코드 파일 목록 상태 관리
  const [user, setUser] = useState(null);
  const [snippets, setSnippets] = useState([]);
  const [title, setTitle] = useState('main_script');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 에디터 및 패널 리사이즈 컨테이너 참조
  const editorViewRef = useRef(null);
  const workspaceRef = useRef(null);
  const rightPaneRef = useRef(null);
  const dragModeRef = useRef(null); // 'col' | 'row' | null

  // 로그인한 사용자의 프로필(profiles) 레코드 동기화
  const ensureUserProfile = useCallback(async (sessionUser) => {
    if (!sessionUser) return;
    const username =
      sessionUser.user_metadata?.user_name ||
      sessionUser.user_metadata?.name ||
      'developer';
    const avatarUrl = sessionUser.user_metadata?.avatar_url || null;

    await supabase.from('profiles').upsert(
      {
        id: sessionUser.id,
        username,
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  }, []);

  // 정규화된 code_files 테이블에서 메타데이터 목록만 조회 (코드 본문 대량 노출 방지)
  const fetchSnippets = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('code_files')
      .select('id, title, language_id, updated_at')
      .eq('owner_id', userId)
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setSnippets(
        data.map((item) => ({
          id: item.id,
          title: item.title,
          language: item.language_id,
          updated_at: item.updated_at,
        }))
      );
    }
  }, []);

  // 해결한 문제 목록 로드 (로컬 스토리지 + Supabase solved_problems 테이블 병합 동기화)
  const fetchSolvedProblems = useCallback(async (userId) => {
    const localIds = loadLocalSolvedIds(userId);
    setSolvedProblemIds(localIds);
    if (!userId) return;

    const { data, error } = await supabase
      .from('solved_problems')
      .select('problem_id')
      .eq('owner_id', userId);

    if (!error && Array.isArray(data)) {
      const merged = Array.from(new Set([...localIds, ...data.map((row) => Number(row.problem_id))]));
      setSolvedProblemIds(merged);
      saveLocalSolvedIds(userId, merged);
    }
  }, []);

  // 문제 통과 시 해결 완료(✅) 상태 기록 (로컬 즉시 반영 + Supabase solved_problems 백그라운드 동기화)
  const markProblemSolved = useCallback(async (problemId, langId) => {
    const uid = user?.id || null;
    setSolvedProblemIds((prev) => {
      const next = prev.includes(problemId) ? prev : [...prev, problemId];
      saveLocalSolvedIds(uid, next);
      return next;
    });

    if (uid) {
      await ensureUserProfile(user);
      await supabase.from('solved_problems').upsert(
        {
          owner_id: uid,
          problem_id: problemId,
          language_id: langId,
          solved_at: new Date().toISOString(),
        },
        { onConflict: 'owner_id,problem_id' }
      );
    }
  }, [user, ensureUserProfile]);

  // 초기 세션 확인 및 인증 상태 변경 구독
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        ensureUserProfile(currentUser);
        fetchSnippets(currentUser.id);
        fetchSolvedProblems(currentUser.id);
      } else {
        setSolvedProblemIds(loadLocalSolvedIds(null));
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        ensureUserProfile(currentUser);
        fetchSnippets(currentUser.id);
        fetchSolvedProblems(currentUser.id);
      } else {
        setSnippets([]);
        setSolvedProblemIds(loadLocalSolvedIds(null));
      }
    });

    return () => subscription.unsubscribe();
  }, [ensureUserProfile, fetchSnippets, fetchSolvedProblems]);

  // 데스크톱/모바일(폴더블 펼침/접힘 포함) 화면 너비 변화 감지
  useEffect(() => {
    const handleWindowResize = () => {
      setIsDesktop(window.innerWidth >= 768);
      if (!window.visualViewport) {
        setViewportHeight(window.innerHeight);
      }
    };
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, []);

  // 프로그래머스 스타일 좌우(문제 칸 ↔ 코드 칸) / 상하(코드 칸 ↔ 실행 결과 칸) 드래그 리사이즈 처리
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragModeRef.current) return;

      if (dragModeRef.current === 'col' && workspaceRef.current) {
        const rect = workspaceRef.current.getBoundingClientRect();
        const nextPct = ((e.clientX - rect.left) / rect.width) * 100;
        setProblemWidthPct(Math.max(24, Math.min(62, nextPct)));
      } else if (dragModeRef.current === 'row' && rightPaneRef.current) {
        const rect = rightPaneRef.current.getBoundingClientRect();
        const nextConsoleHeight = rect.bottom - e.clientY;
        const maxConsoleHeight = Math.max(140, rect.height - 160);
        setConsoleHeightPx(Math.max(96, Math.min(maxConsoleHeight, nextConsoleHeight)));
      }
    };

    const handleMouseUp = () => {
      if (!dragModeRef.current) return;
      dragModeRef.current = null;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const startResize = (mode, e) => {
    e.preventDefault();
    dragModeRef.current = mode;
    document.body.style.cursor = mode === 'col' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
    if (mode === 'row' && !isConsoleOpen) {
      setIsConsoleOpen(true);
    }
  };

  // GitHub OAuth 로그인 처리
  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'github' });
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // 정규화된 구조(code_files 메타데이터 + code_contents 코드 본문)로 클라우드 저장 (동일 파일명 덮어쓰기 지원)
  const handleSaveToCloud = async () => {
    if (!user) {
      alert('로그인이 필요합니다!');
      handleLogin();
      return;
    }

    const cleanTitle = sanitizeFileTitle(title);
    const sanitizedCode = code.replace(/\0/g, '');
    if (new TextEncoder().encode(sanitizedCode).length > MAX_CODE_BYTES) {
      alert(`보안 정책상 코드는 최대 ${MAX_CODE_BYTES / 1024}KB까지만 저장할 수 있습니다.`);
      return;
    }

    const nowIso = new Date().toISOString();

    await ensureUserProfile(user);

    // 1단계: code_files 테이블에 파일 메타데이터 Upsert (PostgREST 파라미터 바인딩으로 SQL Injection 원천 차단)
    const { data: fileRow, error: fileError } = await supabase
      .from('code_files')
      .upsert(
        {
          owner_id: user.id,
          title: cleanTitle,
          language_id: language,
          updated_at: nowIso,
        },
        { onConflict: 'owner_id,title,language_id' }
      )
      .select('id')
      .single();

    if (fileError || !fileRow) {
      alert(`저장 실패: ${fileError?.message || '파일 메타데이터 생성 오류'}`);
      return;
    }

    // 2단계: 격리된 code_contents 테이블에 실제 소스 코드 본문 Upsert
    const { error: contentError } = await supabase
      .from('code_contents')
      .upsert(
        {
          file_id: fileRow.id,
          code: sanitizedCode,
          updated_at: nowIso,
        },
        { onConflict: 'file_id' }
      );

    if (contentError) {
      alert(`코드 본문 저장 실패: ${contentError.message}`);
    } else {
      alert('클라우드에 코드가 안전하게 저장되었습니다!');
      fetchSnippets(user.id);
    }
  };

  // 목록에서 특정 파일 선택 시 격리된 code_contents 테이블에서 단건 코드 원문 로드
  const handleSelectSnippet = async (item) => {
    setTitle(item.title);
    setLanguage(item.language);

    const { data, error } = await supabase
      .from('code_contents')
      .select('code')
      .eq('file_id', item.id)
      .single();

    if (!error && data) {
      setCode(data.code);
    }
    setIsModalOpen(false);
  };

  // 저장된 코드 파일 삭제 (ON DELETE CASCADE로 code_contents도 함께 삭제됨)
  const handleDeleteSnippet = async (e, fileId) => {
    e.stopPropagation();
    if (!user) return;

    await supabase
      .from('code_files')
      .delete()
      .eq('id', fileId)
      .eq('owner_id', user.id);

    fetchSnippets(user.id);
  };

  // 문제 패널에서 선택한 문제의 기본 코드를 현재 언어 기준으로 에디터에 적용
  const handleApplyStarterCode = (problem) => {
    const starter = problem.starterCode?.[language] || DEFAULT_CODE[language];
    setTitle(problem.fileName || `problem_${problem.id}`);
    setCode(starter);
    if (!isDesktop) {
      setIsProblemOpen(false);
    }
  };

  // AWS EC2 컨테이너 샌드박스 서버로 코드 실행 또는 문제 예제 채점 요청 전송
  const runCodeRequest = useCallback(async ({ judgeMode = false } = {}) => {
    // 비로그인 상태에서는 코드 실행 차단
    if (!user) {
      setIsConsoleOpen(true);
      setConsoleTab('output');
      setJudgeReport(null);
      setExecMeta({ status: 'error', exitCode: 401, timeMs: null });
      setOutput('코드를 실행하려면 먼저 로그인해주세요.');
      return;
    }
    if (isRunning) return;
    if (judgeMode && !selectedProblem) {
      setIsProblemOpen(true);
      return;
    }

    // 입력 코드 및 표준 입력(stdin) 사전 보안 검증 (Null 바이트 및 용량 제한)
    if (code.includes('\0') || stdinInput.includes('\0')) {
      setIsConsoleOpen(true);
      setConsoleTab('output');
      setJudgeReport(null);
      setExecMeta({ status: 'error', exitCode: 400, timeMs: null });
      setOutput('보안 오류: 허용되지 않는 제어 문자(Null Byte)가 포함되어 있습니다.');
      return;
    }
    if (new TextEncoder().encode(code).length > MAX_CODE_BYTES) {
      setIsConsoleOpen(true);
      setConsoleTab('output');
      setJudgeReport(null);
      setExecMeta({ status: 'error', exitCode: 413, timeMs: null });
      setOutput(`보안 제한: 코드 크기가 최대 허용 한도(${MAX_CODE_BYTES / 1024}KB)를 초과했습니다.`);
      return;
    }
    if (!judgeMode && new TextEncoder().encode(stdinInput).length > MAX_STDIN_BYTES) {
      setIsConsoleOpen(true);
      setConsoleTab('output');
      setJudgeReport(null);
      setExecMeta({ status: 'error', exitCode: 413, timeMs: null });
      setOutput(`보안 제한: 표준 입력(stdin) 크기가 최대 허용 한도(${MAX_STDIN_BYTES / 1024}KB)를 초과했습니다.`);
      return;
    }

    setIsRunning(true);
    setIsConsoleOpen(true);
    setConsoleTab('output');
    setJudgeReport(null);
    setExecMeta(null);
    setOutput(judgeMode ? `#${selectedProblem.id} 예제 테스트를 실행 대기열에 등록 중...` : '실행 대기열(Redis Queue)에 작업 등록 중...');

    // 현재 로그인 세션의 JWT 액세스 토큰 추출 (백엔드 EC2 서버의 비인가 실행 차단 검증용)
    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;
    if (!accessToken) {
      setExecMeta({ status: 'error', exitCode: 401, timeMs: null });
      setOutput('인증 세션이 만료되었습니다. 다시 로그인 후 실행해주세요.');
      setIsRunning(false);
      return;
    }

    // EC2 서버가 꺼져 있을 때 무한 대기를 방지하기 위한 요청 타임아웃 설정
    const controller = new AbortController();
    const submitTimeoutId = setTimeout(() => controller.abort(), 10000);
    const clientStart = performance.now();

    try {
      // 1단계: 비동기 작업 제출 (POST /api/jobs -> 202 Accepted + job_id, queue_position)
      const submitRes = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ language, code, stdin: judgeMode ? '' : stdinInput }),
        signal: controller.signal,
      });
      clearTimeout(submitTimeoutId);

      let submitData = {};
      try {
        submitData = await submitRes.json();
      } catch {
        submitData = {};
      }

      if (!submitRes.ok) {
        const fallbackMs = Math.round(performance.now() - clientStart);
        setExecMeta({ status: 'error', exitCode: submitRes.status, timeMs: fallbackMs });
        if (submitRes.status === 401) {
          setOutput('인증 실패: 로그인 세션이 만료되었거나 유효하지 않습니다. 다시 로그인해주세요.');
        } else if (submitRes.status === 413) {
          setOutput(`보안 제한: ${submitData.detail || '입력 크기가 허용 한도를 초과했습니다.'}`);
        } else if (submitRes.status === 429) {
          setOutput(`요청 제한: ${submitData.detail || '잠시 후 다시 시도해주세요.'}`);
        } else if (submitRes.status === 503) {
          setOutput(`대기열 혼잡: ${submitData.detail || '현재 실행 대기열이 가득 찼습니다. 잠시 후 다시 시도해주세요.'}`);
        } else if (submitRes.status >= 502 && submitRes.status <= 504) {
          setOutput('서버가 비활성화되었거나 인터넷 연결이 불안정합니다. (EC2 서버가 꺼져 있을 수 있습니다)');
        } else {
          setOutput(`Error: ${submitData.detail || '서버 오류 발생'}`);
        }
        return;
      }

      const jobId = submitData.job_id;
      const initialPos = submitData.queue_position || 1;
      setOutput(
        initialPos > 1
          ? `실행 대기열(Redis Queue) 대기 중... (현재 대기 순번: #${initialPos})`
          : '격리 샌드박스 워커에서 코드 실행 중...'
      );

      // 2단계: 작업 완료될 때까지 상태 폴링 (GET /api/jobs/{job_id}, 최대 25초)
      const maxPollMs = 25000;
      let finalData = null;

      while (performance.now() - clientStart < maxPollMs) {
        await new Promise((resolve) => setTimeout(resolve, 350));

        const pollController = new AbortController();
        const pollTimeoutId = setTimeout(() => pollController.abort(), 6000);
        let pollRes;
        try {
          pollRes = await fetch(`${API_BASE_URL}/api/jobs/${jobId}`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            signal: pollController.signal,
          });
        } finally {
          clearTimeout(pollTimeoutId);
        }

        let pollData = {};
        try {
          pollData = await pollRes.json();
        } catch {
          pollData = {};
        }

        if (!pollRes.ok) {
          const fallbackMs = Math.round(performance.now() - clientStart);
          setExecMeta({ status: 'error', exitCode: pollRes.status, timeMs: fallbackMs });
          setOutput(`Error: ${pollData.detail || '작업 상태 조회 중 오류가 발생했습니다.'}`);
          return;
        }

        if (pollData.status === 'queued') {
          const pos = pollData.queue_position || 1;
          setOutput(`실행 대기열(Redis Queue) 대기 중... (현재 대기 순번: #${pos})`);
          continue;
        }

        if (pollData.status === 'running') {
          setOutput(
            judgeMode
              ? `#${selectedProblem.id} 격리 샌드박스 워커에서 예제 실행 중...`
              : '격리 샌드박스 워커에서 코드 실행 중...'
          );
          continue;
        }

        finalData = pollData;
        break;
      }

      const fallbackMs = Math.round(performance.now() - clientStart);
      if (!finalData) {
        setExecMeta({ status: 'timeout', exitCode: 124, timeMs: fallbackMs });
        setOutput('요청 시간이 초과되었습니다. 대기열이 혼잡하거나 코드 실행 시간이 길어 중단되었습니다.');
        return;
      }

      const exitCode = typeof finalData.exit_code === 'number' ? finalData.exit_code : 0;
      const timeMs = typeof finalData.execution_time_ms === 'number' ? finalData.execution_time_ms : fallbackMs;
      const rawOut = finalData.output || '';

      if (judgeMode && selectedProblem) {
        const report = evaluateProblemOutput(selectedProblem, rawOut, exitCode);
        setJudgeReport(report);
        setOutput(rawOut || '(출력값 없음)');
        if (exitCode === 124) {
          setExecMeta({ status: 'timeout', exitCode: 124, timeMs });
        } else if (report.allPassed) {
          setExecMeta({ status: 'success', exitCode: 0, timeMs });
          markProblemSolved(selectedProblem.id, language);
        } else {
          setExecMeta({ status: 'error', exitCode, timeMs });
        }
      } else {
        const status = exitCode === 0 ? 'success' : exitCode === 124 ? 'timeout' : 'error';
        setExecMeta({ status, exitCode, timeMs });
        setOutput(rawOut || '(출력값 없음)');
      }
    } catch (error) {
      clearTimeout(submitTimeoutId);
      const fallbackMs = Math.round(performance.now() - clientStart);
      if (error.name === 'AbortError') {
        setExecMeta({ status: 'timeout', exitCode: 124, timeMs: fallbackMs });
        setOutput('요청 시간이 초과되었습니다. 서버가 비활성화되었거나 인터넷 연결이 불안정합니다.');
      } else {
        setExecMeta({ status: 'error', exitCode: null, timeMs: fallbackMs });
        setOutput('서버가 비활성화되었거나 인터넷 연결이 불안정합니다.\n(EC2 서버가 꺼져 있는지 확인하세요)');
      }
    } finally {
      setIsRunning(false);
    }
  }, [user, isRunning, language, code, stdinInput, selectedProblem, markProblemSolved]);

  const handleExecute = useCallback(() => runCodeRequest({ judgeMode: false }), [runCodeRequest]);
  const handleJudgeProblem = useCallback(() => runCodeRequest({ judgeMode: true }), [runCodeRequest]);

  // 모바일 가상 키보드 올라올 때 화면 높이 및 콘솔창 자동 조절
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleResize = () => {
      setViewportHeight(vv.height);
      const keyboardActive = vv.height < window.screen.height * 0.75;
      setIsKeyboardOpen(keyboardActive);
      if (keyboardActive && window.innerWidth < 768) setIsConsoleOpen(false);
    };
    vv.addEventListener('resize', handleResize);
    return () => vv.removeEventListener('resize', handleResize);
  }, []);

  // 프로그래밍 언어 변경 시 현재 열린 문제의 기본 코드 또는 일반 기본 템플릿 코드로 변경
  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    setCode(selectedProblem?.starterCode?.[newLang] || DEFAULT_CODE[newLang]);
  };

  // CodeMirror 언어 문법 하이라이팅 및 단축키(Ctrl/Cmd + Enter) 확장 설정
  const getExtensions = () => {
    const langExt = language === 'python' ? python() : language === 'cpp' ? cpp() : java();
    const runShortcut = Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { handleExecute(); return true; } }]));
    return [langExt, runShortcut];
  };

  // 모바일 빠른 기호 바 버튼 클릭 시 기호 삽입 또는 커서 이동
  const handleQuickButton = (e, item) => {
    e.preventDefault();
    const view = editorViewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    if (item.type === 'insert') {
      const insertText = item.value;
      const newCursorPos = from + insertText.length + (item.offset || 0);
      view.dispatch({ changes: { from, to, insert: insertText }, selection: EditorSelection.cursor(newCursorPos) });
    } else if (item.type === 'move') {
      const nextPos = Math.max(0, Math.min(view.state.doc.length, from + item.value));
      view.dispatch({ selection: EditorSelection.cursor(nextPos) });
    }
    view.focus();
  };

  const displayFileName = `${(title || 'main_script').trim()}${FILE_EXTENSIONS[language] || ''}`;

  return (
    <div style={{ height: `${viewportHeight}px` }} className="flex flex-col w-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* 상단 헤더: 좌측 상단 문제 확장 토글 버튼 + 로고 + 언어 선택 + 파일명 + 클라우드 저장/목록 + 로그인 + 실행 */}
      <header className="flex items-center justify-between px-2.5 md:px-4 py-2 bg-slate-900 border-b border-slate-800 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* 왼쪽 상단 확장 토글 버튼: 문제 검색 및 문제 설명 패널 열기/닫기 */}
          <button
            onClick={() => setIsProblemOpen((prev) => !prev)}
            title={isProblemOpen ? '문제 패널 접기' : '문제 검색 및 열기'}
            aria-expanded={isProblemOpen}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs font-semibold transition cursor-pointer shrink-0 ${
              isProblemOpen
                ? 'bg-indigo-600/20 border-indigo-500/60 text-indigo-300 hover:bg-indigo-600/30'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {isProblemOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            <span>문제</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 pl-1 shrink-0">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-sm md:text-base tracking-tight">Cloud IDE</span>
          </div>

          <select
            value={language}
            onChange={handleLanguageChange}
            className="bg-slate-800 text-xs md:text-sm text-slate-200 px-2 py-1.5 rounded border border-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="python">Python 3.11</option>
            <option value="java">Java 17</option>
            <option value="cpp">C++ (GCC)</option>
            <option value="kotlin">Kotlin 1.9</option>
          </select>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="hidden lg:block bg-slate-800 text-xs text-slate-200 px-2.5 py-1.5 rounded border border-slate-700 w-36 focus:outline-none focus:border-indigo-500"
            placeholder="파일명 입력"
          />
        </div>

        <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
          {user ? (
            <>
              <button onClick={handleSaveToCloud} className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2.5 py-1.5 rounded cursor-pointer">
                <Save className="w-3.5 h-3.5" /> <span className="hidden md:inline">저장</span>
              </button>
              <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded border border-slate-700 cursor-pointer">
                <FolderOpen className="w-3.5 h-3.5" /> <span className="hidden md:inline">목록</span>
              </button>
              <button onClick={handleLogout} title="로그아웃" className="p-1.5 bg-slate-800 hover:bg-slate-700 text-red-400 rounded border border-slate-700 cursor-pointer">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button onClick={handleLogin} className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3 py-1.5 rounded font-semibold cursor-pointer">
              <LogIn className="w-3.5 h-3.5" /> <span>로그인</span>
            </button>
          )}

          {/* 모바일 빠른 기호 바 표시 토글 버튼 */}
          <button
            onClick={() => setShowSymbolBar(!showSymbolBar)}
            title="빠른 기호 입력 바 토글"
            className={`p-1.5 rounded border text-xs flex items-center gap-1 cursor-pointer ${showSymbolBar ? 'bg-slate-800 border-indigo-500/50 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
          >
            <Keyboard className="w-4 h-4" />
          </button>

          {/* 예제 채점 버튼 (문제가 열려 있을 때 활성화, 로그인 필요) */}
          {selectedProblem && (
            <button
              onClick={handleJudgeProblem}
              disabled={!user || isRunning}
              title={!user ? '로그인이 필요합니다' : `#${selectedProblem.id} 입출력 예제 자동 채점`}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs md:text-sm font-semibold px-2.5 md:px-3 py-1.5 rounded shadow transition cursor-pointer"
            >
              {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
              <span className="hidden sm:inline">예제 채점</span>
              <span className="sm:hidden">채점</span>
            </button>
          )}

          {/* 코드 실행 버튼 (로그인 전 또는 실행 중일 때 비활성화) */}
          <button
            onClick={handleExecute}
            disabled={!user || isRunning}
            title={!user ? '로그인이 필요합니다' : '코드 실행 (Ctrl+Enter)'}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs md:text-sm font-semibold px-3 md:px-3.5 py-1.5 rounded shadow transition cursor-pointer"
          >
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
            <span>실행</span>
          </button>
        </div>
      </header>

      {/* 프로그래머스 스타일 3분할 메인 작업 영역: [좌측: 문제 칸] + [우측 상단: 코드 입력 칸 / 우측 하단: 실행 결과 칸] */}
      <div ref={workspaceRef} className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* 데스크톱 좌측 문제 패널 + 좌우 드래그 리사이즈 핸들 */}
        {isDesktop && isProblemOpen && (
          <>
            <div style={{ width: `${problemWidthPct}%` }} className="h-full shrink-0 border-r border-slate-800 overflow-hidden">
              <ProblemPanel
                selectedProblem={selectedProblem}
                solvedProblemIds={solvedProblemIds}
                onSelectProblem={setSelectedProblem}
                onApplyStarterCode={handleApplyStarterCode}
                onClose={() => setIsProblemOpen(false)}
              />
            </div>

            {/* 좌우 분할 리사이즈 핸들 (프로그래머스 중앙 세로 핸들) */}
            <div
              onMouseDown={(e) => startResize('col', e)}
              title="드래그하여 문제 칸 너비 조절"
              className="w-2 bg-slate-900 hover:bg-indigo-500/40 active:bg-indigo-500/60 border-r border-slate-800 cursor-col-resize flex items-center justify-center shrink-0 transition-colors"
            >
              <div className="flex gap-[2px]">
                <span className="w-[1px] h-5 bg-slate-600 rounded-full" />
                <span className="w-[1px] h-5 bg-slate-600 rounded-full" />
              </div>
            </div>
          </>
        )}

        {/* 모바일 전용 오버레이 슬라이드 드로어 (왼쪽 상단 토글 버튼 클릭 시 표시) */}
        {!isDesktop && isProblemOpen && (
          <div className="absolute inset-0 z-40 flex">
            <div className="w-[88%] max-w-md h-full shadow-2xl border-r border-slate-700 overflow-hidden bg-slate-900">
              <ProblemPanel
                selectedProblem={selectedProblem}
                solvedProblemIds={solvedProblemIds}
                onSelectProblem={setSelectedProblem}
                onApplyStarterCode={handleApplyStarterCode}
                onClose={() => setIsProblemOpen(false)}
              />
            </div>
            <button
              type="button"
              aria-label="문제 패널 닫기 배경"
              onClick={() => setIsProblemOpen(false)}
              className="flex-1 bg-black/60 backdrop-blur-[1px]"
            />
          </div>
        )}

        {/* 우측(모바일에서는 전체) 작업 영역: 상단 코드 입력 칸 + 하단 실행 결과 칸 */}
        <div ref={rightPaneRef} className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* 상단: 코드 입력 칸 (파일 탭 바 + CodeMirror 에디터 + 빠른 기호 바) */}
          <div className="flex-1 flex flex-col min-h-0 min-w-0">
            {/* 프로그래머스 스타일 에디터 파일명 서브 헤더 */}
            <div className="flex items-center justify-between px-3 h-10 bg-slate-900/80 border-b border-slate-800 shrink-0 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileCode2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="text-xs font-mono font-semibold text-slate-200 truncate">
                  {displayFileName}
                </span>
                {selectedProblem && (
                  <span className="hidden sm:inline-flex items-center text-[11px] text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 px-2 py-0.5 rounded truncate">
                    #{selectedProblem.id} {selectedProblem.title}
                  </span>
                )}
              </div>

              {/* 모바일용 파일명 수정 입력 및 코드 초기화 */}
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="lg:hidden bg-slate-800/80 text-[11px] text-slate-200 px-2 py-1 rounded border border-slate-700 w-24 focus:outline-none focus:border-indigo-500"
                  placeholder="파일명"
                />
                <button
                  onClick={() => setCode(selectedProblem?.starterCode?.[language] || DEFAULT_CODE[language])}
                  title="기본 코드로 초기화"
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-100 bg-slate-800/70 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700/80 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">초기화</span>
                </button>
              </div>
            </div>

            {/* CodeMirror 기반 코드 에디터 */}
            <main className="flex-1 min-h-0 relative overflow-hidden">
              <CodeMirror
                value={code}
                height="100%"
                theme={oneDark}
                extensions={getExtensions()}
                onChange={(val) => setCode(val)}
                onCreateEditor={(view) => { editorViewRef.current = view; }}
                basicSetup={{ lineNumbers: true, foldGutter: isDesktop, highlightActiveLine: true, autocompletion: true }}
                className="h-full text-sm md:text-base"
              />
            </main>

            {/* 하단 빠른 기호 입력 바 */}
            {showSymbolBar && (
              <div className="flex items-center gap-1.5 px-2 py-1.5 bg-slate-900 border-t border-slate-800 overflow-x-auto no-scrollbar shrink-0">
                {QUICK_SYMBOLS.map((item, idx) => (
                  <button
                    key={idx}
                    onTouchStart={(e) => handleQuickButton(e, item)}
                    onMouseDown={(e) => handleQuickButton(e, item)}
                    className="px-3 py-1.5 bg-slate-800 active:bg-indigo-600 text-slate-200 rounded text-sm font-mono font-semibold shrink-0 border border-slate-700 select-none cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 데스크톱 상하 분할 드래그 리사이즈 핸들 (프로그래머스 중앙 가로 핸들) */}
          {isDesktop && (
            <div
              onMouseDown={(e) => startResize('row', e)}
              title="드래그하여 실행 결과 칸 높이 조절"
              className="h-2.5 bg-slate-900 hover:bg-indigo-500/40 active:bg-indigo-500/60 border-t border-slate-800 cursor-row-resize flex items-center justify-center shrink-0 transition-colors"
            >
              <div className="flex flex-col gap-[2px]">
                <span className="w-7 h-[1px] bg-slate-600 rounded-full" />
                <span className="w-7 h-[1px] bg-slate-600 rounded-full" />
              </div>
            </div>
          )}

          {/* 하단: 실행 결과 & 표준 입력(stdin) 칸 (프로그래머스 스타일로 코드 입력 칸 바로 아래에 배치) */}
          <section
            style={isDesktop && isConsoleOpen ? { height: `${consoleHeightPx}px` } : undefined}
            className={`flex flex-col bg-slate-950 border-t border-slate-800 shrink-0 ${
              !isDesktop
                ? isConsoleOpen
                  ? isKeyboardOpen
                    ? 'h-28'
                    : 'h-48'
                  : 'h-9'
                : isConsoleOpen
                  ? ''
                  : 'h-9'
            }`}
          >
            <div className="flex items-center justify-between px-2.5 h-9 bg-slate-900 select-none shrink-0 border-b border-slate-800/70 gap-2">
              {/* 좌측 탭: 실행 결과 / 표준 입력(stdin) */}
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setConsoleTab('output');
                    setIsConsoleOpen(true);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                    consoleTab === 'output'
                      ? 'bg-slate-800 text-slate-100 border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>실행 결과</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setConsoleTab('stdin');
                    setIsConsoleOpen(true);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                    consoleTab === 'stdin'
                      ? 'bg-slate-800 text-indigo-300 border border-indigo-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span>입력값 (stdin)</span>
                  {stdinInput.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" title="입력값 있음" />
                  )}
                </button>
              </div>

              {/* 우측: 실행 상태 배지 + 실행 시간(ms) + 지우기 + 접기/펼치기 */}
              <div className="flex items-center gap-2 shrink-0">
                {execMeta && (
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        execMeta.status === 'success'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : execMeta.status === 'timeout'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {execMeta.status === 'success' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <AlertCircle className="w-3 h-3" />
                      )}
                      <span>
                        {execMeta.status === 'success'
                          ? '성공'
                          : execMeta.status === 'timeout'
                            ? '시간 초과'
                            : execMeta.exitCode !== null
                              ? `오류 (${execMeta.exitCode})`
                              : '오류'}
                      </span>
                    </span>

                    {execMeta.timeMs !== null && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-slate-300 bg-slate-800/80 border border-slate-700 px-2 py-0.5 rounded">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{execMeta.timeMs}ms</span>
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (consoleTab === 'stdin') {
                      setStdinInput('');
                    } else {
                      setOutput('');
                      setJudgeReport(null);
                      setExecMeta(null);
                    }
                  }}
                  title={consoleTab === 'stdin' ? '입력값 비우기' : '출력 결과 지우기'}
                  className="p-1 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsConsoleOpen(!isConsoleOpen)}
                  title={isConsoleOpen ? '콘솔 접기' : '콘솔 펼치기'}
                  className="flex items-center gap-1 text-slate-400 hover:text-slate-100 p-1 rounded hover:bg-slate-800 transition cursor-pointer"
                >
                  {isConsoleOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isConsoleOpen &&
              (consoleTab === 'output' ? (
                judgeReport ? (
                  <div className="flex-1 p-3.5 overflow-y-auto space-y-2.5 bg-black/40 select-text text-xs font-mono">
                    {/* 채점 총평 배너 */}
                    <div
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                        judgeReport.allPassed
                          ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {judgeReport.allPassed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <span>
                          {judgeReport.allPassed
                            ? `🎉 #${judgeReport.problemId} 모든 예제 통과! (풀이 완료 기록됨)`
                            : judgeReport.errorExitCode !== 0
                              ? `실행/컴파일 오류 (Exit ${judgeReport.errorExitCode})`
                              : `#${judgeReport.problemId} 일부 예제 실패 (${judgeReport.passedCount} / ${judgeReport.totalCount} 통과)`}
                        </span>
                      </div>
                      <span className="shrink-0 font-bold">
                        {judgeReport.passedCount} / {judgeReport.totalCount} PASS
                      </span>
                    </div>

                    {/* 컴파일/런타임 에러 시 원문 출력 */}
                    {judgeReport.errorExitCode !== 0 ? (
                      <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 text-rose-300 whitespace-pre-wrap break-all">
                        {judgeReport.rawOutput || '(오류 메시지 없음)'}
                      </pre>
                    ) : (
                      /* 개별 테스트케이스 PASS/FAIL 대조 카드 */
                      <div className="space-y-1.5">
                        {judgeReport.cases.map((tc) => (
                          <div
                            key={tc.index}
                            className={`p-2.5 rounded-lg border ${
                              tc.passed
                                ? 'bg-slate-900/70 border-emerald-500/30'
                                : 'bg-slate-900/80 border-rose-500/30'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-semibold text-slate-200">테스트 {tc.index}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  tc.passed
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {tc.passed ? '통과 (PASS)' : '실패 (FAIL)'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                              <div className="text-slate-400 break-all">
                                기댓값: <span className="text-emerald-300">{tc.expected}</span>
                              </div>
                              <div className="text-slate-400 break-all">
                                출력값:{' '}
                                <span className={tc.passed ? 'text-slate-200' : 'text-rose-300'}>
                                  {tc.actual}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <pre className="flex-1 p-3.5 text-xs md:text-sm font-mono text-slate-300 overflow-y-auto whitespace-pre-wrap break-all bg-black/40 select-text">
                    {output}
                  </pre>
                )
              ) : (
                <textarea
                  value={stdinInput}
                  onChange={(e) => setStdinInput(e.target.value)}
                  placeholder={
                    '표준 입력(stdin) 테스트 값을 입력하세요. (예: 10 25)\nPython input(), Java Scanner, C++ cin, Kotlin readln()으로 전달됩니다.'
                  }
                  className="flex-1 w-full p-3.5 text-xs md:text-sm font-mono text-slate-200 placeholder-slate-500 bg-black/40 resize-none focus:outline-none select-text"
                />
              ))}
          </section>
        </div>
      </div>

      {/* 클라우드 저장 코드 목록 불러오기 모달 (메타데이터만 표시 후 클릭 시 원문 단건 로드) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <h3 className="font-bold text-sm text-slate-200">클라우드 저장된 코드 목록</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer">✕</button>
            </div>
            <div className="flex-1 p-3 overflow-y-auto space-y-2">
              {snippets.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">저장된 코드가 없습니다.</p>
              ) : (
                snippets.map((item) => (
                  <div key={item.id} onClick={() => handleSelectSnippet(item)} className="p-3 bg-slate-800/60 hover:bg-slate-800 rounded-lg border border-slate-700/50 cursor-pointer transition flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-xs text-indigo-300 truncate">{item.title}</span>
                        <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded shrink-0">{item.language}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.updated_at ? `수정: ${new Date(item.updated_at).toLocaleString('ko-KR')}` : '클릭하여 코드 불러오기'}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSnippet(e, item.id)}
                      title="파일 삭제"
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-900/60 rounded transition cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
