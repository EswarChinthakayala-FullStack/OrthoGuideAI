from app import app, db
import sqlalchemy

with app.app_context():
    try:
        # Update the enum for MySQL
        db.session.execute(sqlalchemy.text("ALTER TABLE patient_notifications MODIFY COLUMN type ENUM('oral_hygiene', 'appliance_care', 'appointment', 'report_issue') NOT NULL"))
        db.session.commit()
        print("Successfully updated notification type ENUM to include 'report_issue'")
    except Exception as e:
        db.session.rollback()
        print(f"Error updating ENUM: {e}")
