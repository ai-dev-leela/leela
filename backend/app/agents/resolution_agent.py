from app.agents.notification_agent import NotificationAgent


class ResolutionAgent:
    def resolve(self, db, match):
        match.status = "confirmed"
        match.lost_item.status = "resolved"
        match.found_item.status = "resolved"
        NotificationAgent().notify_resolved(db, match)
