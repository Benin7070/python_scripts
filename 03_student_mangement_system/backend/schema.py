from pydantic import BaseModel

class addStudent(BaseModel):
    name: str
    roll_no: int
    dept: str
    year: int
