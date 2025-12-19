import os
import sqlite3
from fastapi import FastAPI, HTTPException
from db_conn import db_connect
from schema import addStudent
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware


# FastAPI application
app = FastAPI()


# Configure CORS origins from environment (comma-separated), with sensible defaults for local dev
allowed_origins_env = os.getenv("ALLOWED_ORIGINS")
if allowed_origins_env:
    allowed_origins = [o.strip() for o in allowed_origins_env.split(",") if o.strip()]
else:
    # default to localhost origins for development
    allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def create_table():                                       #-----------Creating a table
    conn=db_connect()
    cur=conn.cursor()
    cur.execute("CREATE TABLE IF NOT EXISTS details(Student_Name TEXT,Student_Rollno INTEGER PRIMARY KEY,Student_Department TEXT,Student_Year INTEGER)")
    conn.commit()
    conn.close()


# ---------- Utility ----------

def total_members():
    conn=db_connect()
    cur=conn.cursor()
    count=cur.execute("SELECT COUNT(*) FROM details")
    conn.commit()
    conn.close()
    return count.fetchone()[0]
# ---------- CRUD Operations ----------

def all_students():
    create_table()                        
    conn=db_connect()
    cur=conn.cursor()
    rows = (cur.execute("SELECT * FROM details")).fetchall()
    conn.close()
    # Map DB rows to JSON-friendly dicts
    return [
        {
            "id": str(r[1]),
            "name": r[0],
            "roll_no": r[1],
            "department": r[2],
            "year": r[3],
        }
        for r in rows
    ]


def add_student(name, roll_no, dept, year):
    try:
        conn = db_connect()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO details (Student_Name, Student_Rollno, Student_Department, Student_Year) VALUES (?, ?, ?, ?)",
            (name, roll_no, dept, year),
        )
        conn.commit()
        conn.close()
        return True, "Student details is added"
    except sqlite3.IntegrityError:
        return False, "Entered roll number is already exists."


def search_students(field, value):
    conn=db_connect()
    cur=conn.cursor()
    rows = (cur.execute(f"SELECT * FROM details WHERE {field}=?", (value,))).fetchall()
    conn.commit()
    conn.close()
    if not rows:
        return False, "Students not found"
    # Convert rows to dicts
    results = [
        {
            "id": str(r[1]),
            "name": r[0],
            "roll_no": r[1],
            "department": r[2],
            "year": r[3],
        }
        for r in rows
    ]
    return True, results


def delete_student(field, value):
    is_available,res=search_students(field,value)
    if is_available:
        conn=db_connect()
        cur=conn.cursor()
        cur.execute(f"DELETE FROM details WHERE {field}=?",(value,))
        conn.commit()
        conn.close()
        return True ,"Deleted Sucessfully"
    else:
        return False, "No datas you have mentioned is in the database to delete."
    

#----------- Fastapi routes ----------------
@app.get("/")
def index():
    return {"message":"Welcome to the student management system"}

@app.get("/all-students")
def total_students():
    res= all_students()
    if res:
        return res
    else:
        return {"message":"No datas found"}
    
@app.post("/add-student")
def add_a_student(student:addStudent):
    sucess,message=add_student(student.name,student.roll_no,student.dept,student.year)
    if not sucess:
        raise HTTPException(status_code=400, detail=message)
    return message

@app.get("/search")
def search_Student(name: Optional[str]=None,roll_no: Optional[int]=None, dept: Optional[str]=None,year: Optional[int]=None):
    if name:
        sucess,message=search_students("Student_Name",name)
    elif roll_no:
        sucess,message=search_students("Student_Rollno",roll_no)
    elif dept:
        sucess,message=search_students("Student_Department",dept)
    elif year:
        sucess,message=search_students("Student_Year",year)
    else:
        raise HTTPException(status_code=400,detail="Enter any of the details to search")
    if not sucess:
        raise HTTPException(status_code=404,detail=message)
    return message

@app.delete("/delete/{roll_no}")
def delete_Student(roll_no:int,gt=0):
    if roll_no:
        sucess,message=delete_student("Student_Rollno",roll_no)
    else:
        raise HTTPException(status_code=400,detail="Enter the roll number to delete")
    if not sucess:
        raise HTTPException(status_code=404,detail=message)
    return message