import os
import mysql.connector

def apply_changes():
    try:
        db = mysql.connector.connect(
            host="localhost",
            user="root",
            password=os.getenv("DB_PASSWORD", "password"),
            database="organ_allocation"
        )
        cursor = db.cursor()

        # 1. Create View
        print("Creating View...")
        cursor.execute("DROP VIEW IF EXISTS Audit_Report_View")
        cursor.execute("""
        CREATE VIEW Audit_Report_View AS
        SELECT Log_ID, Allocation_ID, Action_Type, Timestamp, Outcome, Remarks 
        FROM Audit_Log 
        ORDER BY Timestamp DESC;
        """)

        # 2. Create Preventative Trigger
        print("Creating Preventative Trigger...")
        cursor.execute("DROP TRIGGER IF EXISTS Prevent_Duplicate_Allocation")
        cursor.execute("""
        CREATE TRIGGER Prevent_Duplicate_Allocation
        BEFORE INSERT ON Allocation_Record
        FOR EACH ROW
        BEGIN
            DECLARE organ_status VARCHAR(20);
            SELECT Availability_Status INTO organ_status FROM Organ WHERE Organ_ID = NEW.Organ_ID;
            
            IF organ_status = 'Allocated' THEN
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: This organ has already been allocated!';
            END IF;
        END;
        """)

        # 3. Create Cursor for Reporting (Stored Procedure)
        print("Creating Reporting Procedure...")
        cursor.execute("DROP PROCEDURE IF EXISTS Generate_Monthly_Summary")
        cursor.execute("""
        CREATE PROCEDURE Generate_Monthly_Summary()
        BEGIN
            DECLARE done INT DEFAULT FALSE;
            DECLARE current_organ VARCHAR(50);
            DECLARE total_allocations INT DEFAULT 0;
            
            DECLARE report_cursor CURSOR FOR SELECT Organ_Type FROM Organ WHERE Availability_Status = 'Allocated';
            DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

            OPEN report_cursor;
            
            read_loop: LOOP
                FETCH report_cursor INTO current_organ;
                IF done THEN
                    LEAVE read_loop;
                END IF;
                SET total_allocations = total_allocations + 1;
            END LOOP;

            CLOSE report_cursor;
            SELECT total_allocations AS 'Total_Successful_Allocations_This_Month';
        END;
        """)

        db.commit()
        print("Successfully applied all SQL changes.")
        
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'cursor' in locals() and cursor:
            cursor.close()
        if 'db' in locals() and db:
            db.close()

if __name__ == "__main__":
    apply_changes()
