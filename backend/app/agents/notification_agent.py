from app.models import Notification


class NotificationAgent:
    def notify_match(self, db, match):
        for user_id, title, message in [
            (match.lost_item.user_id, "A possible match was found", f"We found a {match.confidence:.0f}% match for {match.lost_item.title}."),
            (match.found_item.user_id, "A possible match was found", f"Your found item may match {match.lost_item.title}."),
        ]:
            db.add(Notification(user_id=user_id, title=title, message=message, type="match",
                                related_item_id=match.lost_item_id, related_match_id=match.id))

    def notify_resolved(self, db, match):
        for user_id in (match.lost_item.user_id, match.found_item.user_id):
            db.add(Notification(user_id=user_id, title="Item recovery confirmed",
                                message=f"The {match.lost_item.title} recovery is confirmed. Please arrange a safe hand-off.",
                                type="success", related_item_id=match.lost_item_id, related_match_id=match.id))
