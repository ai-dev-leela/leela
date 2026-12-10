from app.agents.matching_agent import MatchingAgent
from app.agents.notification_agent import NotificationAgent
from app.agents.verification_agent import VerificationAgent


def run_matching(db, item):
    matches = MatchingAgent().compare(db, item)
    verifier = VerificationAgent()
    for match in matches:
        if match.status == "verification":
            verifier.create_questions(db, match)
            NotificationAgent().notify_match(db, match)
    db.commit()
    return matches
