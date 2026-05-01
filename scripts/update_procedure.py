import os
import mysql.connector

def apply_procedure_fix():
    try:
        db = mysql.connector.connect(
            host="localhost",
            user="root",
            password=os.getenv("DB_PASSWORD", "password"),
            database="organ_allocation"
        )
        cursor = db.cursor()

        cursor.execute("DROP PROCEDURE IF EXISTS Allocate_Organ")
        
        procedure_sql = """
        CREATE PROCEDURE Allocate_Organ(IN organ_type_param VARCHAR(50))
        BEGIN

        proc_end: BEGIN

            -- DECLARATIONS
            DECLARE done INT DEFAULT 0;

            DECLARE r_id INT;
            DECLARE urgency VARCHAR(20);
            DECLARE waiting INT;
            DECLARE r_bg VARCHAR(5);

            DECLARE best_id INT DEFAULT NULL;
            DECLARE best_score INT DEFAULT -1;
            DECLARE score INT;

            DECLARE v_organ_id INT DEFAULT NULL;
            DECLARE donor_bg VARCHAR(5);

            -- Cursor
            DECLARE cur CURSOR FOR
                SELECT r.Recipient_ID, r.Urgency_Level, w.Waiting_Time, r.Blood_Group
                FROM Recipient r
                JOIN Waiting_List w ON r.Recipient_ID = w.Recipient_ID
                WHERE LOWER(TRIM(w.Organ_Type)) = LOWER(TRIM(organ_type_param))
                AND r.Recipient_ID NOT IN (
                    SELECT Recipient_ID FROM Allocation_Record
                );

            DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

            START TRANSACTION;

            -- STEP 1: GET ORGAN
            SELECT Organ_ID INTO v_organ_id
            FROM Organ
            WHERE LOWER(TRIM(Organ_Type)) = LOWER(TRIM(organ_type_param))
              AND LOWER(TRIM(Availability_Status)) = 'available'
            LIMIT 1;

            -- NO ORGAN
            IF v_organ_id IS NULL THEN
                
                ROLLBACK;

                INSERT INTO Audit_Log
                (Allocation_ID, Action_Type, Timestamp, Outcome, Remarks)
                VALUES
                (NULL, 'Allocation Attempt', NOW(), 'Failed', 'No available organ');

                LEAVE proc_end;

            END IF;

            -- STEP 2: DONOR BLOOD GROUP
            SELECT d.Blood_Group INTO donor_bg
            FROM Donor d
            JOIN Organ o ON d.Donor_ID = o.Donor_ID
            WHERE o.Organ_ID = v_organ_id;

            -- STEP 3: FIND RECIPIENT
            SET done = 0;
            OPEN cur;

            loop1: LOOP
                FETCH cur INTO r_id, urgency, waiting, r_bg;

                IF done THEN
                    LEAVE loop1;
                END IF;

                IF (
                    donor_bg = 'O+' OR
                    r_bg = donor_bg OR
                    (donor_bg = 'A+' AND r_bg = 'AB+') OR
                    (donor_bg = 'B+' AND r_bg = 'AB+')
                ) THEN

                    SET score = Calculate_Priority(urgency, waiting);

                    IF score > best_score THEN
                        SET best_score = score;
                        SET best_id = r_id;
                    END IF;

                END IF;

            END LOOP;

            CLOSE cur;

            -- STEP 4: ALLOCATE OR FAIL
            IF best_id IS NOT NULL THEN

                INSERT INTO Allocation_Record
                (Organ_ID, Recipient_ID, Allocation_Date, Priority_Score)
                VALUES (v_organ_id, best_id, NOW(), best_score);

                UPDATE Organ
                SET Availability_Status = 'Allocated'
                WHERE Organ_ID = v_organ_id;
                
                -- NEW: Remove from waiting list
                DELETE FROM Waiting_List WHERE Recipient_ID = best_id;

                COMMIT;

            ELSE

                ROLLBACK;

                INSERT INTO Audit_Log
                (Allocation_ID, Action_Type, Timestamp, Outcome, Remarks)
                VALUES
                (NULL, 'Allocation Attempt', NOW(), 'Failed', 'No compatible recipient');

            END IF;

        END proc_end;

        END
        """
        
        cursor.execute(procedure_sql)
        db.commit()
        print("Successfully updated Allocate_Organ procedure.")
        
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'cursor' in locals() and cursor:
            cursor.close()
        if 'db' in locals() and db:
            db.close()

if __name__ == "__main__":
    apply_procedure_fix()
