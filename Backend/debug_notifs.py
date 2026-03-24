from app import app, db, Notification
with app.app_context():
    notifs = Notification.query.filter_by(user_id='C202', role='clinician').all()
    print(f"Count for C202-clinician: {len(notifs)}")
    for n in notifs:
        print(f"ID={n.id}, Read={n.is_read}, Msg={n.message[:20]}...")
    
    all_notifs = Notification.query.limit(10).all()
    print("\nRecent 10 notifs:")
    for n in all_notifs:
        print(f"User={n.user_id}, Role={n.role}, Read={n.is_read}")
