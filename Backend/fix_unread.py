from app import app, db, Notification
with app.app_context():
    notifs = Notification.query.filter_by(user_id='C202', role='clinician').all()
    for n in notifs:
        n.is_read = False
    db.session.commit()
    print(f"Set {len(notifs)} notifs for C202 to UNREAD")
