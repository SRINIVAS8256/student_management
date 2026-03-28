# College AI System

A comprehensive analytics and prediction system for college student performance with admin-focused dashboard, real-time alerts, and ML-powered predictions.

## 🚀 Features

### Admin Dashboard
- **Statistics Overview**: Real-time metrics with beautiful charts
- **Student Management**: Add students with multiple subjects
- **Student Search**: Quick USN-based student lookup
- **Risk Monitoring**: Automated alerts for at-risk students

### AI Predictions
- **Fail Risk Prediction**: ML-based probability assessment
- **Package Prediction**: Career placement potential analysis
- **Real-time Analytics**: Live performance tracking

### Premium UI/UX
- **Glassmorphism Design**: Modern, premium SaaS aesthetic
- **Responsive Layout**: Works seamlessly on all devices
- **Smooth Animations**: Engaging micro-interactions
- **Dark Theme**: Easy on the eyes with gradient backgrounds

## 🛠 Tech Stack

### Backend
- **FastAPI**: Modern, fast web framework for APIs
- **MySQL**: Reliable database for student data
- **Pydantic**: Data validation and serialization

### Frontend
- **React.js**: Component-based UI framework
- **Recharts**: Beautiful, responsive charts
- **Axios**: HTTP client for API communication
- **CSS3**: Advanced styling with animations

## 📋 Prerequisites

1. **Python 3.8+** - Backend runtime
2. **Node.js 16+** - Frontend development
3. **MySQL Server** - Database
4. **Git** - Version control

## 🗂 Project Structure

```
wind_p/
├── backend/
│   ├── database.py          # Database connection and setup
│   ├── models.py            # Pydantic models
│   ├── main.py              # FastAPI application and routes
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── public/
│   │   └── index.html       # HTML template
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   │   ├── Sidebar.js
│   │   │   ├── StatisticsView.js
│   │   │   ├── AddStudentView.js
│   │   │   └── SearchStudentView.js
│   │   ├── pages/           # Main application pages
│   │   │   ├── Landing.js
│   │   │   ├── AdminLogin.js
│   │   │   ├── AdminDashboard.js
│   │   │   └── StudentView.js
│   │   ├── App.js           # Main App component
│   │   ├── index.js         # React entry point
│   │   └── index.css        # Global styles
│   └── package.json         # Node.js dependencies
└── README.md                # This file
```

## 🚀 Setup Instructions

### 1. Database Setup

Install MySQL and create the database:

```sql
-- Connect to MySQL as root
mysql -u root -p

-- Create database (will be auto-created by the app)
CREATE DATABASE IF NOT EXISTS college_ai;
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
python main.py
```

The backend will be available at `http://localhost:8000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will be available at `http://localhost:3000`

## 🔐 Default Credentials

### Admin Login
- **Username**: `admin`
- **Password**: `1234`

## 📊 Database Schema

### Students Table
```sql
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usn VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester INT NOT NULL
);
```

### Subjects Table
```sql
CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    ia1 INT DEFAULT 0,
    ia2 INT DEFAULT 0,
    ia3 INT DEFAULT 0,
    assignment INT DEFAULT 0,
    attendance INT DEFAULT 0,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
```

## 🎯 API Endpoints

### Authentication
- `POST /admin/login` - Admin authentication

### Student Management
- `POST /add-student` - Add student with subjects
- `GET /student/{usn}` - Get student details by USN

### Analytics
- `GET /statistics` - Get dashboard statistics

### Predictions
- `POST /predict/fail` - Predict fail risk
- `POST /predict/package` - Predict package potential

## 🎨 UI Features

### Glassmorphism Effects
- Backdrop blur for depth
- Semi-transparent elements
- Smooth transitions and hover effects

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Adaptive typography

### Charts & Visualizations
- Interactive bar charts for performance metrics
- Pie charts for risk distribution
- Real-time data updates

## 🔧 Development

### Backend Development
```bash
# Start backend in development mode
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development
```bash
# Start frontend with hot reload
cd frontend
npm start
```

## 📝 Usage Guide

### 1. Admin Login
1. Navigate to `http://localhost:3000`
2. Click "Admin Portal"
3. Enter credentials: `admin` / `1234`

### 2. Adding Students
1. Go to "Add Student" in sidebar
2. Fill student information
3. Add multiple subjects with performance data
4. Click "Add Student"

### 3. Viewing Statistics
1. Click "Statistics" in sidebar
2. View real-time metrics and charts
3. Check alerts for at-risk students

### 4. Searching Students
1. Go to "Search Student"
2. Enter USN (e.g., `4JC21CS001`)
3. View detailed performance dashboard
4. Use AI prediction buttons for insights

## 🤖 ML Predictions

### Fail Risk Algorithm
- **High Risk**: Attendance < 50% OR IA Average < 8
- **Medium Risk**: Attendance < 60% OR IA Average < 12
- **Low Risk**: Good attendance and IA performance

### Package Prediction
- **High Package**: IA ≥ 18 AND Attendance ≥ 85%
- **Medium Package**: IA ≥ 14 AND Attendance ≥ 75%
- **Low Package**: Below medium thresholds

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL server is running
   - Check database credentials in `database.py`

2. **Frontend Not Loading**
   - Verify backend is running on port 8000
   - Check CORS settings in `main.py`

3. **Student Not Found**
   - Verify USN format (uppercase)
   - Check if student exists in database

4. **Charts Not Displaying**
   - Ensure Recharts is installed
   - Check browser console for errors

### Port Conflicts
If ports are in use:
```bash
# Change backend port
uvicorn main:app --port 8001

# Change frontend port
PORT=3001 npm start
```

## 📈 Performance Optimization

### Backend
- Database connection pooling
- Efficient query optimization
- Response caching

### Frontend
- Code splitting
- Lazy loading components
- Optimized re-renders

## 🔒 Security Features

- Input validation and sanitization
- SQL injection prevention
- CORS configuration
- Secure admin authentication

## 🚀 Deployment

### Backend Deployment
```bash
# Install production server
pip install gunicorn

# Start production server
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy build folder to web server
```

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Verify all prerequisites are met
3. Ensure proper database setup
4. Check console logs for errors

---

**Built with ❤️ using React, FastAPI, and MySQL**
