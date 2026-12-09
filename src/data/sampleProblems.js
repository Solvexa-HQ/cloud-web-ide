// 1단계 Web IDE 내 문제 패널 및 기초 예제 채점용 코딩테스트 문제 데이터 (총 20문제)
// 각 문제의 starterCode는 examples 순서대로 한 줄에 하나씩 결과를 출력하도록 통일되어 있으며,
// expectedOutputs 배열과 1:1 비교(정규화 매칭)하여 PASS/FAIL을 판정합니다.

export const SAMPLE_PROBLEMS = [
  // ===================== Lv.1 (8문제) =====================
  {
    id: 1001,
    level: 1,
    category: '해시 / 배열',
    title: '두 수의 합 인덱스 찾기',
    fileName: 'two_sum',
    description:
      '정수 배열 nums와 목표 정수 target이 주어집니다.\n배열에서 서로 다른 두 원소를 선택해 더했을 때 target이 되는 두 원소의 인덱스를 오름차순으로 반환하는 함수를 완성하세요.\n\n각 입력에는 정확히 하나의 해가 존재한다고 가정하며, 같은 원소를 두 번 사용할 수 없습니다.',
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
    expectedOutputs: ['[0, 1]', '[1, 2]', '[0, 1]'],
    exampleNote:
      '입출력 예 #1: nums[0] + nums[1] = 2 + 7 = 9 이므로 [0, 1]을 반환합니다.\n입출력 예 #2: nums[1] + nums[2] = 2 + 4 = 6 이므로 [1, 2]를 반환합니다.',
    starterCode: {
      python: `def solution(nums, target):\n    # TODO: 해시 맵을 활용해 O(N)으로 풀어보세요.\n    return []\n\n# 예제 검증 실행 (각 테스트 결과를 한 줄씩 출력)\nprint(solution([2, 7, 11, 15], 9))\nprint(solution([3, 2, 4], 6))\nprint(solution([3, 3], 6))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int[] solution(int[] nums, int target) {\n        // TODO: HashMap을 활용해 두 인덱스를 반환하세요.\n        return new int[]{};\n    }\n\n    public static void main(String[] args) {\n        System.out.println(Arrays.toString(solution(new int[]{2, 7, 11, 15}, 9)));\n        System.out.println(Arrays.toString(solution(new int[]{3, 2, 4}, 6)));\n        System.out.println(Arrays.toString(solution(new int[]{3, 3}, 6)));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nvector<int> solution(const vector<int>& nums, int target) {\n    // TODO: unordered_map을 활용해 두 인덱스를 반환하세요.\n    return {};\n}\n\nvoid printVec(const vector<int>& v) {\n    cout << "[";\n    for (size_t i = 0; i < v.size(); i++) cout << v[i] << (i + 1 < v.size() ? ", " : "");\n    cout << "]" << endl;\n}\n\nint main() {\n    printVec(solution({2, 7, 11, 15}, 9));\n    printVec(solution({3, 2, 4}, 6));\n    printVec(solution({3, 3}, 6));\n    return 0;\n}\n`,
      kotlin: `fun solution(nums: IntArray, target: Int): List<Int> {\n    // TODO: mutableMapOf를 활용해 두 인덱스를 반환하세요.\n    return emptyList()\n}\n\nfun main() {\n    println(solution(intArrayOf(2, 7, 11, 15), 9))\n    println(solution(intArrayOf(3, 2, 4), 6))\n    println(solution(intArrayOf(3, 3), 6))\n}\n`,
    },
  },
  {
    id: 1002,
    level: 1,
    category: '스택 / 문자열',
    title: '올바른 괄호 판별',
    fileName: 'valid_parentheses',
    description:
      '괄호가 바르게 짝지어졌다는 것은 "(" 문자로 열렸으면 반드시 짝지어서 ")" 문자로 닫혀야 한다는 뜻입니다.\n\n예를 들어:\n• "()()" 또는 "(())()" 는 올바른 괄호입니다.\n• ")()(" 또는 "(()(" 는 올바르지 않은 괄호입니다.\n\n문자열 s가 주어졌을 때, s가 올바른 괄호이면 true를, 그렇지 않으면 false를 반환하세요.',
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
    expectedOutputs: ['true', 'true', 'false', 'false'],
    exampleNote:
      '여는 괄호와 닫는 괄호의 개수가 같더라도 닫는 괄호가 먼저 나오는 경우 올바른 괄호가 아닙니다.',
    starterCode: {
      python: `def solution(s):\n    # TODO: 스택 또는 카운터를 이용해 올바른 괄호인지 판별하세요.\n    return False\n\nfor tc in ["()()", "(())()", ")()(", "(()("]:\n    print(solution(tc))\n`,
      java: `public class Main {\n    public static boolean solution(String s) {\n        // TODO: 올바른 괄호 여부를 반환하세요.\n        return false;\n    }\n\n    public static void main(String[] args) {\n        String[] tests = {"()()", "(())()", ")()(", "(()("};\n        for (String tc : tests) {\n            System.out.println(solution(tc));\n        }\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\nusing namespace std;\n\nbool solution(const string& s) {\n    // TODO: 올바른 괄호 여부를 반환하세요.\n    return false;\n}\n\nint main() {\n    for (string tc : {"()()", "(())()", ")()(", "(()("}) {\n        cout << (solution(tc) ? "true" : "false") << endl;\n    }\n    return 0;\n}\n`,
      kotlin: `fun solution(s: String): Boolean {\n    // TODO: 올바른 괄호 여부를 반환하세요.\n    return false\n}\n\nfun main() {\n    listOf("()()", "(())()", ")()(", "(()(").forEach { tc ->\n        println(solution(tc))\n    }\n}\n`,
    },
  },
  {
    id: 1003,
    level: 1,
    category: '해시 / 정렬',
    title: '완주하지 못한 선수',
    fileName: 'unfinished_runner',
    description:
      '수많은 마라톤 선수들이 마라톤에 참여하였습니다. 단 한 명의 선수를 제외하고는 모든 선수가 마라톤을 완주하였습니다.\n\n마라톤에 참여한 선수들의 이름이 담긴 배열 participant와 완주한 선수들의 이름이 담긴 배열 completion이 주어질 때, 완주하지 못한 선수의 이름을 반환하세요.',
    constraints: [
      '마라톤 경기에 참여한 선수의 수는 1명 이상 100,000명 이하입니다.',
      'completion의 길이는 participant의 길이보다 1 작습니다.',
      '참가자 중에는 동명이인이 있을 수 있습니다.',
    ],
    examples: [
      { input: 'participant = ["leo", "kiki", "eden"], completion = ["eden", "kiki"]', output: 'leo' },
      { input: 'participant = ["mislav", "stanko", "mislav", "ana"], completion = ["stanko", "ana", "mislav"]', output: 'mislav' },
    ],
    expectedOutputs: ['leo', 'mislav'],
    exampleNote:
      '입출력 예 #2: "mislav"는 참가자 명단에 두 명이 있지만 완주자 명단에는 한 명만 있으므로 한 명은 완주하지 못했습니다.',
    starterCode: {
      python: `from collections import Counter\n\ndef solution(participant, completion):\n    # TODO: 완주하지 못한 선수의 이름을 반환하세요.\n    return ""\n\nprint(solution(["leo", "kiki", "eden"], ["eden", "kiki"]))\nprint(solution(["mislav", "stanko", "mislav", "ana"], ["stanko", "ana", "mislav"]))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static String solution(String[] participant, String[] completion) {\n        // TODO: HashMap을 이용해 완주하지 못한 선수를 찾으세요.\n        return "";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(new String[]{"leo", "kiki", "eden"}, new String[]{"eden", "kiki"}));\n        System.out.println(solution(new String[]{"mislav", "stanko", "mislav", "ana"}, new String[]{"stanko", "ana", "mislav"}));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_map>\nusing namespace std;\n\nstring solution(vector<string> participant, vector<string> completion) {\n    // TODO: 완주하지 못한 선수의 이름을 반환하세요.\n    return "";\n}\n\nint main() {\n    cout << solution({"leo", "kiki", "eden"}, {"eden", "kiki"}) << endl;\n    cout << solution({"mislav", "stanko", "mislav", "ana"}, {"stanko", "ana", "mislav"}) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(participant: Array<String>, completion: Array<String>): String {\n    // TODO: 완주하지 못한 선수의 이름을 반환하세요.\n    return ""\n}\n\nfun main() {\n    println(solution(arrayOf("leo", "kiki", "eden"), arrayOf("eden", "kiki")))\n    println(solution(arrayOf("mislav", "stanko", "mislav", "ana"), arrayOf("stanko", "ana", "mislav")))\n}\n`,
    },
  },
  {
    id: 1004,
    level: 1,
    category: '정렬 / 배열',
    title: 'K번째 수 구하기',
    fileName: 'kth_number',
    description:
      '배열 array의 i번째 숫자부터 j번째 숫자까지 자르고 정렬했을 때, k번째에 있는 수를 구하려 합니다.\n\n배열 array와 [i, j, k]를 원소로 가진 2차원 배열 commands가 주어질 때, 각 명령에 대해 계산된 결과를 배열에 담아 반환하세요. (i, j, k는 1부터 시작하는 인덱스입니다.)',
    constraints: [
      'array의 길이는 1 이상 100 이하입니다.',
      'array의 각 원소는 1 이상 100 이하입니다.',
      'commands의 길이는 1 이상 50 이하입니다.',
    ],
    examples: [
      { input: 'array = [1, 5, 2, 6, 3, 7, 4], commands = [[2, 5, 3], [4, 4, 1], [1, 7, 3]]', output: '[5, 6, 3]' },
    ],
    expectedOutputs: ['[5, 6, 3]'],
    exampleNote:
      '[1, 5, 2, 6, 3, 7, 4]를 2번째부터 5번째까지 자르면 [5, 2, 6, 3]이며, 정렬 후 [2, 3, 5, 6]의 3번째 숫자는 5입니다.',
    starterCode: {
      python: `def solution(array, commands):\n    # TODO: 각 [i, j, k] 명령 결과를 리스트로 반환하세요.\n    return []\n\nprint(solution([1, 5, 2, 6, 3, 7, 4], [[2, 5, 3], [4, 4, 1], [1, 7, 3]]))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int[] solution(int[] array, int[][] commands) {\n        // TODO: 각 명령의 K번째 수를 반환하세요.\n        return new int[]{};\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 5, 2, 6, 3, 7, 4};\n        int[][] cmds = {{2, 5, 3}, {4, 4, 1}, {1, 7, 3}};\n        System.out.println(Arrays.toString(solution(arr, cmds)));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvector<int> solution(vector<int> array, vector<vector<int>> commands) {\n    // TODO: 각 명령의 K번째 수를 반환하세요.\n    return {};\n}\n\nint main() {\n    auto res = solution({1, 5, 2, 6, 3, 7, 4}, {{2, 5, 3}, {4, 4, 1}, {1, 7, 3}});\n    cout << "[";\n    for (size_t i = 0; i < res.size(); i++) cout << res[i] << (i + 1 < res.size() ? ", " : "");\n    cout << "]" << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(array: IntArray, commands: Array<IntArray>): List<Int> {\n    // TODO: 각 명령의 K번째 수를 반환하세요.\n    return emptyList()\n}\n\nfun main() {\n    val arr = intArrayOf(1, 5, 2, 6, 3, 7, 4)\n    val cmds = arrayOf(intArrayOf(2, 5, 3), intArrayOf(4, 4, 1), intArrayOf(1, 7, 3))\n    println(solution(arr, cmds))\n}\n`,
    },
  },
  {
    id: 1005,
    level: 1,
    category: '문자열 / 투 포인터',
    title: '유효한 팰린드롬 판별',
    fileName: 'valid_palindrome',
    description:
      '앞에서 읽을 때나 뒤에서 읽을 때나 같은 문자열을 팰린드롬(회문)이라고 합니다.\n\n주어진 문자열 s에서 영문자와 숫자만 남기고 대소문자를 구분하지 않았을 때 팰린드롬이면 true, 아니면 false를 반환하세요.',
    constraints: [
      '1 ≤ s의 길이 ≤ 200,000',
      's는 출력 가능한 ASCII 문자로 구성됩니다.',
    ],
    examples: [
      { input: '"A man, a plan, a canal: Panama"', output: 'true' },
      { input: '"race a car"', output: 'false' },
      { input: '" "', output: 'true' },
    ],
    expectedOutputs: ['true', 'false', 'true'],
    exampleNote:
      '입출력 예 #1: 특수문자와 공백을 제거하고 소문자로 변환하면 "amanaplanacanalpanama"가 되어 회문입니다.',
    starterCode: {
      python: `def solution(s):\n    # TODO: 영숫자만 추출하거나 투 포인터로 팰린드롬을 판별하세요.\n    return False\n\nfor tc in ["A man, a plan, a canal: Panama", "race a car", " "]:\n    print(solution(tc))\n`,
      java: `public class Main {\n    public static boolean solution(String s) {\n        // TODO: 투 포인터를 이용해 팰린드롬 여부를 반환하세요.\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution("A man, a plan, a canal: Panama"));\n        System.out.println(solution("race a car"));\n        System.out.println(solution(" "));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nbool solution(const string& s) {\n    // TODO: 투 포인터를 이용해 팰린드롬 여부를 반환하세요.\n    return false;\n}\n\nint main() {\n    cout << boolalpha << solution("A man, a plan, a canal: Panama") << endl;\n    cout << boolalpha << solution("race a car") << endl;\n    cout << boolalpha << solution(" ") << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(s: String): Boolean {\n    // TODO: 투 포인터로 팰린드롬 여부를 반환하세요.\n    return false\n}\n\nfun main() {\n    println(solution("A man, a plan, a canal: Panama"))\n    println(solution("race a car"))\n    println(solution(" "))\n}\n`,
    },
  },
  {
    id: 1006,
    level: 1,
    category: '그리디 / 정렬',
    title: '예산 최대 지원 부서',
    fileName: 'max_budget_teams',
    description:
      'S사에서는 각 부서에 필요한 물품을 지원해 주기 위해 부서별로 물품을 구매하는데 필요한 금액을 조사했습니다.\n그러나 전체 예산이 정해져 있기 때문에 모든 부서의 물품을 구매해 줄 수는 없습니다.\n\n부서별로 신청한 금액이 들어있는 배열 d와 전체 예산 budget이 주어질 때, 최대 몇 개의 부서에 물품을 지원할 수 있는지 반환하세요.',
    constraints: [
      'd는 부서별로 신청한 금액이 들어있는 배열이며 길이(전체 부서 수)는 1 이상 100 이하입니다.',
      'd의 각 원소는 1 이상 100,000 이하의 자연수입니다.',
      'budget은 1 이상 10,000,000 이하의 자연수입니다.',
    ],
    examples: [
      { input: 'd = [1, 3, 2, 5, 4], budget = 9', output: '3' },
      { input: 'd = [2, 2, 3, 3], budget = 10', output: '4' },
    ],
    expectedOutputs: ['3', '4'],
    exampleNote:
      '입출력 예 #1: 금액이 작은 부서부터 선택(1 + 2 + 3 = 6 ≤ 9)하면 최대 3개 부서를 지원할 수 있습니다.',
    starterCode: {
      python: `def solution(d, budget):\n    # TODO: 지원할 수 있는 최대 부서 수를 반환하세요.\n    return 0\n\nprint(solution([1, 3, 2, 5, 4], 9))\nprint(solution([2, 2, 3, 3], 10))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int[] d, int budget) {\n        // TODO: 오름차순 정렬 후 그리디로 최대 부서 수를 구하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(new int[]{1, 3, 2, 5, 4}, 9));\n        System.out.println(solution(new int[]{2, 2, 3, 3}, 10));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint solution(vector<int> d, int budget) {\n    // TODO: 최대 지원 가능한 부서 수를 반환하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution({1, 3, 2, 5, 4}, 9) << endl;\n    cout << solution({2, 2, 3, 3}, 10) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(d: IntArray, budget: Int): Int {\n    // TODO: 최대 지원 가능한 부서 수를 반환하세요.\n    return 0\n}\n\nfun main() {\n    println(solution(intArrayOf(1, 3, 2, 5, 4), 9))\n    println(solution(intArrayOf(2, 2, 3, 3), 10))\n}\n`,
    },
  },
  {
    id: 1007,
    level: 1,
    category: '수학 / 소수',
    title: '소수 개수 찾기',
    fileName: 'count_primes',
    description:
      '1부터 입력받은 자연수 n 사이에 있는 소수(Prime Number)의 개수를 반환하는 함수를 작성하세요.\n\n소수는 1과 자기 자신으로만 나누어지는 수를 의미합니다. (1은 소수가 아닙니다.)',
    constraints: [
      'n은 2 이상 1,000,000 이하의 자연수입니다.',
      '효율성 통과를 위해 에라토스테네스의 체 알고리즘 사용을 권장합니다.',
    ],
    examples: [
      { input: 'n = 10', output: '4' },
      { input: 'n = 5', output: '3' },
    ],
    expectedOutputs: ['4', '3'],
    exampleNote:
      '입출력 예 #1: 1부터 10 사이의 소수는 [2, 3, 5, 7]로 총 4개입니다.',
    starterCode: {
      python: `def solution(n):\n    # TODO: 에라토스테네스의 체를 사용해 1~n 사이 소수 개수를 반환하세요.\n    return 0\n\nprint(solution(10))\nprint(solution(5))\n`,
      java: `public class Main {\n    public static int solution(int n) {\n        // TODO: 1부터 n 사이의 소수 개수를 반환하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(10));\n        System.out.println(solution(5));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint solution(int n) {\n    // TODO: 1부터 n 사이의 소수 개수를 반환하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution(10) << endl;\n    cout << solution(5) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(n: Int): Int {\n    // TODO: 1부터 n 사이의 소수 개수를 반환하세요.\n    return 0\n}\n\nfun main() {\n    println(solution(10))\n    println(solution(5))\n}\n`,
    },
  },
  {
    id: 1008,
    level: 1,
    category: '해시 / 구현',
    title: '달리기 경주 순위 추월',
    fileName: 'running_race',
    description:
      '달리기 경주에서 해설진들은 선수가 자기 바로 앞의 선수를 추월할 때마다 추월한 선수의 이름을 부릅니다.\n\n현재 1등부터 순서대로 선수들의 이름이 담긴 문자열 배열 players와 해설진이 부른 이름을 담은 문자열 배열 callings가 주어질 때, 경주가 끝났을 때 1등부터 등수 순서대로 배열에 담아 반환하세요.',
    constraints: [
      '5 ≤ players의 길이 ≤ 50,000',
      '2 ≤ callings의 길이 ≤ 1,000,000',
      '경주 진행 중 1등인 선수의 이름은 불리지 않습니다.',
    ],
    examples: [
      {
        input: 'players = ["mumu", "soe", "poe", "kai", "mine"], callings = ["kai", "kai", "mine", "mine"]',
        output: '[mumu, kai, mine, soe, poe]',
      },
    ],
    expectedOutputs: ['[mumu, kai, mine, soe, poe]'],
    exampleNote:
      '매 호명마다 선수의 현재 인덱스를 O(1)로 조회할 수 있도록 이름→등수 해시 맵을 함께 유지해야 시간 초과를 피할 수 있습니다.',
    starterCode: {
      python: `def solution(players, callings):\n    # TODO: 해시 맵으로 현재 순위를 관리하며 추월을 반영하세요.\n    return players\n\nprint(solution(["mumu", "soe", "poe", "kai", "mine"], ["kai", "kai", "mine", "mine"]))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static String[] solution(String[] players, String[] callings) {\n        // TODO: 최종 순위 배열을 반환하세요.\n        return players;\n    }\n\n    public static void main(String[] args) {\n        String[] p = {"mumu", "soe", "poe", "kai", "mine"};\n        String[] c = {"kai", "kai", "mine", "mine"};\n        System.out.println(Arrays.toString(solution(p, c)));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <unordered_map>\nusing namespace std;\n\nvector<string> solution(vector<string> players, vector<string> callings) {\n    // TODO: 최종 순위 배열을 반환하세요.\n    return players;\n}\n\nint main() {\n    auto res = solution({"mumu", "soe", "poe", "kai", "mine"}, {"kai", "kai", "mine", "mine"});\n    cout << "[";\n    for (size_t i = 0; i < res.size(); i++) cout << res[i] << (i + 1 < res.size() ? ", " : "");\n    cout << "]" << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(players: Array<String>, callings: Array<String>): List<String> {\n    // TODO: 최종 순위 리스트를 반환하세요.\n    return players.toList()\n}\n\nfun main() {\n    val p = arrayOf("mumu", "soe", "poe", "kai", "mine")\n    val c = arrayOf("kai", "kai", "mine", "mine")\n    println(solution(p, c))\n}\n`,
    },
  },

  // ===================== Lv.2 (7문제) =====================
  {
    id: 2001,
    level: 2,
    category: 'BFS / 최단 경로',
    title: '격자 미로 최단 거리',
    fileName: 'maze_shortest_path',
    description:
      'n × m 크기의 직사각형 격자 미로가 주어집니다.\n격자의 가장 왼쪽 위는 (0, 0), 가장 오른쪽 아래는 (n - 1, m - 1)입니다.\n\n각 칸은 1(이동 가능) 또는 0(벽)으로 이루어져 있으며, 상하좌우 인접한 칸으로만 1칸씩 이동할 수 있습니다.\n출발지 (0, 0)에서 도착지 (n - 1, m - 1)까지 이동할 때 지나야 하는 최소 칸 수를 반환하세요. 도착할 수 없는 경우 -1을 반환합니다.',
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
    expectedOutputs: ['11', '-1'],
    exampleNote:
      '입출력 예 #1: 출발지와 도착지를 포함하여 총 11칸을 거쳐 목표 지점에 도달할 수 있습니다.\n입출력 예 #2: 도착지 주변이 벽으로 막혀 있으므로 -1을 반환합니다.',
    starterCode: {
      python: `from collections import deque\n\ndef solution(maps):\n    # TODO: BFS(너비 우선 탐색)로 최단 거리를 구하세요.\n    return -1\n\ngrid1 = [[1,0,1,1,1],[1,0,1,0,1],[1,0,1,1,1],[1,1,1,0,1],[0,0,0,0,1]]\ngrid2 = [[1,0,1,1,1],[1,0,1,0,1],[1,0,1,1,1],[1,1,1,0,0],[0,0,0,0,1]]\nprint(solution(grid1))\nprint(solution(grid2))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int[][] maps) {\n        // TODO: BFS를 이용해 최단 거리를 구하세요.\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        int[][] g1 = {{1,0,1,1,1},{1,0,1,0,1},{1,0,1,1,1},{1,1,1,0,1},{0,0,0,0,1}};\n        int[][] g2 = {{1,0,1,1,1},{1,0,1,0,1},{1,0,1,1,1},{1,1,1,0,0},{0,0,0,0,1}};\n        System.out.println(solution(g1));\n        System.out.println(solution(g2));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint solution(const vector<vector<int>>& maps) {\n    // TODO: BFS를 이용해 최단 거리를 구하세요.\n    return -1;\n}\n\nint main() {\n    vector<vector<int>> g1 = {{1,0,1,1,1},{1,0,1,0,1},{1,0,1,1,1},{1,1,1,0,1},{0,0,0,0,1}};\n    vector<vector<int>> g2 = {{1,0,1,1,1},{1,0,1,0,1},{1,0,1,1,1},{1,1,1,0,0},{0,0,0,0,1}};\n    cout << solution(g1) << endl;\n    cout << solution(g2) << endl;\n    return 0;\n}\n`,
      kotlin: `import java.util.ArrayDeque\n\nfun solution(maps: Array<IntArray>): Int {\n    // TODO: BFS를 이용해 최단 거리를 구하세요.\n    return -1\n}\n\nfun main() {\n    val g1 = arrayOf(intArrayOf(1,0,1,1,1),intArrayOf(1,0,1,0,1),intArrayOf(1,0,1,1,1),intArrayOf(1,1,1,0,1),intArrayOf(0,0,0,0,1))\n    val g2 = arrayOf(intArrayOf(1,0,1,1,1),intArrayOf(1,0,1,0,1),intArrayOf(1,0,1,1,1),intArrayOf(1,1,1,0,0),intArrayOf(0,0,0,0,1))\n    println(solution(g1))\n    println(solution(g2))\n}\n`,
    },
  },
  {
    id: 2002,
    level: 2,
    category: '스택 / 큐',
    title: '기능 개발 배포 수',
    fileName: 'feature_release',
    description:
      '팀에서는 기능 개선 작업을 수행 중입니다. 각 기능은 진도가 100%일 때 서비스에 반영할 수 있습니다.\n뒤에 있는 기능이 앞에 있는 기능보다 먼저 개발될 수 있지만, 뒤에 있는 기능은 앞에 있는 기능이 배포될 때 함께 배포됩니다.\n\n먼저 배포되어야 하는 순서대로 작업의 진도가 적힌 배열 progresses와 각 작업의 개발 속도가 적힌 배열 speeds가 주어질 때, 각 배포마다 몇 개의 기능이 배포되는지 반환하세요.',
    constraints: [
      '작업의 개수(progresses, speeds의 길이)는 100개 이하입니다.',
      '작업 진도는 100 미만의 자연수입니다.',
      '작업 속도는 100 이하의 자연수입니다.',
    ],
    examples: [
      { input: 'progresses = [93, 30, 55], speeds = [1, 30, 5]', output: '[2, 1]' },
      { input: 'progresses = [95, 90, 99, 99, 80, 99], speeds = [1, 1, 1, 1, 1, 1]', output: '[1, 3, 2]' },
    ],
    expectedOutputs: ['[2, 1]', '[1, 3, 2]'],
    exampleNote:
      '입출력 예 #1: 첫 기능은 7일 뒤, 둘째 기능은 3일 뒤 완성되므로 7일째에 2개 기능이 함께 배포되고, 셋째 기능은 9일째에 1개 배포됩니다.',
    starterCode: {
      python: `import math\n\ndef solution(progresses, speeds):\n    # TODO: 각 배포마다 배포되는 기능 개수를 리스트로 반환하세요.\n    return []\n\nprint(solution([93, 30, 55], [1, 30, 5]))\nprint(solution([95, 90, 99, 99, 80, 99], [1, 1, 1, 1, 1, 1]))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int[] solution(int[] progresses, int[] speeds) {\n        // TODO: 각 배포마다 배포되는 기능의 개수를 반환하세요.\n        return new int[]{};\n    }\n\n    public static void main(String[] args) {\n        System.out.println(Arrays.toString(solution(new int[]{93, 30, 55}, new int[]{1, 30, 5})));\n        System.out.println(Arrays.toString(solution(new int[]{95, 90, 99, 99, 80, 99}, new int[]{1, 1, 1, 1, 1, 1})));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> solution(vector<int> progresses, vector<int> speeds) {\n    // TODO: 각 배포별 기능 개수를 반환하세요.\n    return {};\n}\n\nvoid printVec(const vector<int>& v) {\n    cout << "[";\n    for (size_t i = 0; i < v.size(); i++) cout << v[i] << (i + 1 < v.size() ? ", " : "");\n    cout << "]" << endl;\n}\n\nint main() {\n    printVec(solution({93, 30, 55}, {1, 30, 5}));\n    printVec(solution({95, 90, 99, 99, 80, 99}, {1, 1, 1, 1, 1, 1}));\n    return 0;\n}\n`,
      kotlin: `fun solution(progresses: IntArray, speeds: IntArray): List<Int> {\n    // TODO: 각 배포별 기능 개수를 반환하세요.\n    return emptyList()\n}\n\nfun main() {\n    println(solution(intArrayOf(93, 30, 55), intArrayOf(1, 30, 5)))\n    println(solution(intArrayOf(95, 90, 99, 99, 80, 99), intArrayOf(1, 1, 1, 1, 1, 1)))\n}\n`,
    },
  },
  {
    id: 2003,
    level: 2,
    category: '정렬 / 문자열',
    title: '가장 큰 수 만들기',
    fileName: 'largest_number',
    description:
      '0 또는 양의 정수가 주어졌을 때, 정수를 이어 붙여 만들 수 있는 가장 큰 수를 알아내 주세요.\n\n예를 들어, 주어진 정수가 [6, 10, 2]라면 [6102, 6210, 1062, 1026, 2610, 2106]을 만들 수 있고, 이 중 가장 큰 수는 6210입니다.\n정수가 담긴 배열 numbers가 주어질 때, 순서를 재배치하여 만들 수 있는 가장 큰 수를 문자열로 바꾸어 반환하세요.',
    constraints: [
      'numbers의 길이는 1 이상 100,000 이하입니다.',
      'numbers의 원소는 0 이상 1,000 이하입니다.',
      '정답이 매우 클 수 있으므로 문자열로 반환하며, 모든 원소가 0인 경우 "0"을 반환해야 합니다.',
    ],
    examples: [
      { input: '[6, 10, 2]', output: '6210' },
      { input: '[3, 30, 34, 5, 9]', output: '9534330' },
    ],
    expectedOutputs: ['6210', '9534330'],
    exampleNote:
      '두 문자열 a, b를 이어붙였을 때 (a + b)와 (b + a)의 사전순 크기를 비교하는 커스텀 정렬 기준을 사용해 보세요.',
    starterCode: {
      python: `from functools import cmp_to_key\n\ndef solution(numbers):\n    # TODO: 커스텀 정렬을 사용해 가장 큰 수 문자열을 반환하세요.\n    return ""\n\nprint(solution([6, 10, 2]))\nprint(solution([3, 30, 34, 5, 9]))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static String solution(int[] numbers) {\n        // TODO: 커스텀 비교자로 정렬해 가장 큰 수를 문자열로 반환하세요.\n        return "";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(new int[]{6, 10, 2}));\n        System.out.println(solution(new int[]{3, 30, 34, 5, 9}));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nstring solution(vector<int> numbers) {\n    // TODO: 가장 큰 수를 문자열로 반환하세요.\n    return "";\n}\n\nint main() {\n    cout << solution({6, 10, 2}) << endl;\n    cout << solution({3, 30, 34, 5, 9}) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(numbers: IntArray): String {\n    // TODO: 가장 큰 수를 문자열로 반환하세요.\n    return ""\n}\n\nfun main() {\n    println(solution(intArrayOf(6, 10, 2)))\n    println(solution(intArrayOf(3, 30, 34, 5, 9)))\n}\n`,
    },
  },
  {
    id: 2004,
    level: 2,
    category: 'DFS / 백트래킹',
    title: '타겟 넘버 경우의 수',
    fileName: 'target_number',
    description:
      'n개의 음이 아닌 정수들이 있습니다. 이 정수들을 순서를 바꾸지 않고 적절히 더하거나 빼서 타겟 넘버를 만들려고 합니다.\n\n사용할 수 있는 숫자가 담긴 배열 numbers와 타겟 넘버 target이 주어질 때, 숫자를 적절히 더하고 빼서 타겟 넘버를 만드는 방법의 수를 반환하세요.',
    constraints: [
      '주어지는 숫자의 개수는 2개 이상 20개 이하입니다.',
      '각 숫자는 1 이상 50 이하인 자연수입니다.',
      '타겟 넘버는 1 이상 1,000 이하인 자연수입니다.',
    ],
    examples: [
      { input: 'numbers = [1, 1, 1, 1, 1], target = 3', output: '5' },
      { input: 'numbers = [4, 1, 2, 1], target = 4', output: '2' },
    ],
    expectedOutputs: ['5', '2'],
    exampleNote:
      '입출력 예 #2: +4+1-2+1 = 4, +4-1+2-1 = 4 로 총 2가지 방법이 존재합니다.',
    starterCode: {
      python: `def solution(numbers, target):\n    # TODO: DFS 재귀 탐색으로 타겟 넘버를 만드는 경우의 수를 구하세요.\n    return 0\n\nprint(solution([1, 1, 1, 1, 1], 3))\nprint(solution([4, 1, 2, 1], 4))\n`,
      java: `public class Main {\n    public static int solution(int[] numbers, int target) {\n        // TODO: DFS로 경우의 수를 계산하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(new int[]{1, 1, 1, 1, 1}, 3));\n        System.out.println(solution(new int[]{4, 1, 2, 1}, 4));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint solution(const vector<int>& numbers, int target) {\n    // TODO: DFS로 경우의 수를 계산하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution({1, 1, 1, 1, 1}, 3) << endl;\n    cout << solution({4, 1, 2, 1}, 4) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(numbers: IntArray, target: Int): Int {\n    // TODO: DFS로 경우의 수를 계산하세요.\n    return 0\n}\n\nfun main() {\n    println(solution(intArrayOf(1, 1, 1, 1, 1), 3))\n    println(solution(intArrayOf(4, 1, 2, 1), 4))\n}\n`,
    },
  },
  {
    id: 2005,
    level: 2,
    category: '투 포인터 / 슬라이딩 윈도우',
    title: '연속 부분 수열의 합 구간 찾기',
    fileName: 'subarray_sum_range',
    description:
      '비내림차순으로 정렬된 수열 sequence와 목표 합 k가 주어집니다.\n다음 조건을 만족하는 연속된 부분 수열의 [시작 인덱스, 마지막 인덱스]를 찾으세요.\n\n1. 부분 수열의 합은 k입니다.\n2. 합이 k인 부분 수열이 여러 개인 경우 길이가 짧은 수열을 찾습니다.\n3. 길이가 짧은 수열이 여러 개인 경우 앞쪽(시작 인덱스가 작은)에 나오는 수열을 찾습니다.',
    constraints: [
      '5 ≤ sequence의 길이 ≤ 1,000,000',
      '1 ≤ sequence[i] ≤ 1,000 (비내림차순 정렬됨)',
      '5 ≤ k ≤ 1,000,000,000',
    ],
    examples: [
      { input: 'sequence = [1, 2, 3, 4, 5], k = 7', output: '[2, 3]' },
      { input: 'sequence = [1, 1, 1, 2, 3, 4, 5], k = 5', output: '[6, 6]' },
      { input: 'sequence = [2, 2, 2, 2, 2], k = 6', output: '[0, 2]' },
    ],
    expectedOutputs: ['[2, 3]', '[6, 6]', '[0, 2]'],
    exampleNote:
      '입출력 예 #2: 합이 5가 되는 구간은 [0, 3], [3, 4], [6, 6]이 있으며 가장 짧은 구간은 [6, 6]입니다.',
    starterCode: {
      python: `def solution(sequence, k):\n    # TODO: 투 포인터를 이용해 O(N)으로 최적 구간 [left, right]를 반환하세요.\n    return []\n\nprint(solution([1, 2, 3, 4, 5], 7))\nprint(solution([1, 1, 1, 2, 3, 4, 5], 5))\nprint(solution([2, 2, 2, 2, 2], 6))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int[] solution(int[] sequence, int k) {\n        // TODO: 투 포인터로 최적 구간을 반환하세요.\n        return new int[]{};\n    }\n\n    public static void main(String[] args) {\n        System.out.println(Arrays.toString(solution(new int[]{1, 2, 3, 4, 5}, 7)));\n        System.out.println(Arrays.toString(solution(new int[]{1, 1, 1, 2, 3, 4, 5}, 5)));\n        System.out.println(Arrays.toString(solution(new int[]{2, 2, 2, 2, 2}, 6)));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> solution(const vector<int>& sequence, int k) {\n    // TODO: 투 포인터로 최적 구간을 반환하세요.\n    return {};\n}\n\nvoid printVec(const vector<int>& v) {\n    cout << "[";\n    for (size_t i = 0; i < v.size(); i++) cout << v[i] << (i + 1 < v.size() ? ", " : "");\n    cout << "]" << endl;\n}\n\nint main() {\n    printVec(solution({1, 2, 3, 4, 5}, 7));\n    printVec(solution({1, 1, 1, 2, 3, 4, 5}, 5));\n    printVec(solution({2, 2, 2, 2, 2}, 6));\n    return 0;\n}\n`,
      kotlin: `fun solution(sequence: IntArray, k: Int): List<Int> {\n    // TODO: 투 포인터로 최적 구간을 반환하세요.\n    return emptyList()\n}\n\nfun main() {\n    println(solution(intArrayOf(1, 2, 3, 4, 5), 7))\n    println(solution(intArrayOf(1, 1, 1, 2, 3, 4, 5), 5))\n    println(solution(intArrayOf(2, 2, 2, 2, 2), 6))\n}\n`,
    },
  },
  {
    id: 2006,
    level: 2,
    category: '힙 / 우선순위 큐',
    title: '더 맵게 최소 섞기 횟수',
    fileName: 'more_spicy_heap',
    description:
      '모든 음식의 스코빌 지수를 K 이상으로 만들고 싶습니다.\n스코빌 지수가 가장 낮은 두 개의 음식을 아래와 같이 특별한 방법으로 섞어 새로운 음식을 만듭니다.\n\n섞은 음식의 스코빌 지수 = 가장 맵지 않은 음식의 스코빌 지수 + (두 번째로 맵지 않은 음식의 스코빌 지수 × 2)\n\n모든 음식의 스코빌 지수가 K 이상이 될 때까지 섞어야 하는 최소 횟수를 반환하세요. 만들 수 없는 경우 -1을 반환합니다.',
    constraints: [
      'scoville의 길이는 2 이상 1,000,000 이하입니다.',
      'K는 0 이상 1,000,000,000 이하입니다.',
      'scoville의 원소는 각각 0 이상 1,000,000 이하입니다.',
    ],
    examples: [
      { input: 'scoville = [1, 2, 3, 9, 10, 12], K = 7', output: '2' },
    ],
    expectedOutputs: ['2'],
    exampleNote:
      '1회: (1 + 2×2) = 5 → [3, 5, 9, 10, 12]\n2회: (3 + 5×2) = 13 → [9, 10, 12, 13] (모두 7 이상, 총 2회)',
    starterCode: {
      python: `import heapq\n\ndef solution(scoville, K):\n    # TODO: 최소 힙(heapq)을 사용해 최소 섞기 횟수를 반환하세요.\n    return -1\n\nprint(solution([1, 2, 3, 9, 10, 12], 7))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int[] scoville, int K) {\n        // TODO: PriorityQueue(최소 힙)를 사용해 최소 횟수를 반환하세요.\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(new int[]{1, 2, 3, 9, 10, 12}, 7));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint solution(vector<int> scoville, int K) {\n    // TODO: priority_queue(최소 힙)를 사용해 최소 횟수를 반환하세요.\n    return -1;\n}\n\nint main() {\n    cout << solution({1, 2, 3, 9, 10, 12}, 7) << endl;\n    return 0;\n}\n`,
      kotlin: `import java.util.PriorityQueue\n\nfun solution(scoville: IntArray, K: Int): Int {\n    // TODO: PriorityQueue를 사용해 최소 횟수를 반환하세요.\n    return -1\n}\n\nfun main() {\n    println(solution(intArrayOf(1, 2, 3, 9, 10, 12), 7))\n}\n`,
    },
  },
  {
    id: 2007,
    level: 2,
    category: '그리디 / 정렬',
    title: '회의실 최대 배정',
    fileName: 'meeting_room_scheduler',
    description:
      '한 개의 회의실이 있는데 이를 사용하고자 하는 N개의 회의에 대하여 회의실 사용표를 만들려고 합니다.\n각 회의마다 [시작 시간, 종료 시간]이 주어지며, 각 회의가 겹치지 않게 하면서 회의실을 사용할 수 있는 회의의 최대 개수를 구하세요.\n\n단, 회의가 끝나는 것과 동시에 다음 회의가 시작될 수 있습니다.',
    constraints: [
      '1 ≤ 회의의 수 N ≤ 100,000',
      '0 ≤ 시작 시간 ≤ 종료 시간 ≤ 2^31 - 1',
      '시작 시간과 종료 시간이 같은 회의도 존재할 수 있습니다.',
    ],
    examples: [
      { input: '[[1, 4], [3, 5], [0, 6], [5, 7], [3, 8], [5, 9], [6, 10], [8, 11], [8, 12], [2, 13], [12, 14]]', output: '4' },
    ],
    expectedOutputs: ['4'],
    exampleNote:
      '(1, 4), (5, 7), (8, 11), (12, 14) 회의를 선택하면 최대 4개의 회의를 배정할 수 있습니다.',
    starterCode: {
      python: `def solution(meetings):\n    # TODO: 종료 시간 기준 정렬 후 그리디로 최대 회의 개수를 반환하세요.\n    return 0\n\ndata = [[1,4],[3,5],[0,6],[5,7],[3,8],[5,9],[6,10],[8,11],[8,12],[2,13],[12,14]]\nprint(solution(data))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int[][] meetings) {\n        // TODO: 종료 시간, 시작 시간 순으로 정렬해 최대 회의 수를 구하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[][] data = {{1,4},{3,5},{0,6},{5,7},{3,8},{5,9},{6,10},{8,11},{8,12},{2,13},{12,14}};\n        System.out.println(solution(data));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint solution(vector<pair<int,int>> meetings) {\n    // TODO: 최대 배정 가능한 회의 수를 반환하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution({{1,4},{3,5},{0,6},{5,7},{3,8},{5,9},{6,10},{8,11},{8,12},{2,13},{12,14}}) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(meetings: Array<IntArray>): Int {\n    // TODO: 최대 배정 가능한 회의 수를 반환하세요.\n    return 0\n}\n\nfun main() {\n    val data = arrayOf(\n        intArrayOf(1,4), intArrayOf(3,5), intArrayOf(0,6), intArrayOf(5,7),\n        intArrayOf(3,8), intArrayOf(5,9), intArrayOf(6,10), intArrayOf(8,11),\n        intArrayOf(8,12), intArrayOf(2,13), intArrayOf(12,14)\n    )\n    println(solution(data))\n}\n`,
    },
  },

  // ===================== Lv.3 (5문제) =====================
  {
    id: 3001,
    level: 3,
    category: '동적 계획법 (DP)',
    title: '정수 삼각형 최대 경로 합',
    fileName: 'integer_triangle',
    description:
      '삼각형의 꼭대기에서 바닥까지 이어지는 경로 중, 거쳐간 숫자의 합이 가장 큰 경우를 찾으려 합니다.\n아래 칸으로 이동할 때는 대각선 방향으로 한 칸 오른쪽 또는 왼쪽으로만 이동 가능합니다.\n\n삼각형의 정보가 담긴 2차원 배열 triangle이 주어질 때, 거쳐간 숫자의 최댓값을 반환하세요.',
    constraints: [
      '삼각형의 높이는 1 이상 500 이하입니다.',
      '삼각형을 이루고 있는 숫자는 0 이상 9,999 이하의 정수입니다.',
    ],
    examples: [
      { input: '[[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]]', output: '30' },
    ],
    expectedOutputs: ['30'],
    exampleNote: '경로 7 → 3 → 8 → 7 → 5 를 선택하면 합이 30으로 최댓값이 됩니다.',
    starterCode: {
      python: `def solution(triangle):\n    # TODO: Bottom-Up 또는 Top-Down DP로 최대 경로 합을 구하세요.\n    return 0\n\ntri = [[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]]\nprint(solution(tri))\n`,
      java: `public class Main {\n    public static int solution(int[][] triangle) {\n        // TODO: DP를 이용해 최대 경로 합을 구하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[][] tri = {{7}, {3, 8}, {8, 1, 0}, {2, 7, 4, 4}, {4, 5, 2, 6, 5}};\n        System.out.println(solution(tri));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint solution(vector<vector<int>> tri) {\n    // TODO: DP를 이용해 최대 경로 합을 구하세요.\n    return 0;\n}\n\nint main() {\n    vector<vector<int>> tri = {{7}, {3, 8}, {8, 1, 0}, {2, 7, 4, 4}, {4, 5, 2, 6, 5}};\n    cout << solution(tri) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(triangle: Array<IntArray>): Int {\n    // TODO: DP를 이용해 최대 경로 합을 구하세요.\n    return 0\n}\n\nfun main() {\n    val tri = arrayOf(\n        intArrayOf(7),\n        intArrayOf(3, 8),\n        intArrayOf(8, 1, 0),\n        intArrayOf(2, 7, 4, 4),\n        intArrayOf(4, 5, 2, 6, 5)\n    )\n    println(solution(tri))\n}\n`,
    },
  },
  {
    id: 3002,
    level: 3,
    category: 'DFS / BFS / 그래프',
    title: '네트워크 연결 요소 개수',
    fileName: 'network_components',
    description:
      '네트워크란 컴퓨터 상호 간에 정보를 교환할 수 있도록 연결된 형태를 의미합니다.\n컴퓨터 A와 B가 직접적으로 연결되어 있고, B와 C가 직접적으로 연결되어 있다면 A와 C도 같은 네트워크 상에 있다고 합니다.\n\n컴퓨터의 개수 n, 연결에 대한 정보가 담긴 2차원 인접 행렬 computers가 주어질 때, 네트워크의 총 개수를 반환하세요.',
    constraints: [
      '컴퓨터의 개수 n은 1 이상 200 이하인 자연수입니다.',
      'i번 컴퓨터와 j번 컴퓨터가 연결되어 있으면 computers[i][j]는 1입니다.',
      'computers[i][i]는 항상 1입니다.',
    ],
    examples: [
      { input: 'n = 3, computers = [[1, 1, 0], [1, 1, 0], [0, 0, 1]]', output: '2' },
      { input: 'n = 3, computers = [[1, 1, 0], [1, 1, 1], [0, 1, 1]]', output: '1' },
    ],
    expectedOutputs: ['2', '1'],
    exampleNote:
      '입출력 예 #1: 0번과 1번 컴퓨터가 하나의 네트워크, 2번 컴퓨터가 별도의 네트워크로 총 2개입니다.',
    starterCode: {
      python: `def solution(n, computers):\n    # TODO: DFS/BFS 또는 Union-Find로 연결 요소 개수를 구하세요.\n    return 0\n\nprint(solution(3, [[1, 1, 0], [1, 1, 0], [0, 0, 1]]))\nprint(solution(3, [[1, 1, 0], [1, 1, 1], [0, 1, 1]]))\n`,
      java: `public class Main {\n    public static int solution(int n, int[][] computers) {\n        // TODO: DFS/BFS로 네트워크 개수를 반환하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(3, new int[][]{{1,1,0},{1,1,0},{0,0,1}}));\n        System.out.println(solution(3, new int[][]{{1,1,0},{1,1,1},{0,1,1}}));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint solution(int n, const vector<vector<int>>& computers) {\n    // TODO: DFS/BFS로 네트워크 개수를 반환하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution(3, {{1,1,0},{1,1,0},{0,0,1}}) << endl;\n    cout << solution(3, {{1,1,0},{1,1,1},{0,1,1}}) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(n: Int, computers: Array<IntArray>): Int {\n    // TODO: DFS/BFS로 네트워크 개수를 반환하세요.\n    return 0\n}\n\nfun main() {\n    println(solution(3, arrayOf(intArrayOf(1,1,0), intArrayOf(1,1,0), intArrayOf(0,0,1))))\n    println(solution(3, arrayOf(intArrayOf(1,1,0), intArrayOf(1,1,1), intArrayOf(0,1,1))))\n}\n`,
    },
  },
  {
    id: 3003,
    level: 3,
    category: '이분 탐색',
    title: '입국심사 최소 시간',
    fileName: 'immigration_binary_search',
    description:
      'n명이 입국심사를 위해 줄을 서서 기다리고 있습니다. 각 입국심사대에 있는 심사관마다 심사하는데 걸리는 시간은 다릅니다.\n한 심사대에서는 동시에 한 명만 심사를 할 수 있으며, 가장 앞에 서 있는 사람은 비어 있는 심사대로 가서 심사를 받을 수 있습니다.\n\n입국심사를 기다리는 사람 수 n과 각 심사관이 한 명을 심사하는데 걸리는 시간이 담긴 배열 times가 주어질 때, 모든 사람이 심사를 받는데 걸리는 시간의 최솟값을 반환하세요.',
    constraints: [
      '입국심사를 기다리는 사람은 1명 이상 1,000,000,000명 이하입니다.',
      '각 심사관이 한 명을 심사하는데 걸리는 시간은 1분 이상 1,000,000,000분 이하입니다.',
      '심사관은 1명 이상 100,000명 이하입니다.',
    ],
    examples: [
      { input: 'n = 6, times = [7, 10]', output: '28' },
    ],
    expectedOutputs: ['28'],
    exampleNote:
      '시간 T가 주어졌을 때 각 심사관이 처리할 수 있는 사람 수의 합(∑ ⌊T / time⌋)이 n 이상인지 이분 탐색으로 결정합니다.',
    starterCode: {
      python: `def solution(n, times):\n    # TODO: 파라메트릭 서치(이분 탐색)로 최소 시간을 구하세요.\n    return 0\n\nprint(solution(6, [7, 10]))\n`,
      java: `public class Main {\n    public static long solution(int n, int[] times) {\n        // TODO: 이분 탐색으로 모든 사람이 심사를 받는 최소 시간을 구하세요.\n        return 0L;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(6, new int[]{7, 10}));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nlong long solution(int n, vector<int> times) {\n    // TODO: 이분 탐색으로 최소 시간을 구하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution(6, {7, 10}) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(n: Int, times: IntArray): Long {\n    // TODO: 이분 탐색으로 최소 시간을 구하세요.\n    return 0L\n}\n\nfun main() {\n    println(solution(6, intArrayOf(7, 10)))\n}\n`,
    },
  },
  {
    id: 3004,
    level: 3,
    category: '동적 계획법 / 이분 탐색',
    title: '가장 긴 증가하는 부분 수열 (LIS)',
    fileName: 'longest_increasing_subsequence',
    description:
      '정수 배열 nums가 주어졌을 때, 엄격하게 증가(Strictly Increasing)하는 가장 긴 부분 수열의 길이를 구하세요.\n\n부분 수열은 원래 배열에서 일부 원소를 삭제(0개 이상)하되 남은 원소들의 순서를 유지하여 얻을 수 있는 수열입니다.',
    constraints: [
      '1 ≤ nums의 길이 ≤ 100,000',
      '-10^9 ≤ nums[i] ≤ 10^9',
      'O(N log N) 이분 탐색(lower_bound) 풀이에 도전해 보세요.',
    ],
    examples: [
      { input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4' },
      { input: 'nums = [0, 1, 0, 3, 2, 3]', output: '4' },
      { input: 'nums = [7, 7, 7, 7]', output: '1' },
    ],
    expectedOutputs: ['4', '4', '1'],
    exampleNote:
      '입출력 예 #1: 가장 긴 증가 부분 수열은 [2, 3, 7, 101] 또는 [2, 3, 7, 18]로 길이는 4입니다.',
    starterCode: {
      python: `from bisect import bisect_left\n\ndef solution(nums):\n    # TODO: DP 또는 bisect_left를 이용해 LIS 길이를 반환하세요.\n    return 0\n\nprint(solution([10, 9, 2, 5, 3, 7, 101, 18]))\nprint(solution([0, 1, 0, 3, 2, 3]))\nprint(solution([7, 7, 7, 7]))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int[] nums) {\n        // TODO: LIS 길이를 반환하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(solution(new int[]{10, 9, 2, 5, 3, 7, 101, 18}));\n        System.out.println(solution(new int[]{0, 1, 0, 3, 2, 3}));\n        System.out.println(solution(new int[]{7, 7, 7, 7}));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint solution(const vector<int>& nums) {\n    // TODO: lower_bound를 활용해 O(N log N)으로 LIS 길이를 구하세요.\n    return 0;\n}\n\nint main() {\n    cout << solution({10, 9, 2, 5, 3, 7, 101, 18}) << endl;\n    cout << solution({0, 1, 0, 3, 2, 3}) << endl;\n    cout << solution({7, 7, 7, 7}) << endl;\n    return 0;\n}\n`,
      kotlin: `fun solution(nums: IntArray): Int {\n    // TODO: LIS 길이를 반환하세요.\n    return 0\n}\n\nfun main() {\n    println(solution(intArrayOf(10, 9, 2, 5, 3, 7, 101, 18)))\n    println(solution(intArrayOf(0, 1, 0, 3, 2, 3)))\n    println(solution(intArrayOf(7, 7, 7, 7)))\n}\n`,
    },
  },
  {
    id: 3005,
    level: 3,
    category: '그래프 / 다익스트라',
    title: '최단 시간 배달 가능 마을 수',
    fileName: 'dijkstra_delivery',
    description:
      'N개의 마을로 이루어진 나라가 있습니다. 각 마을에는 1부터 N까지의 번호가 부여되어 있으며, 각 마을은 양방향으로 통행할 수 있는 도로로 연결되어 있습니다.\n\n1번 마을에 있는 음식점에서 각 마을로 음식 배달을 하려고 합니다. 도로 정보 road([마을a, 마을b, 소요시간])와 제한 시간 K가 주어질 때, 1번 마을에서 K 시간 이하로 배달이 가능한 마을의 개수를 반환하세요. (1번 마을 포함)',
    constraints: [
      '마을의 개수 N은 1 이상 50 이하의 자연수입니다.',
      'road의 길이는 1 이상 2,000 이하이며, 두 마을 사이에 여러 도로가 존재할 수 있습니다.',
      'K는 1 이상 500,000 이하의 자연수입니다.',
    ],
    examples: [
      {
        input: 'N = 5, road = [[1,2,1],[2,3,3],[5,2,2],[1,4,2],[5,3,1],[5,4,2]], K = 3',
        output: '4',
      },
    ],
    expectedOutputs: ['4'],
    exampleNote:
      '1번 마을에서 각 마을까지의 최단 거리는 [1번:0, 2번:1, 3번:4, 4번:2, 5번:3]이므로 3시간 이하로 도달 가능한 마을은 1, 2, 4, 5번 총 4개입니다.',
    starterCode: {
      python: `import heapq\n\ndef solution(N, road, K):\n    # TODO: 다익스트라 최단 경로 알고리즘으로 K 이하 도달 마을 수를 구하세요.\n    return 0\n\nroads = [[1,2,1],[2,3,3],[5,2,2],[1,4,2],[5,3,1],[5,4,2]]\nprint(solution(5, roads, 3))\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static int solution(int N, int[][] road, int K) {\n        // TODO: 다익스트라 알고리즘으로 K 이하 도달 가능한 마을 수를 반환하세요.\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[][] roads = {{1,2,1},{2,3,3},{5,2,2},{1,4,2},{5,3,1},{5,4,2}};\n        System.out.println(solution(5, roads, 3));\n    }\n}\n`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nint solution(int N, const vector<vector<int>>& road, int K) {\n    // TODO: 다익스트라 알고리즘으로 K 이하 도달 가능한 마을 수를 반환하세요.\n    return 0;\n}\n\nint main() {\n    vector<vector<int>> roads = {{1,2,1},{2,3,3},{5,2,2},{1,4,2},{5,3,1},{5,4,2}};\n    cout << solution(5, roads, 3) << endl;\n    return 0;\n}\n`,
      kotlin: `import java.util.PriorityQueue\n\nfun solution(N: Int, road: Array<IntArray>, K: Int): Int {\n    // TODO: 다익스트라 알고리즘으로 K 이하 도달 가능한 마을 수를 반환하세요.\n    return 0\n}\n\nfun main() {\n    val roads = arrayOf(\n        intArrayOf(1,2,1), intArrayOf(2,3,3), intArrayOf(5,2,2),\n        intArrayOf(1,4,2), intArrayOf(5,3,1), intArrayOf(5,4,2)\n    )\n    println(solution(5, roads, 3))\n}\n`,
    },
  },
];
