from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import mysql.connector

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import os
from dotenv import load_dotenv

load_dotenv()

def get_db():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", "password"),
        database=os.getenv("DB_NAME", "organ_allocation"),
        port=int(os.getenv("DB_PORT", 3306))
    )

class DonorCreate(BaseModel):
    name: str
    age: int
    blood_group: str
    contact_details: str
    donation_status: str

class RecipientCreate(BaseModel):
    name: str
    age: int
    blood_group: str
    urgency_level: str

class OrganCreate(BaseModel):
    organ_type: str
    donor_id: int
    availability_status: str

class WaitingListCreate(BaseModel):
    recipient_id: int
    organ_type: str
    waiting_time: int

@app.get("/")
def home():
    return {"message": "Organ Allocation System Running"}

@app.get("/donors")
def get_donors():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Donor")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data

@app.post("/donors")
def create_donor(donor: DonorCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO Donor (Name, Age, Blood_Group, Contact_Details, Donation_Status) VALUES (%s, %s, %s, %s, %s)",
        (donor.name, donor.age, donor.blood_group, donor.contact_details, donor.donation_status)
    )
    db.commit()
    donor_id = cursor.lastrowid
    cursor.close()
    db.close()
    return {"message": "Donor added successfully", "donor_id": donor_id}

@app.get("/recipients")
def get_recipients():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Recipient")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data

@app.post("/recipients")
def create_recipient(recipient: RecipientCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO Recipient (Name, Age, Blood_Group, Urgency_Level) VALUES (%s, %s, %s, %s)",
        (recipient.name, recipient.age, recipient.blood_group, recipient.urgency_level)
    )
    db.commit()
    recipient_id = cursor.lastrowid
    cursor.close()
    db.close()
    return {"message": "Recipient added successfully", "recipient_id": recipient_id}

@app.get("/organs")
def get_organs():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Organ")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data

@app.post("/organs")
def create_organ(organ: OrganCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO Organ (Organ_Type, Donor_ID, Availability_Status) VALUES (%s, %s, %s)",
        (organ.organ_type, organ.donor_id, organ.availability_status)
    )
    db.commit()
    organ_id = cursor.lastrowid
    cursor.close()
    db.close()
    return {"message": "Organ added successfully", "organ_id": organ_id}

@app.get("/waiting_list")
def get_waiting_list():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Waiting_List")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data

@app.post("/waiting_list")
def create_waiting_list(entry: WaitingListCreate):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO Waiting_List (Recipient_ID, Organ_Type, Waiting_Time) VALUES (%s, %s, %s)",
        (entry.recipient_id, entry.organ_type, entry.waiting_time)
    )
    db.commit()
    list_id = cursor.lastrowid
    cursor.close()
    db.close()
    return {"message": "Added to waiting list", "list_id": list_id}

@app.post("/allocate/{organ_type}")
def allocate(organ_type: str):
    db = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT COUNT(*) as c FROM Allocation_Record")
    count_before = cursor.fetchone()['c']

    cursor.callproc('Allocate_Organ', [organ_type])
    db.commit()

    cursor.execute("SELECT COUNT(*) as c FROM Allocation_Record")
    count_after = cursor.fetchone()['c']

    if count_after > count_before:
        cursor.execute("""
            SELECT a.*, r.Name as Recipient_Name
            FROM Allocation_Record a
            JOIN Recipient r ON a.Recipient_ID = r.Recipient_ID
            ORDER BY a.Allocation_ID DESC LIMIT 1
        """)
        result = cursor.fetchone()
        cursor.close()
        db.close()
        return {
            "status": "Success", 
            "recipient_id": result['Recipient_ID'],
            "recipient_name": result['Recipient_Name'],
            "score": result['Priority_Score']
        }
    else:
        cursor.execute("SELECT Remarks FROM Audit_Log ORDER BY Log_ID DESC LIMIT 1")
        log = cursor.fetchone()
        cursor.close()
        db.close()
        return {
            "status": "Failed",
            "message": log['Remarks'] if log else "Allocation failed"
        }

@app.get("/stats")
def get_stats():
    db = get_db()
    cursor = db.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM Donor")
    donors = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM Recipient")
    recipients = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM Organ WHERE Availability_Status = 'Available'")
    organs = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM Allocation_Record")
    allocations = cursor.fetchone()[0]
    
    cursor.close()
    db.close()
    
    return {
        "donors": donors,
        "recipients": recipients,
        "organs": organs,
        "allocations": allocations
    }

@app.get("/allocations")
def get_allocations():
    db = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT a.Allocation_ID, a.Allocation_Date, a.Priority_Score,
               o.Organ_Type, r.Name as Recipient_Name
        FROM Allocation_Record a
        JOIN Organ o ON a.Organ_ID = o.Organ_ID
        JOIN Recipient r ON a.Recipient_ID = r.Recipient_ID
        ORDER BY a.Allocation_ID DESC
    """)
    data = cursor.fetchall()

    cursor.close()
    db.close()

    return data

@app.get("/logs")
def get_logs():
    db = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM Audit_Report_View")
    data = cursor.fetchall()

    cursor.close()
    db.close()

    return data
