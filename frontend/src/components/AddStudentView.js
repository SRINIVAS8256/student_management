import React, { useState } from 'react';
import axios from 'axios';
import './AddStudentView.css';

const AddStudentView = () => {
  const [student, setStudent] = useState({
    usn: '',
    name: '',
    department: '',
    semester: ''
  });

  const [subjects, setSubjects] = useState([
    { subject_name: '', ia1: '', ia2: '', ia3: '', assignment: '', attendance: '' }
  ]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleStudentChange = (e) => {
    setStudent({
      ...student,
      [e.target.name]: e.target.value
    });
  };

  const handleSubjectChange = (index, e) => {
    const newSubjects = [...subjects];
    newSubjects[index][e.target.name] = e.target.value;
    setSubjects(newSubjects);
  };

  const addSubjectField = () => {
    setSubjects([...subjects, { subject_name: '', ia1: '', ia2: '', ia3: '', assignment: '', attendance: '' }]);
  };

  const removeSubjectField = (index) => {
    if (subjects.length > 1) {
      const newSubjects = subjects.filter((_, i) => i !== index);
      setSubjects(newSubjects);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const studentData = {
        student: {
          ...student,
          semester: parseInt(student.semester)
        },
        subjects: subjects.map(subject => ({
          ...subject,
          ia1: parseInt(subject.ia1) || 0,
          ia2: parseInt(subject.ia2) || 0,
          ia3: parseInt(subject.ia3) || 0,
          assignment: parseInt(subject.assignment) || 0,
          attendance: parseInt(subject.attendance) || 0
        }))
      };

      const response = await axios.post('http://localhost:8000/add-student', studentData);
      
      if (response.data.success) {
        setMessage('Student and subjects added successfully!');
        // Reset form
        setStudent({ usn: '', name: '', department: '', semester: '' });
        setSubjects([{ subject_name: '', ia1: '', ia2: '', ia3: '', assignment: '', attendance: '' }]);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.detail;
      if (typeof errorMessage === 'string') {
        setMessage(errorMessage);
      } else if (errorMessage && typeof errorMessage === 'object') {
        setMessage(errorMessage.msg || JSON.stringify(errorMessage));
      } else {
        setMessage('Error adding student');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-student-container">
      <h1 className="page-title">➕ Add Student</h1>
      
      <form onSubmit={handleSubmit} className="add-student-form">
        <div className="glass-card student-info-card">
          <h3>Student Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>USN *</label>
              <input
                type="text"
                name="usn"
                value={student.usn}
                onChange={handleStudentChange}
                className="input-field"
                placeholder="Enter USN"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                value={student.name}
                onChange={handleStudentChange}
                className="input-field"
                placeholder="Enter full name"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Department *</label>
              <input
                type="text"
                name="department"
                value={student.department}
                onChange={handleStudentChange}
                className="input-field"
                placeholder="Enter department"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Semester *</label>
              <input
                type="number"
                name="semester"
                value={student.semester}
                onChange={handleStudentChange}
                className="input-field"
                placeholder="Enter semester (1-8)"
                min="1"
                max="8"
                required
              />
            </div>
          </div>
        </div>

        <div className="glass-card subjects-card">
          <div className="subjects-header">
            <h3>Subjects & Performance</h3>
            <button type="button" onClick={addSubjectField} className="add-subject-btn">
              + Add Subject
            </button>
          </div>
          
          {subjects.map((subject, index) => (
            <div key={index} className="subject-row">
              <div className="subject-fields">
                <div className="form-group">
                  <label>Subject Name *</label>
                  <input
                    type="text"
                    name="subject_name"
                    value={subject.subject_name}
                    onChange={(e) => handleSubjectChange(index, e)}
                    className="input-field"
                    placeholder="Subject name"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>IA 1</label>
                  <input
                    type="number"
                    name="ia1"
                    value={subject.ia1}
                    onChange={(e) => handleSubjectChange(index, e)}
                    className="input-field"
                    placeholder="0-20"
                    min="0"
                    max="20"
                  />
                </div>
                
                <div className="form-group">
                  <label>IA 2</label>
                  <input
                    type="number"
                    name="ia2"
                    value={subject.ia2}
                    onChange={(e) => handleSubjectChange(index, e)}
                    className="input-field"
                    placeholder="0-20"
                    min="0"
                    max="20"
                  />
                </div>
                
                <div className="form-group">
                  <label>IA 3</label>
                  <input
                    type="number"
                    name="ia3"
                    value={subject.ia3}
                    onChange={(e) => handleSubjectChange(index, e)}
                    className="input-field"
                    placeholder="0-20"
                    min="0"
                    max="20"
                  />
                </div>
                
                <div className="form-group">
                  <label>Assignment</label>
                  <input
                    type="number"
                    name="assignment"
                    value={subject.assignment}
                    onChange={(e) => handleSubjectChange(index, e)}
                    className="input-field"
                    placeholder="0-10"
                    min="0"
                    max="10"
                  />
                </div>
                
                <div className="form-group">
                  <label>Attendance %</label>
                  <input
                    type="number"
                    name="attendance"
                    value={subject.attendance}
                    onChange={(e) => handleSubjectChange(index, e)}
                    className="input-field"
                    placeholder="0-100"
                    min="0"
                    max="100"
                  />
                </div>
              </div>
              
              {subjects.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSubjectField(index)}
                  className="remove-subject-btn"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {message && (
          <div className={`message ${typeof message === 'string' && message.includes('success') ? 'success' : 'error'}`}>
            {typeof message === 'string' ? message : JSON.stringify(message)}
          </div>
        )}

        <button type="submit" className="gradient-button submit-btn" disabled={loading}>
          {loading ? <span className="loading-spinner"></span> : 'Add Student'}
        </button>
      </form>
    </div>
  );
};

export default AddStudentView;
