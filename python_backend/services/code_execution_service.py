import subprocess
import os
import uuid
import time

TEMP_DIR = "temp_code"
os.makedirs(TEMP_DIR, exist_ok=True)

def execute_code(language, code, test_cases):
    """
    Executes code against test cases.
    language: "python", "cpp", "java", "javascript"
    test_cases: [{"input": "...", "output": "..."}]
    """
    results = []
    passed_count = 0
    
    filename = str(uuid.uuid4())
    
    try:
        # 1. Write Code to File
        filepath, execution_cmd = prepare_execution_env(language, code, filename)
        
        # 2. Compile (if needed)
        if language == "cpp":
            compile_cmd = ["g++", filepath, "-o", f"{TEMP_DIR}/{filename}.exe"]
            subprocess.check_output(compile_cmd, stderr=subprocess.STDOUT)
            execution_cmd = [f"{TEMP_DIR}/{filename}.exe"]
        elif language == "java":
            # Java needs class name to match file. Heuristic: replace "public class X" with "public class Main" or use a wrapper
            # For simplicity, we assume user writes "class Solution" or similar and we wrap it or just run it.
            # Actually, standardizing to "Main" is best.
            pass 

        # 3. Run against Test Cases
        for tc in test_cases:
            inp = tc.get("input", "")
            expected = tc.get("output", "").strip()
            
            try:
                start_time = time.time()
                process = subprocess.Popen(
                    execution_cmd,
                    stdin=subprocess.PIPE,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True
                )
                stdout, stderr = process.communicate(input=inp, timeout=2) # 2s timeout
                end_time = time.time()
                
                actual = stdout.strip()
                
                is_passed = (actual == expected)
                if is_passed: 
                    passed_count += 1
                
                results.append({
                    "input": inp,
                    "expected": expected,
                    "actual": actual,
                    "error": stderr,
                    "passed": is_passed,
                    "time": round((end_time - start_time) * 1000, 2)
                })

            except subprocess.TimeoutExpired:
                 results.append({
                    "input": inp,
                    "passed": False,
                    "error": "Time Limit Exceeded"
                })
            except Exception as e:
                 results.append({
                    "input": inp,
                    "passed": False,
                    "error": str(e)
                })

    except subprocess.CalledProcessError as e:
        return {"error": f"Compilation Error: {e.output.decode()}", "success": False}
    except Exception as e:
        return {"error": str(e), "success": False}
    finally:
        # Cleanup
        cleanup(filename)

    score = (passed_count / len(test_cases)) * 100 if test_cases else 0
    return {
        "success": True,
        "results": results,
        "score": score,
        "total": len(test_cases),
        "passed": passed_count
    }

def prepare_execution_env(language, code, filename):
    if language == "python":
        filepath = f"{TEMP_DIR}/{filename}.py"
        with open(filepath, "w") as f:
            f.write(code)
        return filepath, ["python", filepath]
    
    elif language == "cpp":
        filepath = f"{TEMP_DIR}/{filename}.cpp"
        with open(filepath, "w") as f:
            f.write(code)
        # compile command handled in main loop
        return filepath, None
        
    elif language == "javascript":
        filepath = f"{TEMP_DIR}/{filename}.js"
        with open(filepath, "w") as f:
            f.write(code)
        return filepath, ["node", filepath]
    
    else:
        raise Exception("Unsupported language")

def cleanup(filename):
    for ext in [".py", ".cpp", ".js", ".exe", ""]:
        f = f"{TEMP_DIR}/{filename}{ext}"
        if os.path.exists(f):
            os.remove(f)
