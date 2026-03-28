# Quick Setup Guide

## 🚀 One-Click Setup

### Prerequisites Check
- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed  
- [ ] MySQL Server running
- [ ] Git installed

### Step 1: Database Setup
```bash
# Start MySQL service (Windows)
net start mysql

# OR (Mac/Linux)
brew services start mysql
# OR
sudo systemctl start mysql
```

### Step 2: Backend Setup
```bash
# Open terminal in project root
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start backend (auto-creates database)
python main.py
```

### Step 3: Frontend Setup
```bash
# Open NEW terminal in project root
cd frontend

# Install dependencies
npm install

# Start frontend
npm start
```

### Step 4: Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Admin Login: `admin` / `1234`

## ✅ Verification

1. **Backend Check**: Visit http://localhost:8000/docs
2. **Frontend Check**: Visit http://localhost:3000
3. **Add Test Student**: Use admin panel to add sample data
4. **View Statistics**: Check dashboard for analytics

## 🆘 Common Issues

### MySQL Connection Failed
```bash
# Reset MySQL root password
mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY '';
```

### Port Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000

# Kill process on port 8000
npx kill-port 8000
```

### Node Modules Issues
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Quick Test

1. Login as admin (admin/1234)
2. Add a student with sample data
3. View statistics dashboard
4. Search for the student
5. Try AI predictions

**System Ready! 🎉**
