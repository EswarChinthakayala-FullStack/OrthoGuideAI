from app import app, db, Notification
with app.app_context():
    all_notifs = Notification.query.all()
    print(f"Total Notifications: {len(all_notifs)}")
    for n in all_notifs:
        print(f"ID={n.id}, User={n.user_id}, Role={n.role}, Read={n.is_read}, Msg={n.message[:30]}...")
