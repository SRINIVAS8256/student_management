from pydantic import BaseModel
from typing import List, Optional

class Student(BaseModel):
    usn: str
    name: str
    department: str
    semester: int

class StudentLogin(BaseModel):
    usn: str
    password: str

class StudentPasswordUpdate(BaseModel):
    usn: str
    new_password: str

class Subject(BaseModel):
    subject_name: str
    ia1: int
    ia2: int
    ia3: int
    assignment: int
    attendance: int

class StudentWithSubjects(BaseModel):
    student: Student
    subjects: List[Subject]

class AdminLogin(BaseModel):
    name: str
    password: str

class Statistics(BaseModel):
    total_students: int
    avg_attendance: float
    low_attendance_count: int
    low_ia_count: int
    pass_percentage: float
    at_risk_students: int
    at_risk_details: List[dict] = []

class StudentDetail(BaseModel):
    id: int
    usn: str
    name: str
    department: str
    semester: int
    subjects: List[Subject]
    ia_average: float
    attendance_average: float
    risk_level: str

class PredictionRequest(BaseModel):
    student_data: dict

class PredictionResponse(BaseModel):
    risk: str
    probability: float

class PackagePredictionResponse(BaseModel):
    package_level: str
    probability: float
