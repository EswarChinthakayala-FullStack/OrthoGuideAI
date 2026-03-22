import traceback
from app import app, db, Admin, Clinician, Patient, bcrypt

def create_dummy_users():
    with app.app_context():
        try:
            # Create Dummy Admin
            if not Admin.query.filter_by(admin_id="A302").first() and not Admin.query.filter_by(email="test_admin@orthoguide.com").first():
                admin = Admin(
                    admin_id="A302",
                    name="Dummy Admin",
                    email="test_admin@orthoguide.com",
                    phone_number="1112223333",
                    password=bcrypt.generate_password_hash("password123").decode('utf-8')
                )
                db.session.add(admin)
                print("Admin 'A302' added.")

            # Create Dummy Clinician
            if not Clinician.query.filter_by(clinician_id="C202").first() and not Clinician.query.filter_by(email="test_clinician@orthoguide.com").first():
                clinician = Clinician(
                    clinician_id="C202",
                    name="Dr. Dummy",
                    role="Orthodontist",
                    email="test_clinician@orthoguide.com",
                    phone_number="4445556666",
                    password=bcrypt.generate_password_hash("password123").decode('utf-8')
                )
                db.session.add(clinician)
                print("Clinician 'C202' added.")

            # Create Dummy Patient
            if not Patient.query.filter_by(patient_id="P102").first() and not Patient.query.filter_by(email="test_patient@orthoguide.com").first():
                patient = Patient(
                    patient_id="P102",
                    name="Dummy Patient",
                    email="test_patient@orthoguide.com",
                    phone_number="7778889999",
                    password=bcrypt.generate_password_hash("password123").decode('utf-8'),
                    status="on track",
                    treatment_stage="Pre-treatment"
                )
                db.session.add(patient)
                print("Patient 'P102' added.")

            db.session.commit()
            print("Database commit successful.")
        except Exception as e:
            db.session.rollback()
            print(f"ERROR: {str(e)}")
            traceback.print_exc()

if __name__ == "__main__":
    create_dummy_users()
