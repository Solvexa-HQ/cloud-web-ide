// 1단계 Web IDE 내 문제 패널 연동용 샘플 문제 데이터
// (추후 2단계 코딩 문제 사이트 구축 시 Supabase problems 테이블 API로 대체 가능)

export const SAMPLE_PROBLEMS = [
  {
    id: 1001,
    level: 1,
    category: '구현 / 해시',
    title: '두 수의 합 인덱스 찾기',
    fileName: 'two_sum',
    description:
      '정수 배열 nums와 목표 정수 target이 주어집니다.\n배열에서 서로 다른 두 원소를 선택해 더했을 때 target이 되는 두 원소의 인덱스를 오름차순으로 출력하는 프로그램을 작성하세요.\n\n각 입력에는 정확히 하나의 해가 존재한다고 가정하며, 같은 원소를 두 번 사용할 수 없습니다.',
    constraints: [
      '2 ≤ nums의 길이 ≤ 10,000',
      '-10^9 ≤ nums[i] ≤ 10^9',
      '-10^9 ≤ target ≤ 10^9',
      '정답은 항상 유일하게 존재합니다.',
    ],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
      { input: 'nums = [3, 3], target = 6', output: '[0, 1]' },
    ],
    exampleNote:
      '입출력 예 #1: nums[0] + nums[1] = 2 + 7 = 9 이므로 [0, 1]을 반환합니다.\n입출력 예 #2: nums[1] + nums[2] = 2 + 4 = 6 이므로 [1, 2]를 반환합니다.',
    starterCode: {
      python: `def solution(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []\n\n# 테스트 실행\nprint(solution([2, 7, 11, 15], 9))\nprint(solution([3, 2, 4], 6))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int[] solution(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int diff = target - nums[i];\n            if (map.containsKey(diff)) {\n                return new int[]{map.get(diff), i};\n            }\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n\n    public static void main(String[] args) {\n        System.out.println(Arrays.toString(solution(new int[]{2, 7, 11, 15}, 9)));\n        System.out.println(Arrays.toString(solution(new int[]{3, 2, 4}, 6)));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nvector<int> solution(const vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int diff = target - nums[i];\n        if (seen.count(diff)) return {seen[diff], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}\n\nint main() {\n    auto res = solution({2, 7, 11, 15}, 9);\n    cout << "[" << res[0] << ", " << res[1] << "]" << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(nums: IntArray, target: Int): List<Int> {\n    val seen = mutableMapOf<Int, Int>()\n    for ((i, num) in nums.withIndex()) {\n        val diff = target - num\n        if (diff in seen) return listOf(seen[diff]!!, i)\n        seen[num] = i\n    }\n    return emptyList()\n}\n\nfun main() {\n    println(solution(intArrayOf(2, 7, 11, 15), 9))\n    println(solution(intArrayOf(3, 2, 4), 6))\n}\n`,
    },
  },
  {
    id: 1002,
    level: 1,
    category: '스택 / 문자열',
    title: '올바른 괄호 판별',
    fileName: 'valid_parentheses',
    description:
      '괄호가 바르게 짝지어졌다는 것은 "(" 문자로 열렸으면 반드시 짝지어서 ")" 문자로 닫혀야 한다는 뜻입니다.\n\n예를 들어:\n• "()()" 또는 "(())()" 는 올바른 괄호입니다.\n• ")()(" 또는 "(()(" 는 올바르지 않은 괄호입니다.\n\n문자열 s가 주어졌을 때, s가 올바른 괄호이면 true를, 그렇지 않으면 false를 출력하세요.',
    constraints: [
      '문자열 s의 길이: 100,000 이하의 자연수',
      '문자열 s는 "(" 또는 ")" 로만 이루어져 있습니다.',
    ],
    examples: [
      { input: '"()()"', output: 'true' },
      { input: '"(())()"', output: 'true' },
      { input: '")()("', output: 'false' },
      { input: '"(()("', output: 'false' },
    ],
    exampleNote:
      '여는 괄호와 닫는 괄호의 개수가 같더라도 닫는 괄호가 먼저 나오는 경우 올바른 괄호가 아닙니다.',
    starterCode: {
      python: `def solution(s):\n    count = 0\n    for ch in s:\n        count += 1 if ch == '(' else -1\n        if count < 0:\n            return False\n    return count == 0\n\nfor tc in ["()()", "(())()", ")()(", "(()("]:\n    print(tc, "->", solution(tc))\n`,
      java: `public class Main {\n    public static boolean solution(String s) {\n        int count = 0;\n        for (char ch : s.toCharArray()) {\n            count += (ch == '(') ? 1 : -1;\n            if (count < 0) return false;\n        }\n        return count == 0;\n    }\n\n    public static void main(String[] args) {\n        String[] tests = {"()()", "(())()", ")()(", "(()("};\n        for (String tc : tests) {\n            System.out.println(tc + " -> " + solution(tc));\n        }\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\n\nbool solution(const string& s) {\n    int count = 0;\n    for (char ch : s) {\n        count += (ch == '(') ? 1 : -1;\n        if (count < 0) return false;\n    }\n    return count == 0;\n}\n\nint main() {\n    for (string tc : {"()()", "(())()", ")()(", "(()("}) {\n        cout << tc << " -> " << (solution(tc) ? "true" : "false") << endl;\n    }\n    return 0;\n}\n`,
      kotlin: `fun solution(s: String): Boolean {\n    var count = 0\n    for (ch in s) {\n        count += if (ch == '(') 1 else -1\n        if (count < 0) return false\n    }\n    return count == 0\n}\n\nfun main() {\n    listOf("()()", "(())()", ")()(", "(()(").forEach { tc ->\n        println("$tc -> \${solution(tc)}")\n    }\n}\n`,
    },
  },
  {
    id: 2001,
    level: 2,
    category: 'BFS / 최단 경로',
    title: '격자 미로 최단 거리',
    fileName: 'maze_shortest_path',
    description:
      'n × m 크기의 직사각형 격자 미로가 주어집니다.\n격자의 가장 왼쪽 위는 (0, 0), 가장 오른쪽 아래는 (n - 1, m - 1)입니다.\n\n각 칸은 1(이동 가능) 또는 0(벽)으로 이루어져 있으며, 상하좌우 인접한 칸으로만 1칸씩 이동할 수 있습니다.\n출발지 (0, 0)에서 도착지 (n - 1, m - 1)까지 이동할 때 지나야 하는 최소 칸 수를 출력하세요. 도착할 수 없는 경우 -1을 출력합니다.',
    constraints: [
      '1 ≤ n, m ≤ 100',
      '격자 값은 0(벽) 또는 1(길)만 주어집니다.',
      '출발지 (0, 0)과 도착지 (n - 1, m - 1)은 항상 1입니다.',
    ],
    examples: [
      {
        input: '[[1,0,1,1,1],[1,0,1,0,1],[1,0,1,1,1],[1,1,1,0,1],[0,0,0,0,1]]',
        output: '11',
      },
      {
        input: '[[1,0,1,1,1],[1,0,1,0,1],[1,0,1,1,1],[1,1,1,0,0],[0,0,0,0,1]]',
        output: '-1',
      },
    ],
    exampleNote:
      '입출력 예 #1: 출발지와 도착지를 포함하여 총 11칸을 거쳐 목표 지점에 도달할 수 있습니다.\n입출력 예 #2: 도착지 주변이 벽으로 막혀 있으므로 -1을 반환합니다.',
    starterCode: {
      python: `from collections import deque\n\ndef solution(maps):\n    n, m = len(maps), len(maps[0])\n    dist = [[-1] * m for _ in range(n)]\n    dist[0][0] = 1\n    q = deque([(0, 0)])\n    while q:\n        r, c = q.popleft()\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < n and 0 <= nc < m and maps[nr][nc] == 1 and dist[nr][nc] == -1:\n                dist[nr][nc] = dist[r][c] + 1\n                q.append((nr, nc))\n    return dist[n - 1][m - 1]\n\ngrid = [\n    [1,0,1,1,1],\n    [1,0,1,0,1],\n    [1,0,1,1,1],\n    [1,1,1,0,1],\n    [0,0,0,0,1]\n]\nprint("최단 거리:", solution(grid))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int[][] maps) {\n        int n = maps.length, m = maps[0].length;\n        int[][] dist = new int[n][m];\n        for (int[] row : dist) Arrays.fill(row, -1);\n        Queue<int[]> q = new ArrayDeque<>();\n        dist[0][0] = 1;\n        q.offer(new int[]{0, 0});\n        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};\n        while (!q.isEmpty()) {\n            int[] cur = q.poll();\n            for (int d = 0; d < 4; d++) {\n                int nr = cur[0] + dr[d], nc = cur[1] + dc[d];\n                if (nr >= 0 && nr < n && nc >= 0 && nc < m && maps[nr][nc] == 1 && dist[nr][nc] == -1) {\n                    dist[nr][nc] = dist[cur[0]][cur[1]] + 1;\n                    q.offer(new int[]{nr, nc});\n                }\n            }\n        }\n        return dist[n - 1][m - 1];\n    }\n\n    public static void main(String[] args) {\n        int[][] grid = {\n            {1,0,1,1,1},{1,0,1,0,1},{1,0,1,1,1},{1,1,1,0,1},{0,0,0,0,1}\n        };\n        System.out.println("최단 거리: " + solution(grid));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint solution(const vector<vector<int>>& maps) {\n    int n = maps.size(), m = maps[0].size();\n    vector<vector<int>> dist(n, vector<int>(m, -1));\n    queue<pair<int,int>> q;\n    dist[0][0] = 1;\n    q.push({0, 0});\n    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};\n    while (!q.empty()) {\n        auto [r, c] = q.front(); q.pop();\n        for (int d = 0; d < 4; d++) {\n            int nr = r + dr[d], nc = c + dc[d];\n            if (nr >= 0 && nr < n && nc >= 0 && nc < m && maps[nr][nc] == 1 && dist[nr][nc] == -1) {\n                dist[nr][nc] = dist[r][c] + 1;\n                q.push({nr, nc});\n            }\n        }\n    }\n    return dist[n - 1][m - 1];\n}\n\nint main() {\n    vector<vector<int>> grid = {\n        {1,0,1,1,1},{1,0,1,0,1},{1,0,1,1,1},{1,1,1,0,1},{0,0,0,0,1}\n    };\n    cout << "최단 거리: " << solution(grid) << endl;\n    return 0;\n}\n`,
      kotlin: `import java.util.ArrayDeque\n\nfun solution(maps: Array<IntArray>): Int {\n    val n = maps.size\n    val m = maps[0].size\n    val dist = Array(n) { IntArray(m) { -1 } }\n    val q = ArrayDeque<Pair<Int, Int>>()\n    dist[0][0] = 1\n    q.add(0 to 0)\n    val dirs = listOf(-1 to 0, 1 to 0, 0 to -1, 0 to 1)\n    while (q.isNotEmpty()) {\n        val (r, c) = q.removeFirst()\n        for ((dr, dc) in dirs) {\n            val nr = r + dr\n            val nc = c + dc\n            if (nr in 0 until n && nc in 0 until m && maps[nr][nc] == 1 && dist[nr][nc] == -1) {\n                dist[nr][nc] = dist[r][c] + 1\n                q.add(nr to nc)\n            }\n        }\n    }\n    return dist[n - 1][m - 1]\n}\n\nfun main() {\n    val grid = arrayOf(\n        intArrayOf(1,0,1,1,1),\n        intArrayOf(1,0,1,0,1),\n        intArrayOf(1,0,1,1,1),\n        intArrayOf(1,1,1,0,1),\n        intArrayOf(0,0,0,0,1)\n    )\n    println("최단 거리: \${solution(grid)}")\n}\n`,
    },
  },
  {
    id: 3001,
    level: 3,
    category: '동적 계획법 (DP)',
    title: '정수 삼각형 최대 경로 합',
    fileName: 'integer_triangle',
    description:
      '삼각형의 꼭대기에서 바닥까지 이어지는 경로 중, 거쳐간 숫자의 합이 가장 큰 경우를 찾으려 합니다.\n아래 칸으로 이동할 때는 대각선 방향으로 한 칸 오른쪽 또는 왼쪽으로만 이동 가능합니다.\n\n삼각형의 정보가 담긴 2차원 배열 triangle이 주어질 때, 거쳐간 숫자의 최댓값을 출력하세요.',
    constraints: [
      '삼각형의 높이는 1 이상 500 이하입니다.',
      '삼각형을 이루고 있는 숫자는 0 이상 9,999 이하의 정수입니다.',
    ],
    examples: [
      { input: '[[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]]', output: '30' },
    ],
    exampleNote: '경로 7 → 3 → 8 → 7 → 5 를 선택하면 합이 30으로 최댓값이 됩니다.',
    starterCode: {
      python: `def solution(triangle):\n    dp = [row[:] for row in triangle]\n    for i in range(len(dp) - 2, -1, -1):\n        for j in range(len(dp[i])):\n            dp[i][j] += max(dp[i + 1][j], dp[i + 1][j + 1])\n    return dp[0][0]\n\ntri = [[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]]\nprint("최대 경로 합:", solution(tri))\n`,
      java: `public class Main {\n    public static int solution(int[][] triangle) {\n        for (int i = triangle.length - 2; i >= 0; i--) {\n            for (int j = 0; j < triangle[i].length; j++) {\n                triangle[i][j] += Math.max(triangle[i + 1][j], triangle[i + 1][j + 1]);\n            }\n        }\n        return triangle[0][0];\n    }\n\n    public static void main(String[] args) {\n        int[][] tri = {{7}, {3, 8}, {8, 1, 0}, {2, 7, 4, 4}, {4, 5, 2, 6, 5}};\n        System.out.println("최대 경로 합: " + solution(tri));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint solution(vector<vector<int>> tri) {\n    for (int i = (int)tri.size() - 2; i >= 0; i--) {\n        for (int j = 0; j < (int)tri[i].size(); j++) {\n            tri[i][j] += max(tri[i + 1][j], tri[i + 1][j + 1]);\n        }\n    }\n    return tri[0][0];\n}\n\nint main() {\n    vector<vector<int>> tri = {{7}, {3, 8}, {8, 1, 0}, {2, 7, 4, 4}, {4, 5, 2, 6, 5}};\n    cout << "최대 경로 합: " << solution(tri) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(triangle: Array<IntArray>): Int {\n    for (i in triangle.size - 2 downTo 0) {\n        for (j in triangle[i].indices) {\n            triangle[i][j] += maxOf(triangle[i + 1][j], triangle[i + 1][j + 1])\n        }\n    }\n    return triangle[0][0]\n}\n\nfun main() {\n    val tri = arrayOf(\n        intArrayOf(7),\n        intArrayOf(3, 8),\n        intArrayOf(8, 1, 0),\n        intArrayOf(2, 7, 4, 4),\n        intArrayOf(4, 5, 2, 6, 5)\n    )\n    println("최대 경로 합: \${solution(tri)}")\n}\n`,
    },
  },
];
