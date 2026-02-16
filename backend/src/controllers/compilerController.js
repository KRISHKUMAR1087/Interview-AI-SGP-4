// Helper to determine C++ type
const getCppType = (val) => {
    if (Array.isArray(val)) {
        if (val.length === 0) return 'std::vector<int>'; // Default to int vector if empty
        return `std::vector<${getCppType(val[0])}>`; // Recursive type check
    }
    if (typeof val === 'number') {
        return Number.isInteger(val) ? 'int' : 'double';
    }
    if (typeof val === 'boolean') return 'bool';
    if (typeof val === 'string') return 'std::string';
    return 'auto';
};

// Helper to format C++ value
const formatCppValue = (val) => {
    if (Array.isArray(val)) {
        return `{${val.map(formatCppValue).join(', ')}}`;
    }
    if (typeof val === 'string') return `"${val}"`;
    if (typeof val === 'boolean') return val ? 'true' : 'false';
    return val;
};

exports.executeCode = async (req, res) => {
  const { language, source, testCases, version = '*' } = req.body;

  if (!language || !source) {
    return res.status(400).json({ 
        success: false, 
        message: 'Language and source code are required' 
    });
  }

  // Map frontend languages to Piston API Runtimes
  const pistonRuntimes = {
    javascript: { language: 'javascript', version: '18.15.0' },
    python: { language: 'python', version: '3.10.0' },
    java: { language: 'java', version: '15.0.2' }, 
    cpp: { language: 'c++', version: '10.2.0' },
    c: { language: 'c', version: '10.2.0' },
    go: { language: 'go', version: '1.16.2' },
  };

  const runtime = pistonRuntimes[language] || { language, version };
  let finalSource = source;

  // TEST RUNNER INJECTION
  if (testCases && Array.isArray(testCases) && testCases.length > 0) {
      if (language === 'javascript') {
        const testRunner = `
const testCases = ${JSON.stringify(testCases)};
const results = [];
let passed = 0;

try {
  testCases.forEach((tc, idx) => {
    try {
      const result = solution(...tc.input);
      const isCorrect = JSON.stringify(result) === JSON.stringify(tc.expected);
      if (isCorrect) passed++;
      results.push({
        input: tc.input,
        expected: tc.expected,
        actual: result,
        passed: isCorrect
      });
    } catch (e) {
      results.push({
        input: tc.input,
        expected: tc.expected,
        error: e.message,
        passed: false
      });
    }
  });
  console.log(JSON.stringify({ results, passed, total: testCases.length }));
} catch (e) {
  console.log(JSON.stringify({ error: e.message }));
}
`;
        finalSource = source + "\n" + testRunner;

      } else if (language === 'python') {
          const testRunner = `
import json
import traceback

test_cases = ${JSON.stringify(testCases)}
results = []
passed_count = 0

try:
    s = Solution()
    method_name = [m for m in dir(s) if callable(getattr(s, m)) and not m.startswith("__")][0]
    func = getattr(s, method_name)

    for tc in test_cases:
        try:
            inp = tc['input']
            res = func(*inp)
            expected = tc['expected']
            
            # Simple equality check can be improved for custom objects
            is_correct = (res == expected)
            if is_correct:
                passed_count += 1
            
            results.append({
                "input": inp,
                "expected": expected,
                "actual": res,
                "passed": is_correct
            })
        except Exception as e:
            results.append({
                "input": tc['input'],
                "expected": tc['expected'],
                "error": str(e),
                "passed": False
            })

    print(json.dumps({"results": results, "passed": passed_count, "total": len(test_cases)}))

except Exception as e:
    print(json.dumps({"error": str(e), "trace": traceback.format_exc()}))
`;
          finalSource = source + "\n" + testRunner;
      } else if (language === 'cpp') {
            // Find method name in class Solution
            const methodMatch = source.match(/public:\s*(?:[\w<>:]+\s+)?(\w+)\s*\(/);
            const methodName = methodMatch ? methodMatch[1] : 'solution';

            let mainBody = `
    Solution s;
    std::vector<TestCaseResult> results;
    int passed = 0;
            `;

            testCases.forEach((tc, idx) => {
                const inputDecls = tc.input.map((arg, i) => {
                    const type = getCppType(arg);
                    const val = formatCppValue(arg);
                    return `${type} arg_${idx}_${i} = ${val};`;
                }).join('\n        ');

                const callArgs = tc.input.map((_, i) => `arg_${idx}_${i}`).join(', ');
                const expectedVal = formatCppValue(tc.expected);
                const expectedType = getCppType(tc.expected);

                mainBody += `
    {
        ${inputDecls}
        ${expectedType} expected = ${expectedVal};
        try {
            auto result = s.${methodName}(${callArgs});
            bool isCorrect = (result == expected);
            if (isCorrect) passed++;
            
            results.push_back({
                "${JSON.stringify(tc.input).replace(/"/g, '\\"')}", 
                "${JSON.stringify(tc.expected).replace(/"/g, '\\"')}", 
                result_to_string(result), 
                isCorrect
            });
        } catch (...) {
            results.push_back({
                "${JSON.stringify(tc.input).replace(/"/g, '\\"')}", 
                "${JSON.stringify(tc.expected).replace(/"/g, '\\"')}", 
                "Error", 
                false
            });
        }
    }
                `;
            });

            // Add includes and helper structs/functions
            const cppRunner = `
#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <sstream>

// Helper to stringify results for JSON output
template<typename T>
std::string result_to_string(const T& t) {
    std::stringstream ss;
    ss << t;
    return ss.str();
}

// Specialization for vector - simple comma separated
template<typename T>
std::string result_to_string(const std::vector<T>& v) {
    std::stringstream ss;
    ss << "[";
    for(size_t i=0; i<v.size(); ++i) {
        ss << v[i];
        if(i < v.size()-1) ss << ",";
    }
    ss << "]";
    return ss.str();
}

// Specialization for bool
std::string result_to_string(bool b) {
    return b ? "true" : "false";
}

struct TestCaseResult {
    std::string input;
    std::string expected;
    std::string actual;
    bool passed;
};

int main() {
${mainBody}

    // Output JSON manually
    std::cout << "{ \\"passed\\": " << passed << ", \\"total\\": " << ${testCases.length} << ", \\"results\\": [";
    for(size_t i=0; i<results.size(); ++i) {
        std::cout << "{ \\"input\\": " << results[i].input 
                  << ", \\"expected\\": " << results[i].expected 
                  << ", \\"actual\\": \\"" << results[i].actual << "\\""
                  << ", \\"passed\\": " << (results[i].passed ? "true" : "false")
                  << " }";
        if(i < results.size()-1) std::cout << ",";
    }
    std::cout << "] }" << std::endl;
    
    return 0;
}
`;
          // We must prepend includes if they are not present, but user source might have them.
          // Safer to put user source AFTER includes but BEFORE main.
          // And user source contains 'class Solution'.
          
          finalSource = `
#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <sstream>
#include <map>
#include <unordered_map>
#include <set>
#include <unordered_set>

${source}

${cppRunner}
`;
      }
      
  }

  try {
    const response = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [
          {
            content: finalSource,
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Execution failed');
    }

    // Parse the output if we ran test cases
    let finalOutput = data.run;
    if (testCases && (language === 'javascript' || language === 'python' || language === 'cpp')) {
      try {
        // Attempt to find the JSON result in the output. 
        const lines = data.run.stdout.split('\n');
        let jsonResult = null;
        
        // iterate backwards to find the result object likely printed last
        for (let i = lines.length - 1; i >= 0; i--) {
            const line = lines[i].trim();
            if (line.startsWith('{') && line.includes('"results"')) {
                try {
                    jsonResult = JSON.parse(line);
                    break;
                } catch (e) { /* continue */ }
            }
        }

        if (jsonResult) {
           res.json({ success: true, testResults: jsonResult, output: data.run });
           return;
        } 
      } catch (e) {
        console.error("Output parsing error:", e);
      }
    }

    res.json({ 
        success: true, 
        output: data.run 
    });

  } catch (error) {
    console.error('Compiler Error:', error.message);
    res.status(500).json({ 
        success: false, 
        message: 'Failed to execute code' 
    });
  }
};
