import os
import mysql.connector

def dump_schema():
    try:
        db = mysql.connector.connect(
            host="localhost",
            user="root",
            password=os.getenv("DB_PASSWORD", "password"),
            database="organ_allocation"
        )
        cursor = db.cursor()
        
        with open("schema_dump.txt", "w") as f:
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            for (table_name,) in tables:
                cursor.execute(f"SHOW CREATE TABLE {table_name}")
                create_stmt = cursor.fetchone()[1]
                f.write(create_stmt + ";\n\n")
            
            cursor.execute("SHOW FUNCTION STATUS WHERE Db = 'organ_allocation'")
            funcs = cursor.fetchall()
            for func in funcs:
                func_name = func[1]
                cursor.execute(f"SHOW CREATE FUNCTION {func_name}")
                create_stmt = cursor.fetchone()[2]
                f.write(create_stmt + ";\n\n")

            cursor.execute("SHOW PROCEDURE STATUS WHERE Db = 'organ_allocation'")
            procs = cursor.fetchall()
            for proc in procs:
                proc_name = proc[1]
                cursor.execute(f"SHOW CREATE PROCEDURE {proc_name}")
                create_stmt = cursor.fetchone()[2]
                f.write(create_stmt + ";\n\n")

            cursor.execute("SHOW TRIGGERS")
            triggers = cursor.fetchall()
            for trigger in triggers:
                f.write(f"TRIGGER {trigger[0]} ON {trigger[2]} {trigger[4]} {trigger[1]} {trigger[3]};\n\n")
                
        print("Schema dumped to schema_dump.txt")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    dump_schema()
