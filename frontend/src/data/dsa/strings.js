import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'valid-palindrome',
        title: 'Valid Palindrome (Alphanumeric)',
        difficulty: 'Easy',
        tags: ['Strings', 'Two Pointers'],
        statement: 'Given a string s, determine if it is a palindrome after converting all uppercase letters to lowercase and removing all non-alphanumeric characters.',
        inputFormat: 'A string s.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= s.length <= 2 * 10^5'],
        samples: [
            { input: 's = "A man, a plan, a canal: Panama"', output: 'true', explanation: '"amanaplanacanalpanama" reads the same forwards and backwards.', jsArgs: ['A man, a plan, a canal: Panama'] },
            { input: 's = "race a car"', output: 'false', explanation: '"raceacar" is not a palindrome.', jsArgs: ['race a car'] },
        ],
        hints: [
            'Filter to lowercase letters and digits [a-z0-9].',
            'Compare characters from both ends moving inward with left and right pointers.',
            'If any pair disagrees return false; otherwise return true.',
        ],
        fnName: 'isPalindrome',
        jsParams: 's',
        jsSolution: `function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let l = 0, r = clean.length - 1;
  while (l < r) {
    if (clean[l++] !== clean[r--]) return false;
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

bool isPalindrome(const string& s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return false;
        l++; r--;
    }
    return true;
}

int main() {
    cout << (isPalindrome("A man, a plan, a canal: Panama") ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Skipping punctuation and comparing normalized characters symmetrically from both ends verifies palindromes in linear O(n) time.',
        dryRun: '"race a car" -> "raceacar": r==r, a==a, c==c, e!=a -> false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'valid-anagram',
        title: 'Valid Anagram',
        difficulty: 'Easy',
        tags: ['Strings', 'Frequency Count'],
        statement: 'Given two lowercase English strings s and t, return true if t is an anagram of s, and false otherwise.',
        inputFormat: 'Two lowercase strings s and t.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= s.length, t.length <= 5 * 10^4'],
        samples: [
            { input: 's = "anagram", t = "nagaram"', output: 'true', explanation: 'Both strings have identical character frequencies.', jsArgs: ['anagram', 'nagaram'] },
            { input: 's = "rat", t = "car"', output: 'false', explanation: 'Frequencies differ for t and c.', jsArgs: ['rat', 'car'] },
        ],
        hints: [
            'Anagrams must have the exact same length.',
            'Use a fixed 26-slot frequency array for lowercase letters a–z.',
            'Increment counts for s, decrement for t, and verify every slot equals 0.',
        ],
        fnName: 'isAnagram',
        jsParams: 's, t',
        jsSolution: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const cnt = new Int32Array(26);
  for (let i = 0; i < s.length; i++) {
    cnt[s.charCodeAt(i) - 97]++;
    cnt[t.charCodeAt(i) - 97]--;
  }
  return cnt.every((v) => v === 0);
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <array>
using namespace std;

bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    array<int, 26> cnt{};
    for (size_t i = 0; i < s.size(); i++) {
        cnt[s[i] - 'a']++;
        cnt[t[i] - 'a']--;
    }
    for (int x : cnt) if (x != 0) return false;
    return true;
}

int main() {
    cout << (isAnagram("anagram", "nagaram") ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'A fixed 26-integer balance vector checks multiset equality in O(n) time and O(1) space.',
        dryRun: '"rat" vs "car": cnt[r]=0, cnt[a]=0, cnt[t]=+1, cnt[c]=-1 -> false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'longest-substring-without-repeating',
        title: 'Longest Substring Without Repeating Characters',
        difficulty: 'Medium',
        tags: ['Strings', 'Sliding Window', 'Hash Map'],
        statement: 'Given a string s, find the length of the longest substring without duplicate characters.',
        inputFormat: 'A string s.',
        outputFormat: 'Maximum substring length as an integer.',
        constraints: ['0 <= s.length <= 5 * 10^4'],
        samples: [
            { input: 's = "abcabcbb"', output: '3', explanation: '"abc" has length 3.', jsArgs: ['abcabcbb'] },
            { input: 's = "pwwkew"', output: '3', explanation: '"wke" has length 3.', jsArgs: ['pwwkew'] },
        ],
        hints: [
            'Use an expanding sliding window [left, right].',
            'Track the last seen index of every character in a Map.',
            'When s[right] was seen at idx >= left, jump left directly to idx + 1.',
        ],
        fnName: 'lengthOfLongestSubstring',
        jsParams: 's',
        jsSolution: `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    const ch = s[r];
    if (last.has(ch) && last.get(ch) >= left) {
      left = last.get(ch) + 1;
    }
    last.set(ch, r);
    best = Math.max(best, r - left + 1);
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int lengthOfLongestSubstring(const string& s) {
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        if (last[(unsigned char)s[r]] >= left) left = last[(unsigned char)s[r]] + 1;
        last[(unsigned char)s[r]] = r;
        best = max(best, r - left + 1);
    }
    return best;
}

int main() {
    cout << lengthOfLongestSubstring("abcabcbb") << "\\n";
    return 0;
}`,
        explanation: 'Storing the latest index of each character lets the left boundary jump past duplicates in O(1), keeping total work O(n).',
        dryRun: '"pwwkew": p(1), pw(2), w->jump left=2 (1), wk(2), wke(3), w->jump left=3 (3). Best=3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(min(n, alphabet))',
    },
    {
        id: 'longest-palindromic-substring',
        title: 'Longest Palindromic Substring',
        difficulty: 'Medium',
        tags: ['Strings', 'Expand Around Center'],
        statement: 'Given a string s, return the longest palindromic substring in s. If multiple tie for maximum length, return the earliest one.',
        inputFormat: 'A non-empty string s.',
        outputFormat: 'Longest palindromic substring.',
        constraints: ['1 <= s.length <= 2000'],
        samples: [
            { input: 's = "babad"', output: 'bab', explanation: '"bab" (or "aba") has length 3; earliest is "bab".', jsArgs: ['babad'] },
            { input: 's = "cbbd"', output: 'bb', explanation: '"bb" is the longest palindrome.', jsArgs: ['cbbd'] },
        ],
        hints: [
            'Every palindrome mirrors symmetrically around a center (either 1 character for odd length or 2 adjacent characters for even length).',
            'Try all 2n - 1 centers and expand outward while s[l] === s[r].',
            'Track start and maxLen whenever a longer palindrome is discovered.',
        ],
        fnName: 'longestPalindrome',
        jsParams: 's',
        jsSolution: `function longestPalindrome(s) {
  let start = 0, maxLen = 1;
  const expand = (l, r) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l + 1 > maxLen) {
        start = l;
        maxLen = r - l + 1;
      }
      l--; r++;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.slice(start, start + maxLen);
}`,
        cppSolution: `#include <iostream>
#include <string>
using namespace std;

string longestPalindrome(const string& s) {
    int start = 0, maxLen = 1, n = s.size();
    auto expand = [&](int l, int r) {
        while (l >= 0 && r < n && s[l] == s[r]) {
            if (r - l + 1 > maxLen) { start = l; maxLen = r - l + 1; }
            l--; r++;
        }
    };
    for (int i = 0; i < n; i++) { expand(i, i); expand(i, i + 1); }
    return s.substr(start, maxLen);
}

int main() {
    cout << longestPalindrome("babad") << "\\n";
    return 0;
}`,
        explanation: 'Expanding around every odd and even center finds the longest palindrome in O(n^2) worst-case time using O(1) extra space.',
        dryRun: '"babad": center i=1 ("a") expands to "bab" (len 3); center i=2 ("b") expands to "aba" (len 3, not >3) -> "bab".',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'group-anagrams',
        title: 'Group Anagrams',
        difficulty: 'Medium',
        tags: ['Strings', 'Hash Map', 'Sorting'],
        statement: 'Given an array of lowercase strings strs, group the anagrams together. Return the groups sorted internally and ordered by first appearance.',
        inputFormat: 'Array of lowercase strings strs.',
        outputFormat: '2D array of grouped anagram strings.',
        constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100'],
        samples: [
            { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["ate","eat","tea"],["nat","tan"],["bat"]]', explanation: 'Anagrams share identical sorted character signatures.', jsArgs: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']] },
            { input: 'strs = ["a"]', output: '[["a"]]', explanation: 'Single word group.', jsArgs: [['a']] },
        ],
        hints: [
            'Two strings are anagrams if and only if they have the same canonical signature.',
            'Sort each string’s characters (or build a 26-count key) to serve as a Map key.',
            'Append each string into its bucket, then sort each bucket for deterministic output.',
        ],
        fnName: 'groupAnagrams',
        jsParams: 'strs',
        jsSolution: `function groupAnagrams(strs) {
  const map = new Map();
  for (const w of strs) {
    const key = w.split('').sort().join('');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(w);
  }
  return Array.from(map.values()).map((g) => g.sort());
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

vector<vector<string>> groupAnagrams(const vector<string>& strs) {
    unordered_map<string, vector<string>> mp;
    for (const string& s : strs) {
        string key = s;
        sort(key.begin(), key.end());
        mp[key].push_back(s);
    }
    vector<vector<string>> out;
    for (auto& kv : mp) out.push_back(kv.second);
    return out;
}

int main() {
    auto res = groupAnagrams({"eat","tea","tan","ate","nat","bat"});
    cout << res.size() << "\\n";
    return 0;
}`,
        explanation: 'Canonicalizing each string by sorting its letters maps all anagrams to the exact same hash bucket.',
        dryRun: '"eat","tea","ate" -> key "aet"; "tan","nat" -> key "ant"; "bat" -> key "abt".',
        timeComplexity: 'O(n * k log k)',
        spaceComplexity: 'O(n * k)',
    },
    {
        id: 'string-compression-rle',
        title: 'Run-Length String Compression',
        difficulty: 'Easy',
        tags: ['Strings', 'Two Pointers'],
        statement: 'Compress a string by replacing consecutive repeating characters with the character followed by its count (only include the count when count > 1).',
        inputFormat: 'A non-empty string s.',
        outputFormat: 'Compressed string.',
        constraints: ['1 <= s.length <= 10^4'],
        samples: [
            { input: 's = "aaabbc"', output: 'a3b2c', explanation: '3 a’s, 2 b’s, 1 c.', jsArgs: ['aaabbc'] },
            { input: 's = "abbbbbbbbbbbb"', output: 'ab12', explanation: '1 a followed by 12 b’s.', jsArgs: ['abbbbbbbbbbbb'] },
        ],
        hints: [
            'Scan contiguous runs of identical characters using two pointers i and j.',
            'The run length is j - i.',
            'Append s[i] and if count > 1 append String(count), then set i = j.',
        ],
        fnName: 'compressString',
        jsParams: 's',
        jsSolution: `function compressString(s) {
  let out = '';
  let i = 0;
  while (i < s.length) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    const count = j - i;
    out += count > 1 ? s[i] + count : s[i];
    i = j;
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <string>
using namespace std;

string compressString(const string& s) {
    string out;
    for (size_t i = 0; i < s.size();) {
        size_t j = i;
        while (j < s.size() && s[j] == s[i]) j++;
        out.push_back(s[i]);
        if (j - i > 1) out += to_string(j - i);
        i = j;
    }
    return out;
}

int main() {
    cout << compressString("aaabbc") << "\\n";
    return 0;
}`,
        explanation: 'Grouping each maximal contiguous run of equal characters compresses the string in a single O(n) pass.',
        dryRun: '"aaabbc": run "aaa"->"a3", run "bb"->"b2", run "c"->"c" -> "a3b2c".',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'kmp-pattern-search',
        title: 'First Occurrence in String (KMP Algorithm)',
        difficulty: 'Medium',
        tags: ['Strings', 'KMP', 'Prefix Function'],
        statement: 'Given strings haystack and needle, return the index of the first occurrence of needle in haystack, or -1 if needle is not part of haystack. Implement using the KMP LPS table.',
        inputFormat: 'Two strings haystack and needle.',
        outputFormat: 'Starting 0-based index or -1.',
        constraints: ['1 <= haystack.length, needle.length <= 10^5'],
        samples: [
            { input: 'haystack = "abxabcabcaby", needle = "abcaby"', output: '6', explanation: '"abcaby" starts at index 6.', jsArgs: ['abxabcabcaby', 'abcaby'] },
            { input: 'haystack = "leetcode", needle = "leeto"', output: '-1', explanation: '"leeto" does not occur.', jsArgs: ['leetcode', 'leeto'] },
        ],
        hints: [
            'Naive search backtracks in haystack and degrades to O(n * m).',
            'Build the LPS (Longest Proper Prefix which is also a Suffix) array for needle in O(m).',
            'On mismatch at needle[j], fall back to j = lps[j - 1] without moving i backwards.',
        ],
        fnName: 'kmpSearch',
        jsParams: 'haystack, needle',
        jsSolution: `function kmpSearch(haystack, needle) {
  if (!needle.length) return 0;
  const lps = new Array(needle.length).fill(0);
  for (let i = 1, len = 0; i < needle.length; ) {
    if (needle[i] === needle[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  for (let i = 0, j = 0; i < haystack.length; ) {
    if (haystack[i] === needle[j]) {
      i++; j++;
      if (j === needle.length) return i - j;
    } else if (j > 0) {
      j = lps[j - 1];
    } else {
      i++;
    }
  }
  return -1;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

int kmpSearch(const string& h, const string& p) {
    int m = p.size();
    vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m;) {
        if (p[i] == p[len]) lps[i++] = ++len;
        else if (len) len = lps[len - 1];
        else lps[i++] = 0;
    }
    for (int i = 0, j = 0; i < (int)h.size();) {
        if (h[i] == p[j]) { i++; j++; if (j == m) return i - j; }
        else if (j) j = lps[j - 1];
        else i++;
    }
    return -1;
}

int main() {
    cout << kmpSearch("abxabcabcaby", "abcaby") << "\\n";
    return 0;
}`,
        explanation: 'KMP precomputes self-overlaps of the pattern in lps[] so mismatches reuse already matched characters in guaranteed O(n + m) time.',
        dryRun: 'needle="abcaby" -> lps=[0,0,0,1,2,0]. Scan matches full pattern starting at index 6.',
        timeComplexity: 'O(n + m)',
        spaceComplexity: 'O(m)',
    },
    {
        id: 'minimum-window-substring',
        title: 'Minimum Window Substring',
        difficulty: 'Hard',
        tags: ['Strings', 'Sliding Window', 'Hash Map'],
        statement: 'Given two strings s and t, return the shortest substring of s that contains every character of t (including duplicates). If no such substring exists, return an empty string "".',
        inputFormat: 'Two strings s and t.',
        outputFormat: 'Minimum window substring or "".',
        constraints: ['1 <= s.length, t.length <= 10^5'],
        samples: [
            { input: 's = "ADOBECODEBANC", t = "ABC"', output: 'BANC', explanation: '"BANC" is the shortest substring containing A, B, and C.', jsArgs: ['ADOBECODEBANC', 'ABC'] },
            { input: 's = "a", t = "aa"', output: '', explanation: 's does not have two a’s.', jsArgs: ['a', 'aa'] },
        ],
        hints: [
            'Count required character frequencies from t.',
            'Expand right until all required characters are satisfied (missing === 0).',
            'While satisfied, shrink left to tighten the window and record the shortest span.',
        ],
        fnName: 'minWindow',
        jsParams: 's, t',
        jsSolution: `function minWindow(s, t) {
  if (t.length > s.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length, l = 0, bestStart = 0, bestLen = Infinity;
  for (let r = 0; r < s.length; r++) {
    const ch = s[r];
    if (need.has(ch)) {
      if (need.get(ch) > 0) missing--;
      need.set(ch, need.get(ch) - 1);
    }
    while (missing === 0) {
      if (r - l + 1 < bestLen) {
        bestLen = r - l + 1;
        bestStart = l;
      }
      const leftCh = s[l++];
      if (need.has(leftCh)) {
        need.set(leftCh, need.get(leftCh) + 1);
        if (need.get(leftCh) > 0) missing++;
      }
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

string minWindow(const string& s, const string& t) {
    vector<int> need(128, 0);
    for (char c : t) need[c]++;
    int missing = t.size(), l = 0, bestStart = 0, bestLen = 1e9;
    for (int r = 0; r < (int)s.size(); r++) {
        if (need[s[r]]-- > 0) missing--;
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
            if (++need[s[l++]] > 0) missing++;
        }
    }
    return bestLen == 1e9 ? "" : s.substr(bestStart, bestLen);
}

int main() {
    cout << minWindow("ADOBECODEBANC", "ABC") << "\\n";
    return 0;
}`,
        explanation: 'Both left and right pointers advance monotonically across s at most once, solving minimum cover window in O(|s| + |t|).',
        dryRun: '"ADOBECODEBANC", "ABC": windows found "ADOBEC"(6), "CODEBA"(6), "BANC"(4) -> "BANC".',
        timeComplexity: 'O(|s| + |t|)',
        spaceComplexity: 'O(|t|)',
    },
    {
        id: 'longest-common-prefix',
        title: 'Longest Common Prefix',
        difficulty: 'Easy',
        tags: ['Strings', 'Horizontal Scan'],
        statement: 'Given an array of strings strs, return the longest common prefix string shared among all strings. If there is no common prefix, return "".',
        inputFormat: 'Non-empty array of strings strs.',
        outputFormat: 'Longest common prefix string.',
        constraints: ['1 <= strs.length <= 200', '0 <= strs[i].length <= 200'],
        samples: [
            { input: 'strs = ["flower","flow","flight"]', output: 'fl', explanation: 'All three start with "fl".', jsArgs: [['flower', 'flow', 'flight']] },
            { input: 'strs = ["dog","racecar","car"]', output: '', explanation: 'No shared leading character.', jsArgs: [['dog', 'racecar', 'car']] },
        ],
        hints: [
            'Start with prefix = strs[0].',
            'For each subsequent string, shrink prefix from the right until the string starts with prefix.',
            'Return early if prefix becomes empty.',
        ],
        fnName: 'longestCommonPrefix',
        jsParams: 'strs',
        jsSolution: `function longestCommonPrefix(strs) {
  let prefix = strs[0] || '';
  for (let i = 1; i < strs.length; i++) {
    while (!strs[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return '';
    }
  }
  return prefix;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

string longestCommonPrefix(const vector<string>& strs) {
    string pre = strs[0];
    for (size_t i = 1; i < strs.size(); i++) {
        while (strs[i].find(pre) != 0) {
            pre.pop_back();
            if (pre.empty()) return "";
        }
    }
    return pre;
}

int main() {
    cout << longestCommonPrefix({"flower","flow","flight"}) << "\\n";
    return 0;
}`,
        explanation: 'Progressively trimming the candidate prefix against each word inspects at most the total number of characters across all strings.',
        dryRun: 'prefix="flower" -> vs "flow" => "flow" -> vs "flight" => "fl".',
        timeComplexity: 'O(S)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'reverse-words-in-string',
        title: 'Reverse Words in a String',
        difficulty: 'Medium',
        tags: ['Strings', 'Tokenization'],
        statement: 'Given an input string s, reverse the order of the words. Collapse multiple spaces into a single space and trim leading/trailing spaces.',
        inputFormat: 'A string s containing words and spaces.',
        outputFormat: 'String with reversed word order separated by single spaces.',
        constraints: ['1 <= s.length <= 10^4'],
        samples: [
            { input: 's = "  hello   world  "', output: 'world hello', explanation: 'Extra spaces trimmed and words reversed.', jsArgs: ['  hello   world  '] },
            { input: 's = "the sky is blue"', output: 'blue is sky the', explanation: 'Words reversed.', jsArgs: ['the sky is blue'] },
        ],
        hints: [
            'Trim outer whitespace and split on one-or-more spaces.',
            'Reverse the resulting token array.',
            'Join tokens with a single space.',
        ],
        fnName: 'reverseWords',
        jsParams: 's',
        jsSolution: `function reverseWords(s) {
  return s.trim().split(/\\s+/).reverse().join(' ');
}`,
        cppSolution: `#include <iostream>
#include <sstream>
#include <vector>
#include <algorithm>
using namespace std;

string reverseWords(const string& s) {
    istringstream iss(s);
    vector<string> words;
    string w;
    while (iss >> w) words.push_back(w);
    reverse(words.begin(), words.end());
    string out;
    for (size_t i = 0; i < words.size(); i++) {
        if (i) out += ' ';
        out += words[i];
    }
    return out;
}

int main() {
    cout << reverseWords("  hello   world  ") << "\\n";
    return 0;
}`,
        explanation: 'Tokenizing non-space runs, reversing their order, and rejoining with single spaces handles irregular spacing cleanly in O(n).',
        dryRun: '"  hello   world  " -> ["hello","world"] -> ["world","hello"] -> "world hello".',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'isomorphic-strings',
        title: 'Isomorphic Strings',
        difficulty: 'Easy',
        tags: ['Strings', 'Bijection', 'Hash Map'],
        statement: 'Given two equal-length strings s and t, return true if characters in s can be replaced to get t with a strict one-to-one (bijective) mapping.',
        inputFormat: 'Two equal-length strings s and t.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= s.length == t.length <= 5 * 10^4'],
        samples: [
            { input: 's = "egg", t = "add"', output: 'true', explanation: 'e->a, g->d is a valid bijection.', jsArgs: ['egg', 'add'] },
            { input: 's = "foo", t = "bar"', output: 'false', explanation: 'o cannot map to both a and r.', jsArgs: ['foo', 'bar'] },
        ],
        hints: [
            'Check mapping in BOTH directions: s -> t and t -> s.',
            'If s[i] already maps to something other than t[i], return false.',
            'If t[i] is already claimed by another character from s, return false.',
        ],
        fnName: 'isIsomorphic',
        jsParams: 's, t',
        jsSolution: `function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const st = new Map(), ts = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];
    if ((st.has(a) && st.get(a) !== b) || (ts.has(b) && ts.get(b) !== a)) return false;
    st.set(a, b);
    ts.set(b, a);
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <array>
using namespace std;

bool isIsomorphic(const string& s, const string& t) {
    array<int, 256> m1{}, m2{};
    for (size_t i = 0; i < s.size(); i++) {
        if (m1[s[i]] != m2[t[i]]) return false;
        m1[s[i]] = m2[t[i]] = i + 1;
    }
    return true;
}

int main() {
    cout << (isIsomorphic("egg", "add") ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Two parallel maps enforce injectivity and surjectivity simultaneously in one linear scan.',
        dryRun: '"egg","add": (e,a) ok, (g,d) ok, (g,d) matches -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'longest-repeating-char-replacement',
        title: 'Longest Repeating Character Replacement',
        difficulty: 'Medium',
        tags: ['Strings', 'Sliding Window'],
        statement: 'Given an uppercase string s and an integer k, you may change at most k characters to any other uppercase letter. Return the length of the longest substring containing all identical letters.',
        inputFormat: 'Uppercase string s and integer k.',
        outputFormat: 'Maximum possible uniform substring length.',
        constraints: ['1 <= s.length <= 10^5', '0 <= k <= s.length'],
        samples: [
            { input: 's = "AABABBA", k = 1', output: '4', explanation: 'Replace the middle B to get "AAAA" or A to get "BBBB" (length 4).', jsArgs: ['AABABBA', 1] },
            { input: 's = "ABAB", k = 2', output: '4', explanation: 'Replace both B’s with A’s.', jsArgs: ['ABAB', 2] },
        ],
        hints: [
            'A window [l, r] is valid if (windowLength - maxFreqInWindow) <= k.',
            'Expand r and track character frequencies and maxFreq.',
            'When invalid, advance l by 1 and decrement count[s[l]].',
        ],
        fnName: 'characterReplacement',
        jsParams: 's, k',
        jsSolution: `function characterReplacement(s, k) {
  const cnt = new Int32Array(26);
  let l = 0, maxFreq = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    const idx = s.charCodeAt(r) - 65;
    maxFreq = Math.max(maxFreq, ++cnt[idx]);
    while (r - l + 1 - maxFreq > k) {
      cnt[s.charCodeAt(l++) - 65]--;
    }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <array>
#include <algorithm>
using namespace std;

int characterReplacement(const string& s, int k) {
    array<int, 26> cnt{};
    int l = 0, maxF = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        maxF = max(maxF, ++cnt[s[r] - 'A']);
        while (r - l + 1 - maxF > k) cnt[s[l++] - 'A']--;
        best = max(best, r - l + 1);
    }
    return best;
}

int main() {
    cout << characterReplacement("AABABBA", 1) << "\\n";
    return 0;
}`,
        explanation: 'Keeping maxFreq monotonic avoids recomputing the window max on shrinks because only a strictly higher frequency could beat the best window found so far.',
        dryRun: '"AABABBA", k=1: window expands to "AABA"(len 4, maxF=3, 4-3<=1) -> best = 4.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'roman-to-integer',
        title: 'Roman Numeral to Integer',
        difficulty: 'Easy',
        tags: ['Strings', 'Parsing'],
        statement: 'Given a valid Roman numeral string s, convert it to an integer.',
        inputFormat: 'Roman numeral string s (characters I, V, X, L, C, D, M).',
        outputFormat: 'Converted integer value.',
        constraints: ['1 <= s.length <= 15', 'Value in [1, 3999]'],
        samples: [
            { input: 's = "MCMXCIV"', output: '1994', explanation: 'M(1000) + CM(900) + XC(90) + IV(4) = 1994.', jsArgs: ['MCMXCIV'] },
            { input: 's = "LVIII"', output: '58', explanation: '50 + 5 + 3 = 58.', jsArgs: ['LVIII'] },
        ],
        hints: [
            'Map each Roman symbol to its integer value.',
            'Whenever a symbol is smaller than the next symbol (like I before V), subtract it.',
            'Otherwise add its value to the running total.',
        ],
        fnName: 'romanToInt',
        jsParams: 's',
        jsSolution: `function romanToInt(s) {
  const val = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = val[s[i]], next = val[s[i + 1]] || 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int romanToInt(const string& s) {
    unordered_map<char, int> v{{'I',1},{'V',5},{'X',10},{'L',50},{'C',100},{'D',500},{'M',1000}};
    int total = 0;
    for (size_t i = 0; i < s.size(); i++) {
        int cur = v[s[i]], nxt = (i + 1 < s.size()) ? v[s[i + 1]] : 0;
        total += (cur < nxt ? -cur : cur);
    }
    return total;
}

int main() {
    cout << romanToInt("MCMXCIV") << "\\n";
    return 0;
}`,
        explanation: 'Subtractive Roman notation is captured completely by comparing each numeral to its immediate right neighbor.',
        dryRun: '"MCMXCIV": +1000 -100 +1000 -10 +100 -1 +5 = 1994.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'string-to-integer-atoi',
        title: 'String to Integer (atoi)',
        difficulty: 'Medium',
        tags: ['Strings', 'Parsing', 'Edge Cases'],
        statement: 'Implement atoi: ignore leading spaces, read an optional + or - sign, read consecutive digits, stop at non-digits, and clamp to the 32-bit signed integer range [-2^31, 2^31 - 1].',
        inputFormat: 'A string s.',
        outputFormat: 'Parsed 32-bit signed integer.',
        constraints: ['0 <= s.length <= 200'],
        samples: [
            { input: 's = "   -42"', output: '-42', explanation: 'Leading whitespace skipped, negative sign parsed.', jsArgs: ['   -42'] },
            { input: 's = "4193 with words"', output: '4193', explanation: 'Stops parsing at the space.', jsArgs: ['4193 with words'] },
        ],
        hints: [
            'Advance an index pointer past leading spaces.',
            'Check for a single optional "+" or "-" sign.',
            'Accumulate digits while clamping to [-2147483648, 2147483647].',
        ],
        fnName: 'myAtoi',
        jsParams: 's',
        jsSolution: `function myAtoi(s) {
  const INT_MAX = 2147483647, INT_MIN = -2147483648;
  let i = 0, sign = 1, res = 0;
  while (i < s.length && s[i] === ' ') i++;
  if (s[i] === '+' || s[i] === '-') {
    sign = s[i] === '-' ? -1 : 1;
    i++;
  }
  while (i < s.length && s[i] >= '0' && s[i] <= '9') {
    res = res * 10 + (s.charCodeAt(i++) - 48);
    if (sign * res >= INT_MAX) return INT_MAX;
    if (sign * res <= INT_MIN) return INT_MIN;
  }
  return sign * res;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <climits>
using namespace std;

int myAtoi(const string& s) {
    int i = 0, n = s.size(), sign = 1;
    long long res = 0;
    while (i < n && s[i] == ' ') i++;
    if (i < n && (s[i] == '+' || s[i] == '-')) { sign = (s[i++] == '-') ? -1 : 1; }
    while (i < n && isdigit(s[i])) {
        res = res * 10 + (s[i++] - '0');
        if (sign * res >= INT_MAX) return INT_MAX;
        if (sign * res <= INT_MIN) return INT_MIN;
    }
    return (int)(sign * res);
}

int main() {
    cout << myAtoi("   -42") << "\\n";
    return 0;
}`,
        explanation: 'A deterministic finite-state parser processes whitespace, optional sign, digits, and 32-bit clamping in O(n) time.',
        dryRun: '"   -42": skip 3 spaces -> sign=-1 -> digits 4,2 -> -42.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const STRINGS_PROBLEMS = buildTopicProblems('strings', 'Strings', 27, SEEDS);
