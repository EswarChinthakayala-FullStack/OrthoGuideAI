from app import app, db
import sqlalchemy

with app.app_context():
    try:
        # Check if notifications table exists
        inspector = sqlalchemy.inspect(db.engine)
        tables = inspector.get_table_names()
        
        if "patient_notifications" in tables and "notifications" not in tables:
            print("Renaming 'patient_notifications' to 'notifications'...")
            db.session.execute(sqlalchemy.text("RENAME TABLE patient_notifications TO notifications"))
            db.session.execute(sqlalchemy.text("ALTER TABLE notifications ADD COLUMN role VARCHAR(20) DEFAULT 'patient' AFTER user_id"))
            # Rename patient_id to user_id if needed
            # Actually user_id is the new name for patient_id column
            db.session.execute(sqlalchemy.text("ALTER TABLE notifications CHANGE COLUMN patient_id user_id VARCHAR(50)"))
            db.session.commit()
            print("Migration successful.")
        else:
            print("No migration needed or tables already updated.")
            
    except Exception as e:
        db.session.rollback()
        print(f"Migration error: {e}")
