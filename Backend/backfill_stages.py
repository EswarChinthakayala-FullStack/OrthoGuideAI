from app import app, db, Patient, PATIENT_STAGES

with app.app_context():
    # Update status
    count_status = Patient.query.filter_by(status='On Track').update({Patient.status: 'on track'})
    print(f'Updated {count_status} status to "on track"')
    
    # Update stages again to be sure
    mapping = {
        'Bonding / First Trays': 'Bonding/ First Trays',
        'Finishing and Detailing': 'Finishing & Detailing',
        'Debonding and Retention': 'Debonding & Retention',
        'Pre-treatment': 'Initial Consultation'
    }
    
    for old, new in mapping.items():
        count = Patient.query.filter_by(treatment_stage=old).update({Patient.treatment_stage: new})
        if count > 0:
            print(f'Updated {count} patients from "{old}" to "{new}"')
    
    db.session.commit()
    print('Backfill complete.')
