from datetime import datetime, timedelta

import json

from app.models import AgentLog, Item, Match, Notification, User


def load_seed(db):
    users_data = [
        ("Aarav Sharma", "aarav@campus.demo", "555-0101"),
        ("Maya Patel", "maya@campus.demo", "555-0102"),
        ("Noah Kim", "noah@campus.demo", "555-0103"),
        ("Zara Khan", "zara@campus.demo", "555-0104"),
    ]
    users = []
    for name, email, phone in users_data:
        user = db.query(User).filter_by(email=email).first()
        if not user:
            user = User(name=name, email=email, phone=phone)
            db.add(user)
            db.flush()
        users.append(user)
    now = datetime.now().replace(second=0, microsecond=0)
    reports = [
        (0, "lost", "Blue student ID card", "Blue lanyard and a tiny star sticker on the back.", "ID Card", "Library", -4),
        (1, "lost", "Black wireless earbuds", "Black charging case with a small silver scratch.", "Electronics", "CSE Block", -7),
        (2, "lost", "Green campus notebook", "A5 notebook with handwritten calculus notes inside.", "Books", "Cafeteria", -2),
        (3, "lost", "Brown leather wallet", "Slim wallet with a red thread tucked inside.", "Wallet", "Hostel Block A", -1),
        (0, "lost", "Silver water bottle", "Metal bottle with a mountain decal.", "Accessories", "Sports Ground", -3),
        (2, "lost", "Android phone", "Dark case with a yellow moon sticker near the camera.", "Phone", "Library", -1),
        (1, "found", "Blue student ID card", "Blue lanyard, tiny star sticker on the back, found near the reading desks.", "ID Card", "Library", -3),
        (2, "found", "Black wireless earbuds", "Black charging case has a silver scratch on the side.", "Electronics", "CSE Block", -6),
        (3, "found", "Green campus notebook", "A5 notebook with calculus notes, found by the cafeteria tables.", "Books", "Cafeteria", -2),
        (0, "found", "Brown leather wallet", "Slim brown leather wallet; red thread tucked in the inside pocket.", "Wallet", "Hostel Block A", -1),
        (1, "found", "Blue water bottle", "Reusable bottle found after practice.", "Accessories", "Sports Ground", -4),
        (3, "found", "Black phone case", "Phone found in the lobby with a moon sticker on the case.", "Phone", "Library", -1),
    ]
    for idx, (user_idx, kind, title, description, category, location, days) in enumerate(reports):
        existing = db.query(Item).filter_by(user_id=users[user_idx].id, report_type=kind, title=title).first()
        if existing:
            continue
        is_recovered_example = title == "Blue student ID card" and kind == "lost"
        item = Item(user_id=users[user_idx].id, report_type=kind, title=title, description=description,
                    category=category, location=location, occurred_at=now + timedelta(days=days),
                    status="resolved" if is_recovered_example else "open")
        db.add(item)
        db.flush()
        if idx == 0:
            db.add(AgentLog(agent_name="IntakeAgent", action="Demo recovery imported",
                            reasoning="Seeded a recovered campus ID to demonstrate the resolution lifecycle."))
    lost_id = db.query(Item).filter_by(user_id=users[0].id, report_type="lost", title="Blue student ID card").first()
    found_id = db.query(Item).filter_by(user_id=users[1].id, report_type="found", title="Blue student ID card").first()
    if lost_id and found_id and not db.query(Match).filter_by(lost_item_id=lost_id.id, found_item_id=found_id.id).first():
        lost_id.status = found_id.status = "resolved"
        db.add(Match(lost_item_id=lost_id.id, found_item_id=found_id.id, confidence=94.0,
                     score_breakdown_json=json.dumps({"image": 91, "text": 96, "category": 100, "location": 100, "time": 94}),
                     status="confirmed"))
    welcome_exists = db.query(Notification).filter_by(user_id=users[0].id, title="Welcome to The Lost & Found Detective").first()
    if not welcome_exists:
        db.add(Notification(user_id=users[0].id, title="Welcome to The Lost & Found Detective",
                            message="Browse campus reports or submit an item to start your search.", type="info"))
    demo_exists = db.query(Notification).filter_by(user_id=users[1].id, title="Demo data is ready").first()
    if not demo_exists:
        db.add(Notification(user_id=users[1].id, title="Demo data is ready",
                            message="Try matching the black earbuds report to the found item.", type="info"))
    db.commit()
    return {"users_created": 4, "items_loaded": 12, "message": "Demo data loaded. The demo accounts are ready."}
