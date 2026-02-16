const compilerController = require('./src/controllers/compilerController');

// Mock Request and Response
const req = {
    body: {
        language: 'cpp',
        source: `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::map<int, int> m;
        for (int i = 0; i < nums.size(); i++) {
            if (m.count(target - nums[i])) {
                return {m[target - nums[i]], i};
            }
            m[nums[i]] = i;
        }
        return {};
    }
};
`,
        testCases: [
            { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
            { input: [[3, 2, 4], 6], expected: [1, 2] }
        ]
    }
};

const res = {
    json: (data) => {
        console.log("Response JSON:", JSON.stringify(data, null, 2));
    },
    status: (code) => {
        console.log("Response Status:", code);
        return res; // chainable
    }
};

// Run
(async () => {
    try {
        console.log("Running C++ Test...");
        await compilerController.executeCode(req, res);
    } catch (e) {
        console.error("Test Error:", e);
    }
})();
