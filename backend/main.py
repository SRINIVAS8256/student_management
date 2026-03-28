from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from models import (
    Student, Subject, StudentWithSubjects, AdminLogin, 
    Statistics, StudentDetail, PredictionRequest, 
    PredictionResponse, PackagePredictionResponse,
    StudentLogin, StudentPasswordUpdate
)
from database import db
import math

app = FastAPI(title="College AI System", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static admin credentials
ADMIN_NAME = "admin"
ADMIN_PASSWORD = "1234"

@app.post("/admin/login")
async def admin_login(login_data: AdminLogin):
    if login_data.name == ADMIN_NAME and login_data.password == ADMIN_PASSWORD:
        return {"success": True, "message": "Login successful"}
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/student/login")
async def student_login(login_data: StudentLogin):
    try:
        query = "SELECT id, usn, name, department, semester FROM students WHERE UPPER(usn) = UPPER(%s) AND password = %s"
        result = db.execute_query(query, (login_data.usn, login_data.password))
        
        if result:
            student_data = {
                "id": result[0][0],
                "usn": result[0][1],
                "name": result[0][2],
                "department": result[0][3],
                "semester": result[0][4]
            }
            return {"success": True, "student": student_data}
        else:
            raise HTTPException(status_code=401, detail="Invalid USN or password")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Login error: {str(e)}")

@app.put("/student/update-password")
async def update_student_password(password_data: StudentPasswordUpdate):
    try:
        # Check if student exists (case-insensitive)
        check_query = "SELECT id FROM students WHERE UPPER(usn) = UPPER(%s)"
        result = db.execute_query(check_query, (password_data.usn,))
        
        if not result:
            raise HTTPException(status_code=404, detail="Student not found")
        
        # Update password (case-insensitive)
        update_query = "UPDATE students SET password = %s WHERE UPPER(usn) = UPPER(%s)"
        db.execute_query(update_query, (password_data.new_password, password_data.usn))
        
        return {"success": True, "message": "Password updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Password update error: {str(e)}")

@app.post("/add-student")
async def add_student(student_data: dict):
    try:
        # Extract student and subjects from the nested structure
        student_info = student_data.get('student', {})
        subjects_data = student_data.get('subjects', [])
        
        # Insert student
        student_query = """
            INSERT INTO students (usn, name, department, semester)
            VALUES (%s, %s, %s, %s)
        """
        student_id = db.execute_insert(
            student_query,
            (student_info.get('usn'), student_info.get('name'), 
             student_info.get('department'), student_info.get('semester'))
        )
        
        if not student_id:
            raise HTTPException(status_code=400, detail="Failed to add student")
        
        # Insert subjects
        for subject in subjects_data:
            subject_query = """
                INSERT INTO subjects (student_id, subject_name, ia1, ia2, ia3, assignment, attendance)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """
            db.execute_insert(
                subject_query,
                (student_id, subject.get('subject_name'), subject.get('ia1'), subject.get('ia2'), 
                 subject.get('ia3'), subject.get('assignment'), subject.get('attendance'))
            )
        
        return {"success": True, "message": "Student and subjects added successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/statistics", response_model=Statistics)
async def get_statistics():
    try:
        # Total students
        total_students_query = "SELECT COUNT(*) as count FROM students"
        total_students_result = db.execute_query(total_students_query)
        total_students = total_students_result[0]['count'] if total_students_result else 0
        
        # Average attendance
        avg_attendance_query = "SELECT AVG(attendance) as avg_att FROM subjects"
        avg_attendance_result = db.execute_query(avg_attendance_query)
        avg_attendance = avg_attendance_result[0]['avg_att'] if avg_attendance_result else 0
        
        # Low attendance students (<60) - get details
        low_attendance_query = """
            SELECT DISTINCT s.id, s.usn, s.name, s.department, s.semester
            FROM students s 
            JOIN subjects sub ON s.id = sub.student_id 
            WHERE sub.attendance < 60
        """
        low_attendance_result = db.execute_query(low_attendance_query)
        low_attendance_count = len(low_attendance_result) if low_attendance_result else 0
        
        # Low IA students (avg IA < 10) - get details
        low_ia_query = """
            SELECT DISTINCT s.id, s.usn, s.name, s.department, s.semester
            FROM students s 
            JOIN subjects sub ON s.id = sub.student_id 
            GROUP BY s.id 
            HAVING AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) < 10
        """
        low_ia_result = db.execute_query(low_ia_query)
        low_ia_count = len(low_ia_result) if low_ia_result else 0
        
        # Pass percentage (more realistic logic)
        pass_query = """
            SELECT COUNT(DISTINCT s.id) as count 
            FROM students s 
            JOIN subjects sub ON s.id = sub.student_id 
            GROUP BY s.id 
            HAVING AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) >= 10 AND AVG(sub.attendance) >= 60
        """
        pass_result = db.execute_query(pass_query)
        pass_count = len(pass_result) if pass_result else 0
        pass_percentage = (pass_count / total_students * 100) if total_students > 0 else 0
        
        # At risk students
        at_risk_query = """
            SELECT COUNT(DISTINCT s.id) as count 
            FROM students s 
            JOIN subjects sub ON s.id = sub.student_id 
            GROUP BY s.id 
            HAVING AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) < 10 OR AVG(sub.attendance) < 60
        """
        at_risk_result = db.execute_query(at_risk_query)
        at_risk_students = len(at_risk_result) if at_risk_result else 0
        
        # Combine at-risk students and remove duplicates
        all_at_risk = []
        seen_students = set()
        
        # Add low attendance students
        for student in low_attendance_result or []:
            student_key = f"{student['usn']}-{student['name']}"
            if student_key not in seen_students:
                all_at_risk.append({
                    'usn': student['usn'],
                    'name': student['name'],
                    'issue': 'Low Attendance (<60%)',
                    'type': 'attendance'
                })
                seen_students.add(student_key)
        
        # Add low IA students
        for student in low_ia_result or []:
            student_key = f"{student['usn']}-{student['name']}"
            if student_key not in seen_students:
                all_at_risk.append({
                    'usn': student['usn'],
                    'name': student['name'],
                    'issue': 'Low IA Average (<10)',
                    'type': 'ia'
                })
                seen_students.add(student_key)
        
        return Statistics(
            total_students=total_students,
            avg_attendance=round(avg_attendance, 2),
            low_attendance_count=low_attendance_count,
            low_ia_count=low_ia_count,
            pass_percentage=round(pass_percentage, 2),
            at_risk_students=at_risk_students,
            at_risk_details=all_at_risk
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/student/{usn}", response_model=StudentDetail)
async def get_student(usn: str):
    try:
        # Get student details
        student_query = "SELECT * FROM students WHERE usn = %s"
        student_result = db.execute_query(student_query, (usn,))
        
        if not student_result:
            raise HTTPException(status_code=404, detail="Student not found")
        
        student = student_result[0]
        
        # Get subjects
        subjects_query = "SELECT * FROM subjects WHERE student_id = %s"
        subjects_result = db.execute_query(subjects_query, (student['id'],))
        
        subjects = []
        for sub in subjects_result:
            subjects.append(Subject(
                subject_name=sub['subject_name'],
                ia1=sub['ia1'],
                ia2=sub['ia2'],
                ia3=sub['ia3'],
                assignment=sub['assignment'],
                attendance=sub['attendance']
            ))
        
        # Calculate averages
        ia_average = 0
        attendance_average = 0
        if subjects:
            ia_sum = sum([(s.ia1 + s.ia2 + s.ia3) / 3 for s in subjects])
            ia_average = ia_sum / len(subjects)
            
            attendance_sum = sum([s.attendance for s in subjects])
            attendance_average = attendance_sum / len(subjects)
        
        # Determine risk level
        if attendance_average < 50 or ia_average < 8:
            risk_level = "HIGH"
        elif attendance_average < 60 or ia_average < 12:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"
        
        return StudentDetail(
            id=student['id'],
            usn=student['usn'],
            name=student['name'],
            department=student['department'],
            semester=student['semester'],
            subjects=subjects,
            ia_average=round(ia_average, 2),
            attendance_average=round(attendance_average, 2),
            risk_level=risk_level
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict/fail", response_model=PredictionResponse)
async def predict_fail_risk(request: PredictionRequest):
    try:
        student_data = request.student_data
        
        # Extract metrics
        attendance = student_data.get('attendance_average', 0)
        ia_avg = student_data.get('ia_average', 0)
        
        # Risk prediction logic
        if attendance < 50 or ia_avg < 8:
            risk = "HIGH"
            probability = 0.85
        elif attendance < 60 or ia_avg < 12:
            risk = "MEDIUM"
            probability = 0.60
        else:
            risk = "LOW"
            probability = 0.20
        
        return PredictionResponse(
            risk=risk,
            probability=probability
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict/package", response_model=PackagePredictionResponse)
async def predict_package(request: PredictionRequest):
    try:
        student_data = request.student_data
        
        # Extract metrics
        attendance = student_data.get('attendance_average', 0)
        ia_avg = student_data.get('ia_average', 0)
        
        # Package prediction logic
        if ia_avg >= 18 and attendance >= 85:
            package_level = "HIGH"
            probability = 0.90
        elif ia_avg >= 14 and attendance >= 75:
            package_level = "MEDIUM"
            probability = 0.70
        else:
            package_level = "LOW"
            probability = 0.40
        
        return PackagePredictionResponse(
            package_level=package_level,
            probability=probability
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
