import subprocess
import tempfile
import os
import time
from celery import Celery
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal
from app.models import Submission, TestCase, Problem, User
from app.crud import SubmissionCRUD

# Initialize Celery
celery_app = Celery(
    "leetcode_clone",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND
)

@celery_app.task
def execute_code_task(submission_id: int):
    """Выполнение кода и проверка тестовых случаев"""
    db = SessionLocal()
    try:
        submission = db.query(Submission).filter(Submission.id == submission_id).first()
        if not submission:
            return {"error": "Submission not found"}
        
        problem = db.query(Problem).filter(Problem.id == submission.problem_id).first()
        if not problem:
            return {"error": "Problem not found"}
        
        test_cases = db.query(TestCase).filter(TestCase.problem_id == problem.id).all()
        
        # Выполняем код для каждого тестового случая
        results = []
        all_passed = True
        total_execution_time = 0
        max_memory_used = 0
        
        for test_case in test_cases:
            result = execute_test_case(
                submission.code,
                submission.language,
                test_case.input_data,
                test_case.expected_output,
                problem.time_limit,
                problem.memory_limit
            )
            
            results.append(result)
            total_execution_time += result.get("execution_time", 0)
            max_memory_used = max(max_memory_used, result.get("memory_used", 0))
            
            if result["status"] != "accepted":
                all_passed = False
        
        # Обновляем статус отправки
        final_status = "accepted" if all_passed else "wrong_answer"
        SubmissionCRUD.update_submission_status(
            db, submission_id, final_status, total_execution_time, max_memory_used
        )
        
        # Если решение принято, добавляем задачу в список решенных пользователем
        if all_passed:
            user = db.query(User).filter(User.id == submission.user_id).first()
            if problem not in user.solved_problems:
                user.solved_problems.append(problem)
                db.commit()
        
        return {
            "submission_id": submission_id,
            "status": final_status,
            "execution_time": total_execution_time,
            "memory_used": max_memory_used,
            "test_results": results
        }
        
    except Exception as e:
        # Обновляем статус на ошибку
        SubmissionCRUD.update_submission_status(db, submission_id, "error")
        return {"error": str(e)}
    finally:
        db.close()

def execute_test_case(code: str, language: str, input_data: str, expected_output: str, time_limit: int, memory_limit: int):
    """Выполнение одного тестового случая"""
    try:
        if language == "python":
            return execute_python_code(code, input_data, expected_output, time_limit, memory_limit)
        elif language == "javascript":
            return execute_javascript_code(code, input_data, expected_output, time_limit, memory_limit)
        elif language == "java":
            return execute_java_code(code, input_data, expected_output, time_limit, memory_limit)
        elif language == "cpp":
            return execute_cpp_code(code, input_data, expected_output, time_limit, memory_limit)
        else:
            return {"status": "unsupported_language", "error": f"Language {language} not supported"}
    except Exception as e:
        return {"status": "error", "error": str(e)}

def execute_python_code(code: str, input_data: str, expected_output: str, time_limit: int, memory_limit: int):
    """Выполнение Python кода"""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
        f.write(code)
        f.flush()
        
        try:
            start_time = time.time()
            result = subprocess.run(
                ['python', f.name],
                input=input_data,
                text=True,
                capture_output=True,
                timeout=time_limit / 1000,  # Convert to seconds
                cwd=tempfile.gettempdir()
            )
            execution_time = int((time.time() - start_time) * 1000)  # Convert to milliseconds
            
            actual_output = result.stdout.strip()
            
            if result.returncode != 0:
                return {
                    "status": "runtime_error",
                    "error": result.stderr,
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            
            if actual_output == expected_output.strip():
                return {
                    "status": "accepted",
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            else:
                return {
                    "status": "wrong_answer",
                    "expected": expected_output,
                    "actual": actual_output,
                    "execution_time": execution_time,
                    "memory_used": 0
                }
                
        except subprocess.TimeoutExpired:
            return {
                "status": "time_limit_exceeded",
                "execution_time": time_limit,
                "memory_used": 0
            }
        finally:
            os.unlink(f.name)

def execute_javascript_code(code: str, input_data: str, expected_output: str, time_limit: int, memory_limit: int):
    """Выполнение JavaScript кода"""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.js', delete=False) as f:
        f.write(code)
        f.flush()
        
        try:
            start_time = time.time()
            result = subprocess.run(
                ['node', f.name],
                input=input_data,
                text=True,
                capture_output=True,
                timeout=time_limit / 1000,
                cwd=tempfile.gettempdir()
            )
            execution_time = int((time.time() - start_time) * 1000)
            
            actual_output = result.stdout.strip()
            
            if result.returncode != 0:
                return {
                    "status": "runtime_error",
                    "error": result.stderr,
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            
            if actual_output == expected_output.strip():
                return {
                    "status": "accepted",
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            else:
                return {
                    "status": "wrong_answer",
                    "expected": expected_output,
                    "actual": actual_output,
                    "execution_time": execution_time,
                    "memory_used": 0
                }
                
        except subprocess.TimeoutExpired:
            return {
                "status": "time_limit_exceeded",
                "execution_time": time_limit,
                "memory_used": 0
            }
        finally:
            os.unlink(f.name)

def execute_java_code(code: str, input_data: str, expected_output: str, time_limit: int, memory_limit: int):
    """Выполнение Java кода"""
    # Создаем временный файл с классом
    class_name = "Solution"
    with tempfile.NamedTemporaryFile(mode='w', suffix='.java', delete=False) as f:
        f.write(code)
        f.flush()
        
        try:
            # Компилируем Java код
            compile_result = subprocess.run(
                ['javac', f.name],
                capture_output=True,
                timeout=10,
                cwd=tempfile.gettempdir()
            )
            
            if compile_result.returncode != 0:
                return {
                    "status": "compilation_error",
                    "error": compile_result.stderr.decode(),
                    "execution_time": 0,
                    "memory_used": 0
                }
            
            # Выполняем скомпилированный код
            start_time = time.time()
            result = subprocess.run(
                ['java', '-cp', tempfile.gettempdir(), class_name],
                input=input_data,
                text=True,
                capture_output=True,
                timeout=time_limit / 1000,
                cwd=tempfile.gettempdir()
            )
            execution_time = int((time.time() - start_time) * 1000)
            
            actual_output = result.stdout.strip()
            
            if result.returncode != 0:
                return {
                    "status": "runtime_error",
                    "error": result.stderr.decode(),
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            
            if actual_output == expected_output.strip():
                return {
                    "status": "accepted",
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            else:
                return {
                    "status": "wrong_answer",
                    "expected": expected_output,
                    "actual": actual_output,
                    "execution_time": execution_time,
                    "memory_used": 0
                }
                
        except subprocess.TimeoutExpired:
            return {
                "status": "time_limit_exceeded",
                "execution_time": time_limit,
                "memory_used": 0
            }
        finally:
            os.unlink(f.name)
            # Удаляем скомпилированный .class файл
            class_file = f.name.replace('.java', '.class')
            if os.path.exists(class_file):
                os.unlink(class_file)

def execute_cpp_code(code: str, input_data: str, expected_output: str, time_limit: int, memory_limit: int):
    """Выполнение C++ кода"""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.cpp', delete=False) as f:
        f.write(code)
        f.flush()
        
        executable_path = f.name.replace('.cpp', '.exe' if os.name == 'nt' else '')
        
        try:
            # Компилируем C++ код
            compile_result = subprocess.run(
                ['g++', '-o', executable_path, f.name],
                capture_output=True,
                timeout=10,
                cwd=tempfile.gettempdir()
            )
            
            if compile_result.returncode != 0:
                return {
                    "status": "compilation_error",
                    "error": compile_result.stderr.decode(),
                    "execution_time": 0,
                    "memory_used": 0
                }
            
            # Выполняем скомпилированный код
            start_time = time.time()
            result = subprocess.run(
                [executable_path],
                input=input_data,
                text=True,
                capture_output=True,
                timeout=time_limit / 1000,
                cwd=tempfile.gettempdir()
            )
            execution_time = int((time.time() - start_time) * 1000)
            
            actual_output = result.stdout.strip()
            
            if result.returncode != 0:
                return {
                    "status": "runtime_error",
                    "error": result.stderr.decode(),
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            
            if actual_output == expected_output.strip():
                return {
                    "status": "accepted",
                    "execution_time": execution_time,
                    "memory_used": 0
                }
            else:
                return {
                    "status": "wrong_answer",
                    "expected": expected_output,
                    "actual": actual_output,
                    "execution_time": execution_time,
                    "memory_used": 0
                }
                
        except subprocess.TimeoutExpired:
            return {
                "status": "time_limit_exceeded",
                "execution_time": time_limit,
                "memory_used": 0
            }
        finally:
            os.unlink(f.name)
            if os.path.exists(executable_path):
                os.unlink(executable_path)
