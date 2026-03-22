from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from config import Config
from datetime import datetime, timedelta
import random
import string
from apscheduler.schedulers.background import BackgroundScheduler
import pytz
from pytz import timezone
from sqlalchemy import Enum
from enum import Enum as PyEnum
from chatbot.chatbot_engine import find_faq_answer
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging

scheduler = BackgroundScheduler()

logging.basicConfig(
    filename='app.log',
    level=logging.DEBUG,
    format='%(asctime)s - %(levelname)s - %(name)s - %(message)s'
)

# ---------------------------
# EMAIL OTP FUNCTION
# ---------------------------
def send_email_otp(to_email, otp, user_id="N/A", name="User", role="User"):
    msg = MIMEMultipart('alternative')
    msg['Subject'] = f"OrthoGuide - Your Verification Code: {otp}"
    msg['From'] = "orthoguide.ai@gmail.com"
    msg['To'] = to_email

    # Professional HTML Template with Green and White theme
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
    <style>
        .container {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; }}
        .header {{ background-color: #10B981; color: white; padding: 30px; text-align: center; }}
        .content {{ padding: 30px; line-height: 1.6; color: #333333; background-color: #ffffff; }}
        .otp-container {{ background-color: #f0fdf4; border: 2px dashed #10B981; border-radius: 8px; padding: 20px; text-align: center; margin: 25px 0; }}
        .otp {{ font-size: 36px; font-weight: bold; color: #059669; letter-spacing: 8px; margin: 0; }}
        .footer {{ background-color: #f9fafb; padding: 20px; font-size: 12px; color: #6b7280; text-align: center; border-top: 1px solid #f3f4f6; }}
        .info-card {{ background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10B981; }}
        .label {{ color: #6b7280; font-size: 13px; margin-bottom: 2px; }}
        .value {{ color: #111827; font-weight: 600; margin-bottom: 10px; }}
        .brand {{ color: #10B981; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }}
    </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div style="font-size: 24px; font-weight: bold;">ORTHOGUIDE</div>
                <div style="font-size: 14px; opacity: 0.9;">Secure Verification</div>
            </div>
            <div class="content">
                <p style="font-size: 18px; margin-top: 0;">Hello <strong>{name}</strong>,</p>
                <p>You requested a verification code for your <span class="brand">OrthoGuide</span> account. Please use the 6-digit code below to proceed:</p>
                
                <div class="otp-container">
                    <div class="otp">{otp}</div>
                </div>
                
                <div class="info-card">
                    <div class="label">ACCOUNT ID</div>
                    <div class="value">{user_id}</div>
                    
                    <div class="label">ACCOUNT ROLE</div>
                    <div class="value">{role.capitalize()}</div>
                    
                    <div class="label">REQUESTED BY</div>
                    <div class="value">System Admin / Dr. Ortho Admin</div>
                </div>
                
                <p style="font-size: 14px; color: #6b7280;">This code is valid for 15 minutes. If you did not request this, please secure your account immediately.</p>
            </div>
            <div class="footer">
                <p>&copy; 2026 OrthoGuide AI. All rights reserved.</p>
                <p>This is an automated message. Please do not reply to this email.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    parts = MIMEText(html_content, 'html')
    msg.attach(parts)

    print(f"\n[DEBUG] OTP for {to_email}: {otp}\n", flush=True)
    logging.info(f"Generated OTP for {to_email}: {otp}")

    sender_email = "orthoguide.ai@gmail.com"
    app_password = "yynyheghqecpjgds"

    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(sender_email, app_password)
        server.send_message(msg)
        server.quit()
        logging.info(f"Email sent successfully to {to_email}")
    except Exception as e:
        logging.error(f"Error sending OTP email to {to_email}: {e}")

PATIENT_STAGES = [
    "Pre-treatment",
    "Bonding / First Trays",
    "Alignment Phase",
    "Bite Correction",
    "Finishing and Detailing",
    "Debonding and Retention"
]

class NotificationType(PyEnum):
    ORAL_HYGIENE = "oral_hygiene"
    APPLIANCE_CARE = "appliance_care"
    APPOINTMENT = "appointment"
    REPORT_ISSUE = "report_issue"

class ClinicianLabel(PyEnum):
    ATTENTION = "attention"
    CRITICAL = "critical"

app = Flask(__name__)
app.config.from_object(Config)

@app.before_request
def log_request_info():
    logging.info(f"Request: {request.method} {request.url}")
    if request.method in ["POST", "PUT"]:
        try:
             logging.info(f"Body: {request.get_json(silent=True)}")
        except Exception:
             pass

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# ---------------------------
# DATABASE MODELS
# ---------------------------

class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    admin_id = db.Column(db.String(50), unique=True)
    name = db.Column(db.String(100))
    password = db.Column(db.String(255))
    email = db.Column(db.String(100))
    phone_number = db.Column(db.String(15))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Clinician(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    clinician_id = db.Column(db.String(50), unique=True)
    name = db.Column(db.String(100))
    role = db.Column(db.String(50))
    phone_number = db.Column(db.String(15))
    email = db.Column(db.String(100))
    password = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    clinic_address = db.Column(db.String(255), nullable=True)
    license_number = db.Column(db.String(50), nullable=True)
    specialization = db.Column(db.String(100), default="Orthodontics")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50), unique=True)
    name = db.Column(db.String(100))
    phone_number = db.Column(db.String(15))
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(255))
    status = db.Column(db.String(50), default="on track")
    treatment_stage = db.Column(db.String(100), default="Pre-treatment")
    created_by_clinician = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    notes = db.Column(db.Text, nullable=True)
    address = db.Column(db.String(255), nullable=True)
    current_tray = db.Column(db.Integer, default=1)
    total_trays = db.Column(db.Integer, default=24)
    compliance_rate = db.Column(db.Float, default=98.0)
    start_date = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __init__(self, **kwargs):
        super(Patient, self).__init__(**kwargs)


class PatientConsent(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50))
    consent_given = db.Column(db.Boolean, default=False)
    consent_date = db.Column(db.DateTime, default=datetime.utcnow)


class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50))
    clinician_id = db.Column(db.String(50))
    appointment_date = db.Column(db.Date)
    appointment_time = db.Column(db.String(50))
    appointment_type = db.Column(db.String(50))
    notes = db.Column(db.Text)
    status = db.Column(db.String(50), default="scheduled")

    def __init__(self, **kwargs):
        super(Appointment, self).__init__(**kwargs)


class TreatmentHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50))
    stage = db.Column(db.String(100))
    status = db.Column(db.String(50))
    updated_by = db.Column(db.String(50))
    notes = db.Column(db.Text)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow)


class PasswordResetOTP(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(100))
    otp = db.Column(db.String(6))
    expires_at = db.Column(db.DateTime)
    verified = db.Column(db.Boolean, default=False)

class PatientNotifications(db.Model):
    __tablename__ = "patient_notifications"

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50), nullable=False)
    type = db.Column(
        Enum(NotificationType, name="notification_type_enum"),
        nullable=False
    )
    message = db.Column(db.Text, nullable=False)
    related_appointment_id = db.Column(db.Integer, nullable=True)
    report_severity = db.Column(db.Integer, nullable=True)
    clinician_label = db.Column(
    Enum(ClinicianLabel, name="clinician_label_enum"),
    nullable=True
)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.TIMESTAMP, server_default=db.func.current_timestamp())

class PatientNotificationSettings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50), nullable=False, unique=True)
    oral_hygiene = db.Column(db.Boolean, default=True)
    appliance_care = db.Column(db.Boolean, default=True)
    appointment = db.Column(db.Boolean, default=True)

# ---------------------------
# CHAT MESSAGE MODEL
# ---------------------------
class ChatMessage(db.Model):
    __tablename__ = 'patient_chat_history'
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50), nullable=False)
    message = db.Column(db.Text, nullable=False)
    sender = db.Column(db.Enum('patient', 'bot', name='sender_enum'), nullable=False)
    created_at = db.Column(db.TIMESTAMP, server_default=db.func.current_timestamp())

    def __init__(self, **kwargs):
        super(ChatMessage, self).__init__(**kwargs)

# ---------------------------
# SYSTEM SETTINGS MODEL
# ---------------------------

class AppSettings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    clinic_phone = db.Column(db.String(20), default="+91 98765 43210")
    support_email = db.Column(db.String(100), default="support@orthoguide.com")
    admin_phone = db.Column(db.String(20), default="+91 98765 43210")
    admin_email = db.Column(db.String(100), default="admin@orthoguide.com")
    system_support_email = db.Column(db.String(100), default="support-admin@orthoguide.com")
    system_version = db.Column(db.String(20), default="2.5.0")
    clinic_name = db.Column(db.String(100), default="OrthoGuide Clinic")
    
    # Feature Toggles
    enable_public_registration = db.Column(db.Boolean, default=False)
    ai_diagnostic_assistant = db.Column(db.Boolean, default=True)
    sms_reminders = db.Column(db.Boolean, default=True)
    maintenance_mode = db.Column(db.Boolean, default=False)

class IssueReport(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.String(50))
    issue_type = db.Column(db.String(100))
    description = db.Column(db.Text)
    photo_url = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(50), default="Pending")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

with app.app_context():
    db.create_all()

    if not AppSettings.query.first():
        settings = AppSettings()
        db.session.add(settings)
        db.session.commit()

# ---------------------------
# DAILY REMINDER FUNCTION
# ---------------------------

def send_daily_reminders():
    with app.app_context():
        patients = Patient.query.filter_by(is_active=True).all()

        for patient in patients:
            settings = PatientNotificationSettings.query.filter_by(patient_id=patient.patient_id).first()

            if not settings:
                # If no settings exist, assume all ON
                settings = PatientNotificationSettings(patient_id=patient.patient_id)
                db.session.add(settings)

            # Oral hygiene
            if settings.oral_hygiene:
                notif = PatientNotifications(
                    patient_id=patient.patient_id,
                    type=NotificationType.ORAL_HYGIENE,
                    message="Time to maintain your daily oral care!"
                )
                db.session.add(notif)

            # Appliance care
            if settings.appliance_care:
                notif = PatientNotifications(
                    patient_id=patient.patient_id,
                    type=NotificationType.APPLIANCE_CARE,
                    message="Check your appliance for any issues and clean it properly!"
                )
                db.session.add(notif)

            # Appointment reminders
            if settings.appointment:
                next_app = get_next_appointment(patient.patient_id)
                if next_app:
                    notif = PatientNotifications(
                        patient_id=patient.patient_id,
                        type=NotificationType.APPOINTMENT,
                        message=f"Upcoming appointment on {next_app['date']} at {next_app['time']}"
                    )
                    db.session.add(notif)

        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error committing notifications: {e}")

    logging.info("Daily reminders sent!")
# ---------------------------
# HOME
# ---------------------------

@app.route("/")
def home():
    return {"message": "OrthoGuide Backend Running"}

# ---------------------------
# SUPPORT INFO
# ---------------------------

@app.route("/support/info", methods=["GET"])
def support_info():
    settings = AppSettings.query.first()

    return jsonify({
        "clinic_phone": settings.clinic_phone,
        "support_email": settings.support_email,
        "system_version": settings.system_version
    })

# ---------------------------
# HELPER FUNCTION
# ---------------------------

def get_next_appointment(patient_id):
    today = datetime.utcnow().date()

    appointment = Appointment.query.filter(
        Appointment.patient_id == patient_id,
        Appointment.appointment_date >= today
    ).order_by(Appointment.appointment_date.asc()).first()

    if appointment:
        time = appointment.appointment_time if appointment.appointment_time else "NA"

        clinician = Clinician.query.filter_by(clinician_id=appointment.clinician_id).first()
        clinician_name = clinician.name if clinician else None

        return {
            "date": str(appointment.appointment_date),
            "time": time,
            "type": appointment.appointment_type,
            "clinician_name": clinician_name
        }

    return None

# ---------------------------
# LOGIN
# ---------------------------

@app.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid request"}), 400

    user_id = data.get("user_id")
    password = data.get("password")
    role = data.get("role")

    if role == "admin":

        admin = Admin.query.filter_by(admin_id=user_id).first()

        if admin and bcrypt.check_password_hash(admin.password, password):
            return jsonify({
                "role": "admin",
                "user_id": admin.admin_id,
                "name": admin.name
            })

        return jsonify({"error": "Invalid admin credentials"}), 401


    elif role == "clinician":

        clinician = Clinician.query.filter_by(clinician_id=user_id).first()

        if not clinician:
            return jsonify({"error": "Clinician not found"}), 404

        if not bcrypt.check_password_hash(clinician.password, password):
            return jsonify({"error": "Invalid password"}), 401

        if not clinician.is_active:
            return jsonify({"error": "Clinician inactive"}), 403

        return jsonify({
            "role": "clinician",
            "user_id": clinician.clinician_id,
            "name": clinician.name
        })


    elif role == "patient":

        patient = Patient.query.filter_by(patient_id=user_id).first()

        if not patient:
            return jsonify({"error": "Patient not found"}), 404

        if not bcrypt.check_password_hash(patient.password, password):
            return jsonify({"error": "Incorrect password"}), 401

        if not patient.is_active:
            return jsonify({"error": "Patient inactive"}), 403

        consent = PatientConsent.query.filter_by(patient_id=patient.patient_id).first()

        return jsonify({
            "role": "patient",
            "user_id": patient.patient_id,
            "name": patient.name,
            "consent_given": consent.consent_given if consent else False
        })

    return jsonify({"error": "Invalid role"}), 400


# ---------------------------
# PATIENT LOGIN
# ---------------------------

@app.route("/patient/login", methods=["POST"])
def patient_login():

    data = request.get_json()

    patient = Patient.query.filter_by(patient_id=data.get("patient_id")).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    if not bcrypt.check_password_hash(patient.password, data.get("password")):
        return jsonify({"error": "Incorrect password"}), 401

    if not patient.is_active:
        return jsonify({"error": "Patient account inactive"}), 403

    consent = PatientConsent.query.filter_by(patient_id=patient.patient_id).first()

    return jsonify({
        "role": "patient",
        "patient_id": patient.patient_id,
        "name": patient.name,
        "status": patient.status,
        "treatment_stage": patient.treatment_stage,
        "consent_given": consent.consent_given if consent else False
    })

# ---------------------------
# CLINICIAN LOGIN
# ---------------------------

@app.route("/clinician/login", methods=["POST"])
def clinician_login():
    data = request.get_json()

    clinician_id = data.get("clinician_id")
    password = data.get("password")

    clinician = Clinician.query.filter_by(clinician_id=clinician_id).first()

    if not clinician:
        return jsonify({"message": "Clinician not found"}), 404

    if not bcrypt.check_password_hash(clinician.password, password):
        return jsonify({"message": "Invalid credentials"}), 401

    return jsonify({
        "message": "Login successful",
        "clinician_id": clinician.clinician_id,
        "name": clinician.name,
        "role": clinician.role
    }), 200

# ---------------------------
# GET CLINICIAN PROFILE
# ---------------------------

@app.route("/clinician/profile/<clinician_id>", methods=["GET"])
def get_clinician_profile(clinician_id):

    clinician = Clinician.query.filter_by(clinician_id=clinician_id).first()

    if not clinician:
        return jsonify({"error": "Clinician not found"}), 404

    return jsonify({
        "clinician_id": clinician.clinician_id,
        "name": clinician.name,
        "role": clinician.role,
        "email": clinician.email,
        "phone_number": clinician.phone_number,
        "clinic_address": clinician.clinic_address,
        "license_number": clinician.license_number,
        "specialization": clinician.specialization
    })

@app.route("/patient/profile/<patient_id>", methods=["GET"])
def get_patient_profile_data(patient_id):
    patient = Patient.query.filter_by(patient_id=patient_id).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    clinician = Clinician.query.filter_by(clinician_id=patient.created_by_clinician).first()
    
    # Get clinic address from clinician or admin settings
    clinic_address = "City Orthodontics, Suite 305"
    if clinician and clinician.clinic_address:
        clinic_address = clinician.clinic_address
    
    return jsonify({
        "patient_id": patient.patient_id,
        "name": patient.name,
        "email": patient.email,
        "phone": patient.phone_number,
        "address": patient.address,
        "status": patient.status,
        "treatment_stage": patient.treatment_stage,
        "current_tray": patient.current_tray,
        "total_trays": patient.total_trays,
        "compliance": patient.compliance_rate,
        "doctor_name": clinician.name if clinician else "Not Assigned",
        "start_date": patient.start_date.strftime("%B %d, %Y") if patient.start_date else "N/A",
        "is_active": patient.is_active,
        "clinic_address": clinic_address
    })


# ---------------------------
# UPDATE CLINICIAN PROFILE
# ---------------------------

@app.route("/clinician/update_profile", methods=["POST"])
def clinician_update_profile():
    data = request.get_json()
    clinician_id = data.get("clinician_id")

    clinician = Clinician.query.filter_by(clinician_id=clinician_id).first()
    if not clinician:
        return jsonify({"error": "Clinician not found"}), 404

    new_name = data.get("name")
    new_role = data.get("role")
    new_email = data.get("email")
    new_phone = data.get("phone_number")
    new_clinic_address = data.get("clinic_address")
    new_license_number = data.get("license_number")
    new_specialization = data.get("specialization")

    if new_email and new_email != clinician.email:
        if Clinician.query.filter_by(email=new_email).first():
            return jsonify({"error": "Email already in use"}), 400
        clinician.email = new_email

    if new_name:
        clinician.name = new_name

    if new_role:
        clinician.role = new_role

    if new_phone:
        clinician.phone_number = new_phone

    if new_clinic_address:
        clinician.clinic_address = new_clinic_address

    if new_license_number:
        clinician.license_number = new_license_number

    if new_specialization:
        clinician.specialization = new_specialization

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error updating profile for clinician {clinician_id}: {e}")
        return jsonify({"error": "Failed to update profile"}), 500

    return jsonify({"message": "Profile updated successfully"})


# ---------------------------
# CHANGE CLINICIAN PASSWORD
# ---------------------------

@app.route("/clinician/change_password", methods=["POST"])
def clinician_change_password():

    data = request.get_json()
    clinician_id = data.get("clinician_id")
    clinician = Clinician.query.filter_by(clinician_id=clinician_id).first()

    if not clinician:
        return jsonify({"error": "Clinician not found"}), 404

    if not bcrypt.check_password_hash(clinician.password, data.get("old_password")):
        return jsonify({"error": "Old password incorrect"}), 401

    if data.get("new_password") != data.get("confirm_password"):
        return jsonify({"error": "Passwords do not match"}), 400

    clinician.password = bcrypt.generate_password_hash(
        data.get("new_password")
    ).decode("utf-8")

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error updating password for clinician {clinician_id}: {e}")
        return jsonify({"error": "Failed to update password"}), 500

    return jsonify({"message": "Password updated successfully"})


# ---------------------------
# DEACTIVATE CLINICIAN ACCOUNT
# ---------------------------

@app.route("/clinician/deactivate_account", methods=["POST"])
def clinician_deactivate_account():
    data = request.get_json()
    clinician_id = data.get("clinician_id")

    clinician = Clinician.query.filter_by(clinician_id=clinician_id).first()
    if not clinician:
        return jsonify({"error": "Clinician not found"}), 404

    clinician.is_active = False

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error deactivating clinician account {clinician_id}: {e}")
        return jsonify({"error": "Failed to deactivate account"}), 500

    return jsonify({"message": "Account deactivated successfully"})

# ---------------------------
# SAVE CONSENT
# ---------------------------

@app.route("/patient/consent", methods=["POST"])
def patient_consent():
    data = request.get_json()
    patient_id = data.get("patient_id")

    existing = PatientConsent.query.filter_by(patient_id=patient_id).first()
    if existing:
        return jsonify({"message": "Consent already recorded"})

    consent = PatientConsent(
        patient_id=patient_id,
        consent_given=True
    )

    db.session.add(consent)
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()  # undo the failed DB operation
        logging.error(f"Error saving consent for patient {patient_id}: {e}")
        return jsonify({"error": "Failed to save consent"}), 500

    return jsonify({"message": "Consent saved successfully"})


# ---------------------------
# CHANGE PASSWORD
# ---------------------------

@app.route("/patient/change_password", methods=["POST"])
def patient_change_password():

    data = request.get_json()
    patient_id = data.get("patient_id")
    patient = Patient.query.filter_by(patient_id=patient_id).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    if not bcrypt.check_password_hash(patient.password, data.get("old_password")):
        return jsonify({"error": "Old password incorrect"}), 401

    if data.get("new_password") != data.get("confirm_password"):
        return jsonify({"error": "Passwords do not match"}), 400

    patient.password = bcrypt.generate_password_hash(
        data.get("new_password")
    ).decode("utf-8")

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()  # undo any partial changes
        logging.error(f"Error updating password for patient {patient_id}: {e}")
        return jsonify({"error": "Failed to update password"}), 500

    return jsonify({"message": "Password updated successfully"})

# ---------------------------
# UPDATE PATIENT PROFILE
# ---------------------------

@app.route("/patient/update_profile", methods=["POST"])
def patient_update_profile():
    data = request.get_json()
    patient_id = data.get("patient_id")
    
    patient = Patient.query.filter_by(patient_id=patient_id).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    # Update fields if provided
    new_name = data.get("name")
    new_email = data.get("email")
    new_phone = data.get("phone_number")

    if new_email and new_email != patient.email:
        # Check if email already exists
        if Patient.query.filter_by(email=new_email).first():
            return jsonify({"error": "Email already in use"}), 400
        patient.email = new_email

    if new_name:
        patient.name = new_name

    if new_phone:
        patient.phone_number = new_phone

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()  # undo any partial changes
        logging.error(f"Error updating profile for patient {patient_id}: {e}")
        return jsonify({"error": "Failed to update profile"}), 500

    return jsonify({"message": "Profile updated successfully"})

# ---------------------------
# DELETE PATIENT ACCOUNT
# ---------------------------

@app.route("/patient/delete_account", methods=["POST"])
def patient_delete_account():
    data = request.get_json()
    patient_id = data.get("patient_id")

    patient = Patient.query.filter_by(patient_id=patient_id).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    patient.is_active = False

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error deleting patient account {patient_id}: {e}")
        return jsonify({"error": "Failed to delete account"}), 500

    return jsonify({"message": "Account deleted successfully"})

# ---------------------------
# FORGOT PASSWORD
# ---------------------------

@app.route("/patient/forgot_password", methods=["POST"])
def forgot_password():

    data = request.get_json()
    email = data.get("email")

    patient = Patient.query.filter_by(email=email).first()

    if not patient:
        return jsonify({"error": "Email not found"}), 404

    # DELETE OLD OTPs FOR THIS EMAIL
    PasswordResetOTP.query.filter_by(email=email).delete()
    db.session.commit()

    otp = ''.join(random.choices(string.digits, k=6))

    otp_record = PasswordResetOTP(
        email=email,
        otp=otp,
        expires_at=datetime.utcnow() + timedelta(minutes=5),
        verified=False
    )

    db.session.add(otp_record)
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error saving OTP for {email}: {e}")
        return jsonify({"error": "Failed to generate OTP"}), 500

    #print("OTP:", otp)
    send_email_otp(email, otp, user_id=patient.patient_id, name=patient.name, role="Patient")
    return jsonify({"message": "OTP sent to registered email"})


# ---------------------------
# VERIFY OTP
# ---------------------------

@app.route("/patient/verify_otp", methods=["POST"])
def verify_otp():

    data = request.get_json()
    email = data.get("email")
    otp = data.get("otp")

    # Cleanup expired OTPs
    try:
        PasswordResetOTP.query.filter(
            PasswordResetOTP.expires_at < datetime.utcnow()
        ).delete()
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error cleaning up expired OTPs: {e}")
        return jsonify({"error": "Failed to cleanup expired OTPs"}), 500

    # Verify OTP
    record = PasswordResetOTP.query.filter_by(email=email, otp=otp).first()

    if not record:
        return jsonify({"error": "Invalid OTP"}), 400

    if record.expires_at < datetime.utcnow():
        return jsonify({"error": "OTP expired"}), 400

    record.verified = True
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error verifying OTP for {email}: {e}")
        return jsonify({"error": "Failed to verify OTP"}), 500

    return jsonify({"message": "OTP verified"})

# ---------------------------
# RESET PASSWORD
# ---------------------------

@app.route("/patient/reset_password", methods=["POST"])
def reset_password():

    data = request.get_json()
    email = data.get("email")

    # Check for verified OTP
    record = PasswordResetOTP.query.filter_by(email=email, verified=True).first()
    if not record:
        return jsonify({"error": "OTP verification required"}), 400

    if data.get("new_password") != data.get("confirm_password"):
        return jsonify({"error": "Passwords do not match"}), 400

    # Find patient
    patient = Patient.query.filter_by(email=email).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    # Update password safely
    try:
        patient.password = bcrypt.generate_password_hash(
            data.get("new_password")
        ).decode("utf-8")
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error updating password for {email}: {e}")
        return jsonify({"error": "Failed to update password"}), 500

    # Delete OTPs safely
    try:
        PasswordResetOTP.query.filter_by(email=email).delete()
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Error deleting OTPs for {email}: {e}")
        # Not critical to block password update, just log

    return jsonify({"message": "Password reset successful"})
# ---------------------------
# ADMIN DASHBOARD
# ---------------------------

@app.route("/admin/dashboard")
def admin_dashboard():

    return jsonify({
        "total_clinicians": Clinician.query.count(),
        "total_patients": Patient.query.count(),
        "active_cases": Patient.query.filter(
            Patient.is_active==True,
            Patient.status.in_(["attention", "critical"])
        ).count()
    })

@app.route("/admin/system_settings", methods=["GET"])
def get_system_settings():
    settings = AppSettings.query.first()

    return jsonify({
        "clinic_phone": settings.clinic_phone,
        "support_email": settings.support_email,
        "admin_phone": settings.admin_phone,
        "admin_email": settings.admin_email,
        "system_support_email": settings.system_support_email,
        "system_version": settings.system_version,
        "clinic_name": settings.clinic_name
    })


@app.route("/admin/system_settings", methods=["POST"])
def update_system_settings():
    data = request.get_json()
    settings = AppSettings.query.first()

    if not settings:
        settings = AppSettings()
        db.session.add(settings)

    settings.clinic_phone = data.get("clinic_phone", settings.clinic_phone)
    settings.support_email = data.get("support_email", settings.support_email)
    settings.admin_phone = data.get("admin_phone", settings.admin_phone)
    settings.admin_email = data.get("admin_email", settings.admin_email)
    settings.system_support_email = data.get("system_support_email", settings.system_support_email)
    settings.system_version = data.get("system_version", settings.system_version)
    settings.clinic_name = data.get("clinic_name", settings.clinic_name)

    db.session.commit()

    return jsonify({"message": "System settings updated successfully"})

# ---------------------------
# GET ALL CLINICIANS
# ---------------------------

@app.route("/admin/clinicians", methods=["GET"])
def get_all_clinicians():

    clinicians = Clinician.query.all()

    result = []

    for c in clinicians:
        result.append({
            "clinician_id": c.clinician_id,
            "name": c.name,
            "role": c.role,
            "email": c.email,
            "phone_number": c.phone_number,
            "is_active": c.is_active
        })

    return jsonify(result)


# ---------------------------
# CREATE CLINICIAN
# ---------------------------

@app.route("/admin/create_clinician", methods=["POST"])
def create_clinician():

    data = request.get_json()

    if Clinician.query.filter_by(clinician_id=data.get("clinician_id")).first():
        return jsonify({"error": "Clinician ID already exists"}), 400

    if Clinician.query.filter_by(email=data.get("email")).first():
        return jsonify({"error": "Email already exists"}), 400

    hashed_pw = bcrypt.generate_password_hash(
        data.get("phone_number")
    ).decode("utf-8")

    clinician = Clinician(
        clinician_id=data.get("clinician_id"),
        name=data.get("name"),
        role=data.get("role"),
        email=data.get("email"),
        phone_number=data.get("phone_number"),
        password=hashed_pw
    )

    db.session.add(clinician)

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({"message": "Clinician created successfully"})


# ---------------------------
# DEACTIVATE CLINICIAN
# ---------------------------

@app.route("/admin/clinician/deactivate", methods=["POST"])
def deactivate_clinician():

    data = request.get_json()

    clinician = Clinician.query.filter_by(
        clinician_id=data.get("clinician_id")
    ).first()

    if not clinician:
        return jsonify({"error": "Clinician not found"}), 404

    clinician.is_active = False

    db.session.commit()

    return jsonify({"message": "Clinician deactivated"})


# ---------------------------
# RESET CLINICIAN PASSWORD
# ---------------------------

@app.route("/admin/clinician/reset_password", methods=["POST"])
def reset_clinician_password():

    data = request.get_json()

    clinician = Clinician.query.filter_by(
        clinician_id=data.get("clinician_id")
    ).first()

    if not clinician:
        return jsonify({"error": "Clinician not found"}), 404

    new_pw = bcrypt.generate_password_hash(
        clinician.phone_number
    ).decode("utf-8")

    clinician.password = new_pw

    db.session.commit()

    return jsonify({"message": "Password reset to phone number"})


# ---------------------------
# GET ALL PATIENTS
# ---------------------------

@app.route("/admin/patients", methods=["GET"])
def get_all_patients():

    patients = Patient.query.all()

    result = []

    for p in patients:
        result.append({
            "patient_id": p.patient_id,
            "name": p.name,
            "email": p.email,
            "phone_number": p.phone_number,
            "status": p.status,
            "treatment_stage": p.treatment_stage,
            "is_active": p.is_active
        })

    return jsonify(result)


# ---------------------------
# DEACTIVATE PATIENT
# ---------------------------

@app.route("/admin/patient/deactivate", methods=["POST"])
def deactivate_patient():

    data = request.get_json()

    patient = Patient.query.filter_by(
        patient_id=data.get("patient_id")
    ).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    patient.is_active = False

    db.session.commit()

    return jsonify({"message": "Patient deactivated"})


# ---------------------------
# RESET PATIENT PASSWORD
# ---------------------------

@app.route("/admin/patient/reset_password", methods=["POST"])
def reset_patient_password():

    data = request.get_json()

    patient = Patient.query.filter_by(
        patient_id=data.get("patient_id")
    ).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    new_pw = bcrypt.generate_password_hash(
        patient.phone_number
    ).decode("utf-8")

    patient.password = new_pw

    db.session.commit()

    return jsonify({"message": "Patient password reset to phone number"})

# ---------------------------
# CREATE PATIENT
# ---------------------------

@app.route("/clinician/create_patient", methods=["POST"])
def create_patient():

    data = request.get_json()

    if Patient.query.filter_by(patient_id=data.get("patient_id")).first():
        return jsonify({"error": "Patient ID already exists"}), 400
    
    if Patient.query.filter_by(email=data.get("email")).first():
        return jsonify({"error": "Email already exists"}), 400

    hashed_pw = bcrypt.generate_password_hash(
        data.get("phone_number")
    ).decode("utf-8")

    patient = Patient(
        patient_id=data.get("patient_id"),
        name=data.get("name"),
        email=data.get("email"),
        phone_number=data.get("phone_number"),
        password=hashed_pw,
        created_by_clinician=data.get("clinician_id")
    )

    db.session.add(patient)

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error creating patient {data.get('patient_id')}: {e}")
        return jsonify({"error": "Failed to create patient"}), 500

    return jsonify({"message": "Patient account created"})
# ---------------------------
# UPDATE PATIENT
# ---------------------------

@app.route("/clinician/update_patient", methods=["POST"])
def update_patient():

    valid_stages = PATIENT_STAGES

    valid_status = ["on track", "attention", "critical"]

    data = request.get_json()

    patient = Patient.query.filter_by(patient_id=data.get("patient_id")).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    stage = data.get("stage", patient.treatment_stage)
    if stage not in valid_stages:
        return jsonify({"error": "Invalid stage"}), 400

    status = data.get("status", patient.status)
    if status not in valid_status:
        return jsonify({"error": "Invalid status"}), 400

    patient.treatment_stage = stage
    patient.status = status

    history = TreatmentHistory(
        patient_id=patient.patient_id,
        stage=stage,
        status=status,
        updated_by=data.get("clinician_id"),
        notes=data.get("notes", "")
    )

    db.session.add(history)

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Error updating patient {patient.patient_id}: {e}")
        return jsonify({"error": "Failed to update patient"}), 500

    return jsonify({"message": "Patient updated"})

# ---------------------------
# CLINICIAN DEACTIVATE PATIENT
# ---------------------------
@app.route("/clinician/patient/deactivate", methods=["POST"])
def clinician_deactivate_patient():
    data = request.get_json()
    patient = Patient.query.filter_by(patient_id=data.get("patient_id")).first()
    
    if not patient:
        return jsonify({"error": "Patient not found"}), 404
    
    patient.is_active = False
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to deactivate patient"}), 500
    
    return jsonify({"message": "Patient deactivated successfully"})

# ---------------------------
# CLINICIAN SEND MESSAGE TO PATIENT
# ---------------------------
@app.route("/clinician/patient/send_message", methods=["POST"])
def clinician_send_message():
    data = request.get_json()
    patient = Patient.query.filter_by(patient_id=data.get("patient_id")).first()
    
    if not patient:
        return jsonify({"error": "Patient not found"}), 404
    
    # Create a notification for the patient using PatientNotifications model
    notification = PatientNotifications(
        patient_id=patient.patient_id,
        message=data.get("message", "You have a new message from your clinician."),
        type=NotificationType.APPOINTMENT
    )
    
    try:
        db.session.add(notification)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Error sending message: {e}")
        return jsonify({"error": "Failed to send message"}), 500
    
    return jsonify({"message": "Message sent successfully"})

# ---------------------------
# SCHEDULE APPOINTMENT
# ---------------------------

@app.route("/clinician/schedule_appointment", methods=["POST"])
def schedule_appointment():

    data = request.get_json()

    patient = Patient.query.filter_by(patient_id=data.get("patient_id")).first()
    if not patient:
        return jsonify({"error": "Patient does not exist"}), 404

    # --------------------------
    # Validate appointment date
    # --------------------------
    try:
        date_obj = datetime.strptime(data.get("date"), "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid date format (YYYY-MM-DD required)"}), 400

    # --------------------------
    # Validate appointment time (HH:MM)
    # --------------------------
    time_str = data.get("time", "NA")
    if time_str:
        try:
            datetime.strptime(time_str, "%H:%M")  # expects 24-hour format like 14:30
        except ValueError:
            return jsonify({"error": "Invalid time format (HH:MM expected)"}), 400
    else:
        time_str = "NA"
    # --------------------------
    # Create Appointment object
    # --------------------------
    appointment = Appointment(
        patient_id=data.get("patient_id"),
        clinician_id=data.get("clinician_id"),
        appointment_date=date_obj,
        appointment_time=time_str,
        appointment_type=data.get("type"),
        notes=data.get("notes", "")
    )

    db.session.add(appointment)

    # --------------------------
    # Commit with error handling
    # --------------------------
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({"message": "Appointment scheduled"})



@app.route("/appointment/delete/<int:appointment_id>", methods=["DELETE"])
def delete_appointment(appointment_id):

    appointment = Appointment.query.get(appointment_id)

    if not appointment:
        return jsonify({"error": "Appointment not found"}), 404

    db.session.delete(appointment)
    db.session.commit()

    return jsonify({"message": "Appointment deleted"})

@app.route("/appointment/reschedule", methods=["PUT"])
def reschedule_appointment():

    data = request.get_json()

    appointment = Appointment.query.get(data.get("appointment_id"))

    if not appointment:
        return jsonify({"error": "Appointment not found"}), 404

    appointment.appointment_date = datetime.strptime(
        data.get("date"), "%Y-%m-%d"
    ).date()

    appointment.appointment_time = data.get("time")

    db.session.commit()

    return jsonify({"message": "Appointment rescheduled"})


# ---------------------------
# CLINICIAN DASHBOARD
# ---------------------------



@app.route("/clinician/patient/<patient_id>", methods=["GET"])
def clinician_patient_profile(patient_id):

    patient = Patient.query.filter_by(patient_id=patient_id).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    next_appointment = get_next_appointment(patient_id)

    latest_history = TreatmentHistory.query.filter_by(
        patient_id=patient_id
    ).order_by(TreatmentHistory.updated_at.desc()).first()

    latest_note = latest_history.notes if latest_history and latest_history.notes else ""

    return jsonify({
        "patient_id": patient.patient_id,
        "name": patient.name,
        "treatment_stage": patient.treatment_stage,
        "status": patient.status,
        "latest_note": latest_note,
        "next_appointment": next_appointment
    })

# ---------------------------
# PATIENT DASHBOARD
# ---------------------------

@app.route("/patient/dashboard/<patient_id>")
def patient_dashboard(patient_id):
    patient = Patient.query.filter_by(patient_id=patient_id).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    stages = PATIENT_STAGES
    current_index = stages.index(patient.treatment_stage) if patient.treatment_stage in stages else 0
    progress = int(((current_index + 1) / len(stages)) * 100)

    appointment = get_next_appointment(patient_id)
    clinician = Clinician.query.filter_by(clinician_id=patient.created_by_clinician).first()

    # Timeline status logic
    timeline = []
    for i, stage in enumerate(stages):
        status = "Upcoming"
        active = False
        if i < current_index:
            status = "Completed"
        elif i == current_index:
            status = "In Progress"
            active = True
        timeline.append({"phase": stage, "status": status, "active": active})

    # Generate daily tip based on treatment stage
    daily_tips = {
        "Pre-treatment": "Start your treatment journey! Remember to clean your teeth before putting on aligners.",
        "Phase 1 Treatment": "You're making progress! Wear your aligners for 22+ hours daily for best results.",
        "Phase 2 Treatment": "Great progress! Remember to change your aligners as instructed by your doctor.",
        "Refinement": "Almost there! Keep wearing your aligners to ensure perfect results.",
        "Retention": "Maintenance phase! Remember to wear your retainer as directed to maintain your new smile."
    }
    daily_tip = daily_tips.get(patient.treatment_stage, "Keep wearing your aligners consistently for the best treatment outcome!")
    
    return jsonify({
        "name": patient.name,
        "treatment_phase": patient.treatment_stage,
        "current_tray": patient.current_tray,
        "total_trays": patient.total_trays,
        "compliance": f"{patient.compliance_rate}%",
        "progress_percent": progress,
        "next_appointment": appointment,
        "timeline": timeline,
        "doctor_name": clinician.name if clinician else "Your Doctor",
        "daily_tip": daily_tip
    })


# ---------------------------
# PATIENT PROGRESS
# ---------------------------

@app.route("/patient/progress/<patient_id>")
def patient_progress(patient_id):

    patient = Patient.query.filter_by(patient_id=patient_id).first()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    stages = PATIENT_STAGES
    current_stage = patient.treatment_stage

    result = []

    for stage in stages:

        status = "pending"

        if stage == current_stage:
            status = "current"

        history = TreatmentHistory.query.filter_by(
            patient_id=patient_id,
            stage=stage
        ).first()

        if history:
            status = "done"

        result.append({
            "stage": stage,
            "status": status
        })

    completed = len([r for r in result if r["status"] == "done"])
    percent = int((completed / len(stages)) * 100)

    return jsonify({
        "progress_percent": percent,
        "stages": result
    })


# ---------------------------
# PATIENT APPOINTMENTS
# ---------------------------

@app.route("/patient/appointments/<patient_id>")
def patient_appointments(patient_id):

    today = datetime.utcnow().date()

    upcoming = Appointment.query.filter(
        Appointment.patient_id == patient_id,
        Appointment.appointment_date >= today
    ).all()

    past = Appointment.query.filter(
        Appointment.patient_id == patient_id,
        Appointment.appointment_date < today
    ).all()

    upcoming_list = []

    for a in upcoming:

        time = a.appointment_time if a.appointment_time else "NA"
        clinician = Clinician.query.filter_by(clinician_id=a.clinician_id).first()
        clinician_name = clinician.name if clinician else None

        upcoming_list.append({
            "date": str(a.appointment_date),
            "time": time,
            "type": a.appointment_type,
            "status": a.status,
            "clinician_name": clinician_name
        })

    past_list = []

    for a in past:
        clinician = Clinician.query.filter_by(clinician_id=a.clinician_id).first()
        clinician_name = clinician.name if clinician else None   

        past_list.append({
            "date": str(a.appointment_date),
            "type": a.appointment_type,
            "status": "completed",
            "clinician_name": clinician_name
        })

    return jsonify({
        "upcoming": upcoming_list,
        "past": past_list
    })

# ---------------------------
# PATIENT NOTIFICATIONS / CARE REMINDERS
# ---------------------------
@app.route("/patient/notification/add", methods=["POST"])
def add_notification():
    data = request.get_json()

    patient_id = data.get("patient_id")
    type_ = data.get("type")
    message = data.get("message")
    severity = data.get("severity")
    appointment_id = data.get("appointment_id")
    issues = data.get("issues", [])

    # ----------------------------
    # Map issues to severity
    # ----------------------------
    ISSUE_SEVERITY = {
        "Loose Bracket / Band": 6,
        "Poking Wire": 7,
        "Lost Aligner": 5,
        "Severe Pain": 9,
        "Swollen Gums": 6,
        "Broken Appliance": 8
    }

    # If frontend sends issues list and severity not sent explicitly
    if issues and severity is None:
        severity = max([ISSUE_SEVERITY.get(i, 5) for i in issues])

    # If severity comes as string from frontend, convert safely
    if severity is not None:
        try:
            severity = int(severity)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid severity format"}), 400

    # If issues selected, use them as message
    message = ", ".join(issues) if issues else message

    # ----------------------------
    # Validate notification type
    # ----------------------------
    if type_ not in [e.value for e in NotificationType]:
        return jsonify({"error": "Invalid notification type"}), 400

    clinician_label = None

    # ----------------------------
    # Handle report issue severity + patient status update
    # ----------------------------
    if type_ == NotificationType.REPORT_ISSUE.value:
        if severity is None or not (1 <= severity <= 10):
            return jsonify({"error": "Invalid severity (1-10 required)"}), 400

        clinician_label = (
            ClinicianLabel.ATTENTION
            if severity <= 6
            else ClinicianLabel.CRITICAL
        )

        # Update patient status so clinician dashboard can show attention/critical
        patient = Patient.query.filter_by(patient_id=patient_id).first()
        if patient:
            patient.status = "attention" if severity <= 6 else "critical"
            patient.updated_at = datetime.utcnow()

    notif = PatientNotifications(
        patient_id=patient_id,
        type=NotificationType(type_),
        message=message,
        related_appointment_id=appointment_id,
        report_severity=severity,
        clinician_label=clinician_label
    )

    db.session.add(notif)

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error adding notification for {patient_id}: {e}")
        return jsonify({"error": "Failed to add notification"}), 500

    logging.info(f"Notification added for patient {patient_id}, type={type_}, severity={severity}")

    return jsonify({
        "message": "Notification added successfully",
        "clinician_label": clinician_label.value if clinician_label else None
    })


@app.route("/patient/notifications/<patient_id>")
def get_notifications(patient_id):
    filters = request.args.getlist("type")  # ?type=oral_hygiene&type=appointment
    query = PatientNotifications.query.filter_by(patient_id=patient_id)

    if filters:
         valid_filters = [f for f in filters if f in [e.value for e in NotificationType]]
         query = query.filter(
             PatientNotifications.type.in_([NotificationType(v) for v in valid_filters])
             )

    notifications = query.order_by(PatientNotifications.created_at.desc()).all()

    result = []
    for n in notifications:
        result.append({
            "id": n.id,
            "type": n.type.value,
            "message": n.message,
            "appointment_id": n.related_appointment_id,
            "report_severity": n.report_severity,
            "clinician_label": n.clinician_label.value if n.clinician_label else None,
            "is_read": n.is_read,
            "created_at": n.created_at.strftime("%Y-%m-%d %H:%M:%S")
        })

    return jsonify(result)

@app.route("/patient/notification/settings/<patient_id>", methods=["GET"])
def get_notification_settings(patient_id):
    settings = PatientNotificationSettings.query.filter_by(patient_id=patient_id).first()

    if not settings:
        return jsonify({
            "patient_id": patient_id,
            "oral_hygiene": True,
            "appliance_care": True,
            "appointment": True
        })

    return jsonify({
        "patient_id": patient_id,
        "oral_hygiene": settings.oral_hygiene,
        "appliance_care": settings.appliance_care,
        "appointment": settings.appointment
    })


@app.route("/patient/notification/settings", methods=["POST"])
def update_notification_settings():
    data = request.get_json()
    patient_id = data.get("patient_id")

    settings = PatientNotificationSettings.query.filter_by(patient_id=patient_id).first()
    if not settings:
        settings = PatientNotificationSettings(patient_id=patient_id)
        db.session.add(settings)

    for field in ["oral_hygiene", "appliance_care", "appointment"]:
        if field in data:
            setattr(settings, field, bool(data[field]))

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        print(f"Error updating notification settings for patient {patient_id}: {e}")
        return jsonify({"error": "Failed to update settings"}), 500

    logging.info(f"Notification settings updated for patient {patient_id}: { {field: getattr(settings, field) for field in ['oral_hygiene','appliance_care','appointment']} }")
    return jsonify({"message": "Settings updated successfully"})


@app.route("/patient/notification/read/<int:notif_id>", methods=["POST"])
def mark_notification_read(notif_id):
    notif = PatientNotifications.query.get(notif_id)
    if not notif:
        return jsonify({"error": "Notification not found"}), 404

    notif.is_read = True

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error marking notification {notif_id} as read: {e}")
        return jsonify({"error": "Failed to mark notification"}), 500
    
    logging.info(f"Notification {notif_id} marked as read for patient {notif.patient_id}")
    return jsonify({"message": "Notification marked as read"})
# ---------------------------
# SCHEDULER SETUP
# ---------------------------

scheduler = BackgroundScheduler()

# Daily reminders at 7:30 AM IST
scheduler.add_job(
    id='daily_reminders',
    func=send_daily_reminders,
    trigger='cron',
    hour=7,
    minute=30,
    timezone=timezone('Asia/Kolkata')
)

# Optional: OTP cleanup at midnight IST
def cleanup_expired_otps():
    with app.app_context():
        try:
            PasswordResetOTP.query.filter(
                (PasswordResetOTP.expires_at < datetime.utcnow()) |
                ((PasswordResetOTP.verified == True) &
                 (PasswordResetOTP.expires_at < datetime.utcnow() - timedelta(days=1)))
            ).delete()
            db.session.commit()
            logging.info("Expired OTPs cleaned up.")
        except Exception as e:
            db.session.rollback()
            logging.error(f"Error cleaning up expired OTPs: {e}")

scheduler.add_job(
    id='cleanup_otps',
    func=cleanup_expired_otps,
    trigger='cron',
    hour=0,
    minute=0,
    timezone=timezone('Asia/Kolkata')
)

# ---------------------------
# CHATBOT ENDPOINT USING SCORING
# ---------------------------

@app.route("/chatbot", methods=["POST"])
def chatbot():
    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"reply": "Please enter a message."}), 400

    results = find_faq_answer(user_message)
    reply = results[0]["answer"] if results else "Sorry, I don't have an answer for that."
    
    return jsonify({
        "reply": reply,
        "source": "FAQ"
    })

# ---------------------------
# OTP & RESET PASSWORD APIs
# ---------------------------

@app.route('/signup', methods=['POST'])
def global_signup():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'patient').lower()
    
    if not all([name, email, password]):
        return jsonify({"error": "Name, email, and password are required"}), 400
        
    # Ensure email is unique
    if Patient.query.filter_by(email=email).first() or Clinician.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 400
        
    # Need to verify OTP before creating account?
    # Alternatively, the flow is: /send_otp -> /verify_otp -> /signup
    # Let's assume the frontend will only call this if OTP was verified.
    # We check if an OTP was verified for this email.
    reset_entry = PasswordResetOTP.query.filter_by(email=email, verified=True).first()
    if not reset_entry:
        return jsonify({"error": "Email not verified via OTP"}), 400
        
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    
    if role == 'clinician':
        clinician_id = f"C{random.randint(1000, 9999)}"
        new_clinician = Clinician(
            clinician_id=clinician_id,
            name=name,
            email=email,
            password=hashed_password,
            role="clinician"
        )
        db.session.add(new_clinician)
    else:
        patient_id = f"P{random.randint(1000, 9999)}"
        new_patient = Patient(
            patient_id=patient_id,
            name=name,
            email=email,
            password=hashed_password
        )
        db.session.add(new_patient)
        
    db.session.delete(reset_entry)
    db.session.commit()
    return jsonify({"message": "Account created successfully", "success": True})

@app.route('/send_otp', methods=['POST'])
def global_send_otp():
    data = request.get_json()
    email = data.get('email')
    action = data.get('action', 'reset') # 'reset' or 'signup'
    
    if not email:
        return jsonify({"error": "Email is required"}), 400
        
    patient = Patient.query.filter_by(email=email).first()
    clinician = Clinician.query.filter_by(email=email).first()
    
    if action == 'reset':
        if not patient and not clinician:
            return jsonify({"error": "Email not found"}), 404
    elif action == 'signup':
        if patient or clinician:
            return jsonify({"error": "Email already registered"}), 400

    otp = ''.join(random.choices(string.digits, k=6))
    
    reset_entry = PasswordResetOTP.query.filter_by(email=email).first()
    if not reset_entry:
        reset_entry = PasswordResetOTP(email=email)
        db.session.add(reset_entry)
        
    reset_entry.otp = otp
    reset_entry.expires_at = datetime.utcnow() + timedelta(minutes=15)
    reset_entry.verified = False
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error", "details": str(e)}), 500
        
    user_id = "N/A"
    name = "New User"
    role = "User"
    
    if patient:
        user_id = patient.patient_id
        name = patient.name
        role = "Patient"
    elif clinician:
        user_id = clinician.clinician_id
        name = clinician.name
        role = "Clinician"

    send_email_otp(email, otp, user_id=user_id, name=name, role=role)
    
    return jsonify({"message": "OTP sent successfully"})

@app.route('/verify_otp', methods=['POST'])
def global_verify_otp():
    data = request.get_json()
    email = data.get('email')
    otp = data.get('otp')
    
    if not email or not otp:
        return jsonify({"error": "Email and OTP are required"}), 400
        
    reset_entry = PasswordResetOTP.query.filter_by(email=email).first()
    if not reset_entry:
        return jsonify({"error": "No OTP requested for this email"}), 400
        
    if reset_entry.expires_at < datetime.utcnow():
        return jsonify({"error": "OTP has expired"}), 400
        
    if reset_entry.otp != otp:
        return jsonify({"error": "Invalid OTP"}), 400
        
    reset_entry.verified = True
    db.session.commit()
    
    return jsonify({"message": "OTP verified successfully"})

@app.route('/reset_password', methods=['POST'])
def global_reset_password():
    data = request.get_json()
    email = data.get('email')
    new_password = data.get('new_password')
    
    if not email or not new_password:
        return jsonify({"error": "Email and new password are required"}), 400
        
    reset_entry = PasswordResetOTP.query.filter_by(email=email).first()
    if not reset_entry or not reset_entry.verified:
        return jsonify({"error": "Must verify OTP first"}), 400
        
    patient = Patient.query.filter_by(email=email).first()
    clinician = Clinician.query.filter_by(email=email).first()
    hashed_password = bcrypt.generate_password_hash(new_password).decode('utf-8')
    
    if patient:
        patient.password = hashed_password
    elif clinician:
        clinician.password = hashed_password
    else:
        return jsonify({"error": "User not found"}), 404
        
    db.session.delete(reset_entry)
    db.session.commit()
    
    return jsonify({"message": "Password reset successfully"})

# ---------------------------
# ADMIN SETTINGS APIs
# ---------------------------

@app.route("/admin/profile/<admin_id>", methods=["GET"])
def get_admin_profile(admin_id):

    admin = Admin.query.filter_by(admin_id=admin_id).first()

    if not admin:
        return jsonify({"error": "Admin not found"}), 404

    return jsonify({
        "admin_id": admin.admin_id,
        "name": admin.name,
        "email": admin.email,
        "phone_number": admin.phone_number
    })


@app.route("/admin/profile/update", methods=["POST"])
def update_admin_profile():

    data = request.get_json()

    admin = Admin.query.filter_by(admin_id=data.get("admin_id")).first()

    if not admin:
        return jsonify({"error": "Admin not found"}), 404

    admin.name = data.get("name")
    admin.email = data.get("email")
    admin.phone_number = data.get("phone_number")

    db.session.commit()

    return jsonify({"message": "Profile updated successfully"})


@app.route("/admin/change_password", methods=["POST"])
def change_admin_password():

    data = request.get_json()

    admin = Admin.query.filter_by(admin_id=data.get("admin_id")).first()

    if not admin:
        return jsonify({"error": "Admin not found"}), 404

    if not bcrypt.check_password_hash(admin.password, data.get("old_password")):
        return jsonify({"error": "Old password incorrect"}), 400

    new_pw = bcrypt.generate_password_hash(
        data.get("new_password")
    ).decode("utf-8")

    admin.password = new_pw

    db.session.commit()

    return jsonify({"message": "Password changed successfully"})

# ---------------------------
# SYSTEM SUPPORT INFO
# ---------------------------

@app.route("/system/support", methods=["GET"])
def get_system_support():
    settings = AppSettings.query.first()

    return jsonify({
        "admin_phone": settings.admin_phone,
        "support_email": settings.system_support_email,
        "app_version": settings.system_version
    })

# ---------------------------
# NEW DASHBOARD ENDPOINTS
# ---------------------------

@app.route("/patient/report_issue", methods=["POST"])
def report_issue():
    data = request.get_json()
    new_issue = IssueReport(
        patient_id=data.get("patient_id"),
        issue_type=data.get("issue_type"),
        description=data.get("description"),
        photo_url=data.get("photo_url", "")
    )
    db.session.add(new_issue)
    try:
        db.session.commit()
        return jsonify({"message": "Issue reported successfully"})
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route("/patient/care_guide/<patient_id>", methods=["GET"])
def get_care_guide(patient_id):
    """Get personalized care guide based on patient's treatment stage"""
    patient = Patient.query.filter_by(patient_id=patient_id).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404
    
    # Base care tips for all patients
    care_tips = [
        {
            "icon": "clock",
            "title": "22-Hour Rule",
            "description": "You must wear your aligners for 22 hours every single day. Only take them out to eat, drink (anything other than water), and brush your teeth."
        },
        {
            "icon": "droplet",
            "title": "Cleaning Your Aligners",
            "description": "Brush your aligners gently with a soft toothbrush and clear, unscented antibacterial soap. Avoid toothpaste, as it can be abrasive and cloud the plastic."
        },
        {
            "icon": "shield",
            "title": "Keep Them Safe",
            "description": "Always keep your aligners in their case when they are not in your mouth. Never wrap them in a napkin, as they are easily thrown away."
        },
        {
            "icon": "alert",
            "title": "Hot Liquids Warning",
            "description": "Never drink hot tea, coffee, or hot water while wearing your aligners. The heat will warp the plastic and make them unusable."
        }
    ]
    
    # Add treatment-specific tips
    treatment_stage = patient.treatment_stage or "initial"
    
    if "phase" in treatment_stage.lower() or "1" in treatment_stage:
        care_tips.append({
            "icon": "info",
            "title": "Phase 1 Tip",
            "description": "During initial treatment, you may experience more discomfort. This is normal as your teeth begin to move. Use aligner chewies to help seat them properly."
        })
    else:
        care_tips.append({
            "icon": "info",
            "title": "Maintenance Tip",
            "description": "Remember to switch to new trays as instructed. Keep your old trays in a safe place in case you need to go back."
        })
    
    return jsonify({
        "tips": care_tips,
        "treatment_stage": treatment_stage
    })

# ---------------------------
# PATIENT ISSUES
# ---------------------------
@app.route("/patient/issues/<patient_id>", methods=["GET"])
def get_patient_issues(patient_id):
    issues = IssueReport.query.filter_by(patient_id=patient_id).all()
    result = [{
        "id": issue.id,
        "issue_type": issue.issue_type,
        "description": issue.description,
        "status": issue.status,
        "created_at": issue.created_at.strftime("%Y-%m-%d %H:%M")
    } for issue in issues]
    return jsonify(result)

@app.route("/clinician/schedule/<clinician_id>", methods=["GET"])
def get_clinician_schedule(clinician_id):
    today = datetime.utcnow().date()
    # By default show today's schedule
    appointments = Appointment.query.filter_by(
        clinician_id=clinician_id, 
        appointment_date=today
    ).order_by(Appointment.appointment_time.asc()).all()
    
    result = []
    for apt in appointments:
        patient = Patient.query.filter_by(patient_id=apt.patient_id).first()
        result.append({
            "id": apt.id,
            "patient_id": apt.patient_id,
            "patient_name": patient.name if patient else "Unknown",
            "appointment_date": str(apt.appointment_date),
            "appointment_time": apt.appointment_time,
            "appointment_type": apt.appointment_type,
            "notes": apt.notes,
            "status": apt.status
        })
    return jsonify(result)

@app.route("/clinician/patients/<clinician_id>", methods=["GET"])
def get_clinician_patients(clinician_id):
    patients = Patient.query.filter_by(created_by_clinician=clinician_id).all()
    result = []
    for p in patients:
        result.append({
            "patient_id": p.patient_id,
            "name": p.name,
            "email": p.email,
            "phone_number": p.phone_number,
            "status": p.status,
            "treatment_stage": p.treatment_stage,
            "is_active": p.is_active,
            "updated_at": p.updated_at.strftime("%Y-%m-%d") if p.updated_at else None
        })
    return jsonify(result)

# ---------------------------
# ADMIN USER ACTIONS
# ---------------------------

@app.route("/admin/user/update", methods=["POST"])
def admin_update_user():
    data = request.get_json()
    user_id = data.get("id")
    role = data.get("role")
    
    if role == "patient":
        user = Patient.query.filter_by(patient_id=user_id).first()
    elif role == "clinician":
        user = Clinician.query.filter_by(clinician_id=user_id).first()
    elif role == "admin":
        user = Admin.query.filter_by(admin_id=user_id).first()
    else:
        return jsonify({"error": "Invalid role"}), 400

    if not user:
        return jsonify({"error": "User not found"}), 404

    user.name = data.get("name", user.name)
    user.email = data.get("email", user.email)
    if hasattr(user, 'phone_number') and "phone_number" in data:
        user.phone_number = data["phone_number"]
    
    if role in ["patient", "clinician"] and "status" in data:
        user.is_active = data.get("status") == "Active"

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({"message": "User updated successfully"})

@app.route("/admin/user/delete/<role>/<user_id>", methods=["DELETE"])
def admin_delete_user(role, user_id):
    if role == "patient":
        user = Patient.query.filter_by(patient_id=user_id).first()
        # Clean up related records for patient if needed, or just let cascade work
        # For simplicity in this demo, we'll just delete the user
    elif role == "clinician":
        user = Clinician.query.filter_by(clinician_id=user_id).first()
    elif role == "admin":
        user = Admin.query.filter_by(admin_id=user_id).first()
    else:
        return jsonify({"error": "Invalid role"}), 400

    if not user:
        return jsonify({"error": "User not found"}), 404

    try:
        db.session.delete(user)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({"message": "User deleted successfully"})


@app.route("/admin/user/reset_password", methods=["POST"])
def admin_reset_user_password():
    data = request.get_json()
    user_id = data.get("id")
    role = data.get("role")
    
    if role == "patient":
        user = Patient.query.filter_by(patient_id=user_id).first()
    elif role == "clinician":
        user = Clinician.query.filter_by(clinician_id=user_id).first()
    elif role == "admin":
        user = Admin.query.filter_by(admin_id=user_id).first()
    else:
        return jsonify({"error": "Invalid role"}), 400

    if not user:
        return jsonify({"error": "User not found"}), 404

    # Default reset password to phone number or '123456'
    temp_pw = getattr(user, 'phone_number', '123456')
    if not temp_pw: temp_pw = '123456'
    
    user.password = bcrypt.generate_password_hash(temp_pw).decode("utf-8")
    
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({"message": f"Password reset successfully for {user.name}. The new temporary passkey is their registered phone number (or '123456' if not set)."})

@app.route("/admin/user/create", methods=["POST"])
def admin_create_user():
    data = request.get_json()
    role = data.get("role")
    user_id = data.get("id")
    
    if not role or not user_id:
        return jsonify({"error": "Role and ID are required"}), 400

    # Same passkey logic: phone or default
    temp_pw = data.get("phone_number", "123456")
    if not temp_pw: temp_pw = "123456"
    hashed_pw = bcrypt.generate_password_hash(temp_pw).decode("utf-8")
    
    if role == "patient":
        if Patient.query.filter_by(patient_id=user_id).first():
            return jsonify({"error": "Patient ID already exists"}), 400
        new_user = Patient(
            patient_id=user_id,
            name=data.get("name"),
            email=data.get("email"),
            phone_number=data.get("phone_number"),
            password=hashed_pw,
            is_active=True
        )
    elif role == "clinician":
        if Clinician.query.filter_by(clinician_id=user_id).first():
            return jsonify({"error": "Clinician ID already exists"}), 400
        new_user = Clinician(
            clinician_id=user_id,
            name=data.get("name"),
            role=data.get("role_type", "Assistant"),
            email=data.get("email"),
            phone_number=data.get("phone_number"),
            password=hashed_pw,
            is_active=True
        )
    elif role == "admin":
        if Admin.query.filter_by(admin_id=user_id).first():
            return jsonify({"error": "Admin ID already exists"}), 400
        new_user = Admin(
            admin_id=user_id,
            name=data.get("name"),
            email=data.get("email"),
            phone_number=data.get("phone_number"),
            password=hashed_pw
        )
    else:
        return jsonify({"error": "Invalid role"}), 400

    db.session.add(new_user)
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({"message": f"{role.capitalize()} created successfully"})

@app.route("/admin/profile/update", methods=["POST"])
def admin_profile_update():
    data = request.get_json()
    admin_id = data.get("id")
    
    admin = Admin.query.filter_by(admin_id=admin_id).first()
    if not admin:
        return jsonify({"error": "Admin not found"}), 404

    admin.name = data.get("name", admin.name)
    admin.email = data.get("email", admin.email)
    admin.phone_number = data.get("phone", admin.phone_number)

    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({
        "message": "Profile updated successfully",
        "user": {
            "id": admin.admin_id,
            "name": admin.name,
            "email": admin.email,
            "role": "admin",
            "phone": admin.phone_number
        }
    })

@app.route("/admin/analytics/overview", methods=["GET"])
def admin_analytics_overview():
    # Only use database dates as they are now backfilled or real
    all_users_list = Patient.query.all() + Clinician.query.all() + Admin.query.all()
    
    patient_count = Patient.query.count()
    clinician_count = Clinician.query.count()
    admin_count = Admin.query.count()
    total_users = patient_count + clinician_count + admin_count

    # Group by REAL database created_at
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    # We'll show "New Users" per month (this month's growth) which is better for a BarChart
    growth_map = {m: 0 for m in months}
    
    current_year = 2026
    
    for u in all_users_list:
        if u.created_at and u.created_at.year == current_year:
            m_idx = u.created_at.month - 1
            growth_map[months[m_idx]] += 1
        elif u.created_at and u.created_at.year < current_year:
            # Historically added users don't show as NEW this year, or can be in Jan
            growth_map["Jan"] += 1
        else:
            # Fallback if no date (though backfill should have fixed it)
            growth_map["Jan"] += 1

    monthly_data = []
    for m in months:
        # Non-cumulative: strictly how many added that month
        monthly_data.append({"month": m, "users": growth_map[m]})

    return jsonify({
        "total_patients": patient_count,
        "total_clinicians": clinician_count,
        "total_admins": admin_count,
        "total_users": total_users,
        "growth": monthly_data,
        "active_ai_usage": 94.5,
        "system_uptime": 99.99
    })

@app.route("/admin/users", methods=["GET"])
def get_all_users():
    patients = Patient.query.all()
    clinicians = Clinician.query.all()
    admins = Admin.query.all()
    
    result = []
    for p in patients:
        result.append({"id": p.patient_id, "name": p.name, "email": p.email, "role": "patient", "status": "Active" if p.is_active else "Inactive", "lastLogin": "N/A"})
    for c in clinicians:
        result.append({"id": c.clinician_id, "name": c.name, "email": c.email, "role": "clinician", "status": "Active" if c.is_active else "Inactive", "lastLogin": "N/A"})
    for a in admins:
        result.append({"id": a.admin_id, "name": a.name, "email": a.email, "role": "admin", "status": "Active", "lastLogin": "N/A"})
        
    return jsonify(result)

@app.route("/admin/system_settings", methods=["GET", "POST"])
def manage_system_settings():
    settings = AppSettings.query.first()
    if not settings:
        settings = AppSettings()
        db.session.add(settings)
        db.session.commit()
    
    if request.method == "POST":
        data = request.get_json()
        settings.clinic_name = data.get("clinic_name", settings.clinic_name)
        settings.support_email = data.get("support_email", settings.support_email)
        settings.admin_phone = data.get("admin_phone", settings.admin_phone)
        
        # Toggles
        settings.enable_public_registration = data.get("enable_public_registration", settings.enable_public_registration)
        settings.ai_diagnostic_assistant = data.get("ai_diagnostic_assistant", settings.ai_diagnostic_assistant)
        settings.sms_reminders = data.get("sms_reminders", settings.sms_reminders)
        settings.maintenance_mode = data.get("maintenance_mode", settings.maintenance_mode)
        
        db.session.commit()
        return jsonify({"message": "Settings updated successfully"})
        
    return jsonify({
        "clinic_name": settings.clinic_name,
        "support_email": settings.support_email,
        "admin_phone": settings.admin_phone,
        "enable_public_registration": settings.enable_public_registration,
        "ai_diagnostic_assistant": settings.ai_diagnostic_assistant,
        "sms_reminders": settings.sms_reminders,
        "maintenance_mode": settings.maintenance_mode
    })

@app.route("/admin/system_alerts", methods=["GET"])
def get_system_alerts():
    # Admin sees all pending issue reports as 'System Alerts'
    alerts = IssueReport.query.order_by(IssueReport.created_at.desc()).all()
    result = []
    for alert in alerts:
        result.append({
            "id": alert.id,
            "patient_id": alert.patient_id,
            "type": alert.issue_type,
            "message": alert.description,
            "status": alert.status,
            "time": alert.created_at.strftime("%Y-%m-%d %H:%M:%S")
        })
    return jsonify(result)

@app.route("/admin/system_alerts/resolve/<int:alert_id>", methods=["POST"])
def resolve_system_alert(alert_id):
    alert = IssueReport.query.get(alert_id)
    if not alert:
        return jsonify({"error": "Alert not found"}), 404
    alert.status = "Resolved"
    db.session.commit()
    return jsonify({"message": "Alert marked as resolved"})

@app.route("/clinician/dashboard/<clinician_id>", methods=["GET"])
def get_clinician_dashboard(clinician_id):
    today = datetime.utcnow().date()
    
    patients_count = Patient.query.filter_by(created_by_clinician=clinician_id).count()
    appointments_today = Appointment.query.filter_by(clinician_id=clinician_id, appointment_date=today).count()
    
    recent_patients = Patient.query.filter_by(created_by_clinician=clinician_id).order_by(Patient.updated_at.desc()).limit(5).all()
    
    schedule = Appointment.query.filter_by(clinician_id=clinician_id, appointment_date=today).order_by(Appointment.appointment_time.asc()).all()
    
    return jsonify({
        "total_patients": patients_count,
        "appointments_today": appointments_today,
        "need_attention": Patient.query.filter_by(created_by_clinician=clinician_id).filter(Patient.status.in_(["critical", "attention"])).count(),
        "recent_patients": [{
            "patient_id": p.patient_id,
            "name": p.name,
            "status": p.status,
            "treatment_stage": p.treatment_stage,
            "updated_at": p.updated_at.strftime("%b %d")
        } for p in recent_patients],
        "today_schedule": [{
            "time": apt.appointment_time,
            "patient_name": Patient.query.filter_by(patient_id=apt.patient_id).first().name if Patient.query.filter_by(patient_id=apt.patient_id).first() else "Unknown",
            "type": apt.appointment_type
        } for apt in schedule]
    })

@app.route("/clinician/add_patient", methods=["POST"])
def clinician_add_patient():
    data = request.get_json()
    clinician_id = data.get("clinician_id")
    patient_id = data.get("patient_id")
    
    if Patient.query.filter_by(patient_id=patient_id).first():
        return jsonify({"error": "Patient ID already exists"}), 400
        
    temp_pw = data.get("phone_number", "123456")
    hashed_pw = bcrypt.generate_password_hash(temp_pw).decode("utf-8")
    
    new_patient = Patient(
        patient_id=patient_id,
        name=data.get("name"),
        email=data.get("email"),
        phone_number=data.get("phone_number"),
        password=hashed_pw,
        created_by_clinician=clinician_id,
        treatment_stage=data.get("treatment_stage", "Pre-treatment"),
        status="On Track"
    )
    db.session.add(new_patient)
    db.session.commit()
    return jsonify({"message": "Patient added successfully", "patient": {"name": new_patient.name, "id": new_patient.patient_id}})

@app.route("/clinician/schedule/add", methods=["POST"])
def clinician_add_schedule():
    data = request.get_json()
    
    # Check if patient exists
    patient = Patient.query.filter_by(patient_id=data.get("patient_id")).first()
    if not patient:
        return jsonify({"error": "Patient not found"}), 404
        
    date_str = data.get("appointment_date")
    try:
        appt_date = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Invalid date format. Use YYYY-MM-DD"}), 400
        
    new_app = Appointment(
        patient_id=data.get("patient_id"),
        clinician_id=data.get("clinician_id"),
        appointment_date=appt_date,
        appointment_time=data.get("appointment_time"),
        appointment_type=data.get("appointment_type", "Checkup"),
        status="scheduled"
    )
    db.session.add(new_app)
    db.session.commit()
    return jsonify({"message": "Appointment scheduled successfully"})


# ---------------------------
# RUN SERVER
# ---------------------------

# ---------------------------
# OLLAMA LLM INTEGRATION
# ---------------------------
import requests

# Simple in-memory cache for LLM responses
ollama_cache = {}

def get_ollama_response(prompt, model="qwen3:4b"):
    """
    Get response from Ollama LLM server.
    Caches responses to improve speed for repeated questions.
    Uses 'keep_alive' to keep model in memory.
    """
    ollama_url = "http://localhost:11434/api/generate"
    
    # Check cache first
    cache_key = f"{model}:{prompt}"
    if cache_key in ollama_cache:
        print(f"DEBUG: Returning cached response for: {prompt[:50]}...", flush=True)
        return ollama_cache[cache_key]

    # Context for the orthodontic chatbot
    context = """You are an orthodontic AI assistant for a dental clinic called OrthoGuide. 
You help patients with questions about their aligner treatment, oral hygiene, 
appointment scheduling, and general orthodontic care. Be friendly, helpful, and concise.
If asked about medical advice, always recommend consulting with their clinician."""
    
    full_prompt = f"{context}\n\nUser: {prompt}\n\nAssistant:"
    
    try:
        response = requests.post(
            ollama_url,
            json={
                "model": model,
                "prompt": full_prompt,
                "stream": False,
                "keep_alive": "30m", # Keep model in memory for 30 minutes
                "options": {
                    "temperature": 0.7,
                    "top_p": 0.9
                }
            },
            timeout=120 # Increased timeout for slow models
        )
        
        if response.status_code == 200:
            answer = response.json().get("response", "")
            # Save to cache
            ollama_cache[cache_key] = answer
            return answer
        else:
            return None
    except Exception as e:
        print(f"Ollama error: {e}")
        return None


@app.route("/patient/chatbot", methods=["POST"])
def patient_chatbot():
    data = request.get_json()
    user_message = data.get("message", "")
    patient_id = data.get("patient_id", "")
    
    if not user_message:
        return jsonify({"answer": "Please say something!"}), 400
    
    source = "faq"
    answer = ""
    
    # First try Ollama LLM (Qwen3:4B)
    llm_response = get_ollama_response(user_message)
    
    if llm_response:
        answer = llm_response
        source = "llm"
    else:
        # Fallback to FAQ if Ollama is not available
        results = find_faq_answer(user_message)
        answer = results[0]["answer"] if results else "I'm sorry, I don't have an answer for that. Please try again or contact your clinician."
    
    # Save message to database
    if patient_id:
        try:
            # Save patient's message
            chat_msg_patient = ChatMessage(
                patient_id=patient_id,
                message=user_message,
                sender='patient'
            )
            db.session.add(chat_msg_patient)
            
            # Save bot's response
            chat_msg_bot = ChatMessage(
                patient_id=patient_id,
                message=answer,
                sender='bot'
            )
            db.session.add(chat_msg_bot)
            db.session.commit()
        except Exception as e:
            print(f"Error saving chat message: {e}")
            db.session.rollback()
    
    return jsonify({
        "answer": answer,
        "source": source
    })

@app.route("/patient/chat_history/<patient_id>", methods=["GET"])
def get_chat_history(patient_id):
    try:
        messages = ChatMessage.query.filter_by(patient_id=patient_id).order_by(ChatMessage.created_at.asc()).all()
        history = []
        for msg in messages:
            history.append({
                "message": msg.message,
                "sender": msg.sender if isinstance(msg.sender, str) else msg.sender.value if hasattr(msg.sender, 'value') else str(msg.sender),
                "created_at": msg.created_at.isoformat() if hasattr(msg.created_at, 'isoformat') else str(msg.created_at)
            })
        return jsonify(history)
    except Exception as e:
        print(f"Error fetching chat history: {e}")
        return jsonify({"error": "Failed to fetch chat history"}), 500

if __name__ == "__main__":
    try:
        with app.app_context():
            print("Initializing database...", flush=True)
            db.create_all()
            print("Database initialized.", flush=True)

        if not scheduler.running:
            print("Starting scheduler...", flush=True)
            scheduler.start()

        print("Server starting on http://10.110.80.71:5001", flush=True)
        app.run(debug=True, host="0.0.0.0", port=5001)
    except Exception as e:
        print(f"CRITICAL ERROR DURING STARTUP: {e}", flush=True)
        logging.error(f"Startup error: {e}")