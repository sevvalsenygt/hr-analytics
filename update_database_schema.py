from api_backend import engine, SessionLocal
from sqlalchemy import text

def update_database_schema():
    db = SessionLocal()
    try:
        # Add meeting_url column to job_applications table
        db.execute(text("ALTER TABLE job_applications ADD COLUMN meeting_url VARCHAR(500) NULL"))
        db.commit()
        print("Successfully added meeting_url column to job_applications table")
        
        # Check if the column was added
        result = db.execute(text("DESCRIBE job_applications"))
        columns = [row[0] for row in result.fetchall()]
        if 'meeting_url' in columns:
            print("✓ meeting_url column confirmed in job_applications table")
        else:
            print("✗ meeting_url column not found in job_applications table")
            
    except Exception as e:
        print(f"Error updating database schema: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    update_database_schema() 