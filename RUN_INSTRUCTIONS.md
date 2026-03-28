# 🚀 How to Run the College AI System

## Step 1: Start MySQL Service

### Windows:
```bash
# Open Command Prompt as Administrator
net start mysql
```

### Mac/Linux:
```bash
# Using Homebrew (Mac)
brew services start mysql

# Using systemd (Linux)
sudo systemctl start mysql
```

## Step 2: Setup Backend

```bash
# Navigate to backend folder
cd c:\Users\Admin\OneDrive\Desktop\wind_p\backend

# Create virtual environment (if not exists)
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
python main.py
```

**The backend will start on: http://localhost:8000**

## Step 3: Setup Frontend (in NEW terminal)

```bash
# Open NEW terminal window
# Navigate to frontend folder
cd c:\Users\Admin\OneDrive\Desktop\wind_p\frontend

# Install dependencies (if not done)
npm install

# Start the frontend server
npm start
```

**The frontend will start on: http://localhost:3000**

## Step 4: Access the Application

1. Open your web browser
2. Go to: **http://localhost:3000**
3. Click "Admin Portal"
4. Login with:
   - Username: `admin`
   - Password: `1234`

## ✅ Verification Checklist

- [ ] MySQL service is running
- [ ] Backend terminal shows "Connected to MySQL database"
- [ ] Backend running on http://localhost:8000
- [ ] Frontend opens in browser at http://localhost:3000
- [ ] Admin login works with admin/1234

## 🎯 Quick Test

1. **Add a Student**:
   - Go to "Add Student" in sidebar
   - Enter: USN: `4JC21CS001`, Name: `John Doe`, Dept: `CS`, Semester: `5`
   - Add a subject: Mathematics with IA scores
   - Click "Add Student"

2. **View Statistics**:
   - Click "Statistics" in sidebar
   - See the dashboard with cards and charts

3. **Search Student**:
   - Go to "Search Student"
   - Enter USN: `4JC21CS001`
   - View detailed student dashboard

## 🆘 Troubleshooting

### MySQL Connection Error
```bash
# Check if MySQL is running
mysql -u root -pseena -e "SHOW DATABASES;"
```

### Port Already in Use
```bash
# Kill processes on ports 3000 and 8000
npx kill-port 3000
npx kill-port 8000
```

### Backend Won't Start
```bash
# Check Python version (needs 3.8+)
python --version

# Reinstall dependencies
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

### Frontend Issues
```bash
# Clean install
cd frontend
rmdir /s node_modules
del package-lock.json
npm install
npm start
```

## 📱 What You'll See

### Landing Page
- Modern glassmorphism design
- Admin portal button
- Feature highlights

### Admin Dashboard
- **Statistics**: Real-time metrics, charts, alerts
- **Add Student**: Form with multiple subjects
- **Search Student**: USN-based lookup

### Student View
- Student details and risk level
- Subject performance table
- Interactive charts
- AI prediction buttons

## 🎉 Success!

Once you see the admin dashboard with statistics, the system is running successfully! You can now:
- Add multiple students
- View analytics
- Search and analyze student performance
- Use AI predictions

**Built with ❤️ using React, FastAPI, and MySQL**
