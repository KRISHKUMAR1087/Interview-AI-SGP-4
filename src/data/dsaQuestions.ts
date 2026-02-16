export interface Example {
    input: string;
    output: string;
    explanation?: string;
}

export interface TestCase {
    input: any[];
    expected: any;
}

export interface Question {
    id: number;
    title: string;
    difficulty: "Easy" | "Medium" | "Hard";
    description: string;
    examples: Example[];   // ❗ REQUIRED
    constraints: string[];
    testCases?: TestCase[];
}


export const dsaQuestions: Question[] = [
    {
        id: 1,
        title: "1. Two Sum",
        difficulty: "Easy",
        description:
            "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        examples: [
            { input: "nums=[2,7,11,15], target=9", output: "[0,1]" },
            { input: "nums=[3,2,4], target=6", output: "[1,2]" }
        ],
        constraints: ["2 <= nums.length <= 10^4"],
        testCases: [
            { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
            { input: [[3, 2, 4], 6], expected: [1, 2] },
            { input: [[3, 3], 6], expected: [0, 1] }
        ]
    },

    {
        id: 2,
        title: "2. Reverse Array",
        difficulty: "Easy",
        description: "Reverse the elements of an array.",
        examples: [
            { input: "[1,2,3,4]", output: "[4,3,2,1]" }
        ],
        constraints: ["1 <= nums.length <= 10^5"],
        testCases: [
            { input: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] },
            { input: [[10, 20]], expected: [20, 10] },
            { input: [[5]], expected: [5] }
        ]
    },

    {
        id: 3,
        title: "3. Maximum Element",
        difficulty: "Easy",
        description: "Find the maximum element in the array.",
        examples: [{ input: "[1,5,3,9,2]", output: "9" }],
        constraints: ["1 <= nums.length <= 10^5"],
        testCases: [
            { input: [[1, 5, 3, 9, 2]], expected: 9 },
            { input: [[-1, -5, -3]], expected: -1 },
            { input: [[100]], expected: 100 }
        ]
    },

    {
        id: 4,
        title: "4. Palindrome String",
        difficulty: "Easy",
        description: "Check if a string is palindrome.",
        examples: [{ input: "madam", output: "true" }],
        constraints: ["1 <= s.length <= 10^5"],
        testCases: [
            { input: ["madam"], expected: true },
            { input: ["hello"], expected: false },
            { input: ["a"], expected: true }
        ]
    },

    {
        id: 5,
        title: "5. Fibonacci Number",
        difficulty: "Easy",
        description: "Find nth Fibonacci number.",
        constraints: ["0 <= n <= 30"],
        examples: [{ input: "n=5", output: "5" }],
        testCases: [
            { input: [0], expected: 0 },
            { input: [1], expected: 1 },
            { input: [5], expected: 5 },
            { input: [7], expected: 13 }
        ]
    },

    {
        id: 6,
        title: "6. Valid Parentheses",
        difficulty: "Easy",
        description: "Check if parentheses are valid.",
        constraints: ["1 <= s.length <= 10^4"],
        examples: [{ input: "()[]{}", output: "true" }],
        testCases: [
            { input: ["()"], expected: true },
            { input: ["()[]{}"], expected: true },
            { input: ["(]"], expected: false },
            { input: ["([)]"], expected: false }
        ]
    },

    {
        id: 7,
        title: "7. Remove Duplicates (Sorted Array)",
        difficulty: "Easy",
        description: "Remove duplicates in-place and return new length.",
        constraints: ["1 <= nums.length <= 3*10^4"],
        examples: [{ input: "[1,1,2]", output: "2" }],
        testCases: [
            { input: [[1, 1, 2]], expected: 2 },
            { input: [[0, 0, 1, 1, 2]], expected: 3 },
            { input: [[1]], expected: 1 }
        ]
    },

    {
        id: 8,
        title: "8. Merge Sorted Arrays",
        difficulty: "Easy",
        description: "Merge two sorted arrays.",
        constraints: ["1 <= total length <= 10^5"],
        examples: [{ input: "[1,3,5] & [2,4,6]", output: "[1,2,3,4,5,6]" }],
        testCases: [
            { input: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
            { input: [[], [1]], expected: [1] },
            { input: [[1], []], expected: [1] }
        ]
    },

    {
        id: 9,
        title: "9. Binary Search",
        difficulty: "Easy",
        description: "Find target index using binary search.",
        examples: [
            { input: "nums=[1,3,5,7], target=5", output: "2" },
            { input: "nums=[1,3,5,7], target=4", output: "-1" }
        ],
        constraints: ["1 <= nums.length <= 10^4"],
        testCases: [
            { input: [[1, 3, 5, 7], 5], expected: 2 },
            { input: [[1, 3, 5, 7], 4], expected: -1 }
        ]
    },

    {
        id: 10,
        title: "10. Move Zeroes",
        difficulty: "Easy",
        description: "Move all zeroes to the end.",
        examples: [
            { input: "nums=[0,1,0,3,12]", output: "[1,3,12,0,0]" },
            { input: "nums=[0,0,1]", output: "[1,0,0]" }
        ],
        constraints: ["1 <= nums.length <= 10^4"],
        testCases: [
            { input: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
            { input: [[0, 0, 1]], expected: [1, 0, 0] }
        ]
    },

    {
        id: 11,
        title: "11. Missing Number",
        difficulty: "Easy",
        description: "Find missing number from 0 to n.",
        examples: [
            { input: "nums=[3,0,1]", output: "2" },
            { input: "nums=[0,1]", output: "2" }
        ],
        constraints: ["1 <= nums.length <= 10^4"],
        testCases: [
            { input: [[3, 0, 1]], expected: 2 },
            { input: [[0, 1]], expected: 2 }
        ]
    },

    {
        id: 12,
        title: "12. Single Number",
        difficulty: "Easy",
        description: "Find element that appears once.",
        examples: [
            { input: "nums=[2,2,1]", output: "1" },
            { input: "nums=[4,1,2,1,2]", output: "4" }
        ],
        constraints: ["1 <= nums.length <= 3*10^4"],
        testCases: [
            { input: [[2, 2, 1]], expected: 1 },
            { input: [[4, 1, 2, 1, 2]], expected: 4 }
        ]
    },

    {
        id: 13,
        title: "13. Reverse String",
        difficulty: "Easy",
        description: "Reverse a string.",
        examples: [
            { input: 's="hello"', output: '"olleh"' },
            { input: 's="abcd"', output: '"dcba"' }
        ],
        constraints: ["1 <= s.length <= 10^5"],
        testCases: [
            { input: ["hello"], expected: "olleh" },
            { input: ["abcd"], expected: "dcba" }
        ]
    },

    {
        id: 14,
        title: "14. Anagram Check",
        difficulty: "Easy",
        description: "Check if two strings are anagrams.",
        examples: [
            { input: 's="anagram", t="nagaram"', output: "true" },
            { input: 's="rat", t="car"', output: "false" }
        ],
        constraints: ["1 <= s.length <= 10^5"],
        testCases: [
            { input: ["anagram", "nagaram"], expected: true },
            { input: ["rat", "car"], expected: false }
        ]
    },

    {
        id: 15,
        title: "15. First Unique Character",
        difficulty: "Easy",
        description: "Find first non-repeating character index.",
        examples: [
            { input: 's="leetcode"', output: "0" },
            { input: 's="aabb"', output: "-1" }
        ],
        constraints: ["1 <= s.length <= 10^5"],
        testCases: [
            { input: ["leetcode"], expected: 0 },
            { input: ["aabb"], expected: -1 }
        ]
    },

    {
        id: 16,
        title: "16. Longest Substring Without Repeating Characters",
        difficulty: "Medium",
        description: "Find the length of the longest substring without repeating characters.",
        examples: [
            { input: 's = "abcabcbb"', output: "3" },
            { input: 's = "bbbbb"', output: "1" }
        ],
        constraints: ["1 <= s.length <= 5*10^4"],
        testCases: [
            { input: ["abcabcbb"], expected: 3 },
            { input: ["bbbbb"], expected: 1 },
            { input: ["pwwkew"], expected: 3 },
            { input: [""], expected: 0 }
        ]
    },

    {
        id: 17,
        title: "17. Container With Most Water",
        difficulty: "Medium",
        description: "Find two lines that together with the x-axis form a container holding the most water.",
        examples: [
            { input: "[1,8,6,2,5,4,8,3,7]", output: "49" }
        ],
        constraints: ["2 <= height.length <= 10^5"],
        testCases: [
            { input: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
            { input: [[1, 1]], expected: 1 },
            { input: [[4, 3, 2, 1, 4]], expected: 16 }
        ]
    },

    {
        id: 18,
        title: "18. Product of Array Except Self",
        difficulty: "Medium",
        description: "Return an array where each element is the product of all other elements.",
        examples: [
            { input: "[1,2,3,4]", output: "[24,12,8,6]" }
        ],
        constraints: ["2 <= nums.length <= 10^5"],
        testCases: [
            { input: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
            { input: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] }
        ]
    },

    {
        id: 19,
        title: "19. Merge Intervals",
        difficulty: "Medium",
        description: "Merge all overlapping intervals.",
        examples: [
            { input: "[[1,3],[2,6],[8,10]]", output: "[[1,6],[8,10]]" }
        ],
        constraints: ["1 <= intervals.length <= 10^4"],
        testCases: [
            { input: [[[1, 3], [2, 6], [8, 10]]], expected: [[1, 6], [8, 10]] },
            { input: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
            { input: [[[1, 4]]], expected: [[1, 4]] }
        ]
    },

    {
        id: 20,
        title: "20. Subarray Sum Equals K",
        difficulty: "Medium",
        description: "Return the total number of continuous subarrays whose sum equals k.",
        examples: [
            { input: "nums=[1,1,1], k=2", output: "2" }
        ],
        constraints: ["1 <= nums.length <= 2*10^4"],
        testCases: [
            { input: [[1, 1, 1], 2], expected: 2 },
            { input: [[1, 2, 3], 3], expected: 2 },
            { input: [[1], 1], expected: 1 }
        ]
    },

    {
        id: 21,
        title: "21. Trapping Rain Water",
        difficulty: "Hard",
        description: "Calculate how much rain water can be trapped.",
        examples: [
            { input: "[0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" }
        ],
        constraints: ["1 <= height.length <= 10^5"],
        testCases: [
            { input: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
            { input: [[4, 2, 0, 3, 2, 5]], expected: 9 }
        ]
    },

    {
        id: 22,
        title: "22. Median of Two Sorted Arrays",
        difficulty: "Hard",
        description: "Find the median of two sorted arrays.",
        examples: [
            { input: "[1,3] & [2]", output: "2" }
        ],
        constraints: ["0 <= total length <= 2000"],
        testCases: [
            { input: [[1, 3], [2]], expected: 2 },
            { input: [[1, 2], [3, 4]], expected: 2.5 },
            { input: [[], [1]], expected: 1 }
        ]
    },

    {
        id: 23,
        title: "23. Longest Valid Parentheses",
        difficulty: "Hard",
        description: "Find the length of the longest valid parentheses substring.",
        examples: [
            { input: '"(()"', output: "2" }
        ],
        constraints: ["0 <= s.length <= 3*10^4"],
        testCases: [
            { input: ["(()"], expected: 2 },
            { input: [")()())"], expected: 4 },
            { input: [""], expected: 0 }
        ]
    },

    {
        id: 24,
        title: "24. Word Ladder",
        difficulty: "Hard",
        description: "Return the length of the shortest transformation sequence.",
        examples: [
            { input: 'begin="hit", end="cog"', output: "5" }
        ],
        constraints: ["1 <= wordList.length <= 5000"],
        testCases: [
            { input: ["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], expected: 5 },
            { input: ["hit", "cog", ["hot", "dot", "dog", "lot", "log"]], expected: 0 }
        ]
    },

    {
        id: 25,
        title: "25. N Queens",
        difficulty: "Hard",
        description: "Return the number of distinct solutions to the N-Queens problem.",
        examples: [
            { input: "n=4", output: "2" }
        ],
        constraints: ["1 <= n <= 9"],
        testCases: [
            { input: [4], expected: 2 },
            { input: [1], expected: 1 },
            { input: [5], expected: 10 }
        ]
    }

];

// Generate remaining 25 questions to reach 50
for (let i = 26; i <= 50; i++) {
    const diff = i <= 35 ? "Medium" : "Hard";
    dsaQuestions.push({
        id: i,
        title: `${i}. Mock DSA Problem ${i}`,
        difficulty: diff,
        description: `This is a placeholder for ${diff} problem #${i}. In a production environment, this would be a real DSA problem.`,
        examples: [
            { input: "input=...", output: "output=..." },
        ],
        constraints: ["1 <= n <= 1000"],
        testCases: []
    });
}
