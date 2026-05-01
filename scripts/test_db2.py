import os
import mysql.connector

try:
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="organ_allocation"
    )
    print("Connected without password")
except Exception as e:
    print(f"Error: {e}")
