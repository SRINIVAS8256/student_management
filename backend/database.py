import mysql.connector
from mysql.connector import Error
import os

class Database:
    def __init__(self):
        self.connection = None
        self.connect()
    
    def connect(self):
        try:
            self.connection = mysql.connector.connect(
                host='localhost',
                user='root',
                password='seena',
                database='college_ai'
            )
            if self.connection.is_connected():
                print("Connected to MySQL database")
                # Check if tables exist
                self.check_and_create_tables()
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            # Create database if it doesn't exist
            self.create_database()
            # Try connecting again after creating database
            try:
                self.connection = mysql.connector.connect(
                    host='localhost',
                    user='root',
                    password='seena',
                    database='college_ai'
                )
                if self.connection.is_connected():
                    print("Connected to MySQL database after creation")
                    self.check_and_create_tables()
            except Error as retry_error:
                print(f"Failed to connect even after creating database: {retry_error}")
                self.connection = None
    
    def check_and_create_tables(self):
        try:
            cursor = self.connection.cursor()
            
            # Check if students table exists
            cursor.execute("SHOW TABLES LIKE 'students'")
            if not cursor.fetchone():
                print("Creating students table...")
                cursor.execute("""
                    CREATE TABLE students (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        usn VARCHAR(20) UNIQUE NOT NULL,
                        name VARCHAR(100) NOT NULL,
                        department VARCHAR(50) NOT NULL,
                        semester INT NOT NULL,
                        password VARCHAR(255) DEFAULT 'student123'
                    )
                """)
                print("Students table created")
            else:
                # Check if password column exists, if not add it
                cursor.execute("SHOW COLUMNS FROM students LIKE 'password'")
                if not cursor.fetchone():
                    print("Adding password column to students table...")
                    cursor.execute("ALTER TABLE students ADD COLUMN password VARCHAR(255) DEFAULT 'student123'")
                    print("Password column added")
            
            # Check if subjects table exists
            cursor.execute("SHOW TABLES LIKE 'subjects'")
            if not cursor.fetchone():
                print("Creating subjects table...")
                cursor.execute("""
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
                    )
                """)
                print("Subjects table created")
            
            self.connection.commit()
            cursor.close()
            print("All tables checked/created successfully")
            
        except Error as e:
            print(f"Error checking/creating tables: {e}")
    
    def create_database(self):
        try:
            # Connect without specifying database first
            connection = mysql.connector.connect(
                host='localhost',
                user='root',
                password='seena'
            )
            cursor = connection.cursor()
            
            # Create database
            cursor.execute("CREATE DATABASE IF NOT EXISTS college_ai")
            cursor.execute("USE college_ai")
            
            # Create students table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS students (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    usn VARCHAR(20) UNIQUE NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    department VARCHAR(50) NOT NULL,
                    semester INT NOT NULL
                )
            """)
            
            # Create subjects table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS subjects (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    student_id INT NOT NULL,
                    subject_name VARCHAR(100) NOT NULL,
                    ia1 INT DEFAULT 0,
                    ia2 INT DEFAULT 0,
                    ia3 INT DEFAULT 0,
                    assignment INT DEFAULT 0,
                    attendance INT DEFAULT 0,
                    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
                )
            """)
            
            connection.commit()
            cursor.close()
            connection.close()
            
            print("Database and tables created successfully")
            
            # Reconnect to the database
            self.connect()
            
        except Error as e:
            print(f"Error creating database: {e}")
    
    def execute_query(self, query, params=None):
        if not self.connection or not self.connection.is_connected():
            print("Database connection is not available")
            return None
        try:
            cursor = self.connection.cursor(dictionary=True)
            cursor.execute(query, params)
            result = cursor.fetchall()
            cursor.close()
            return result
        except Error as e:
            print(f"Error executing query: {e}")
            return None
    
    def execute_insert(self, query, params=None):
        if not self.connection or not self.connection.is_connected():
            print("Database connection is not available")
            return None
        try:
            cursor = self.connection.cursor()
            cursor.execute(query, params)
            self.connection.commit()
            last_id = cursor.lastrowid
            cursor.close()
            return last_id
        except Error as e:
            print(f"Error executing insert: {e}")
            return None
    
    def close(self):
        if self.connection and self.connection.is_connected():
            self.connection.close()

# Global database instance
db = Database()
