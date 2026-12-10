from app.models import Item, Match
from app.services.matching_service import score_items


class MatchingAgent:
    def compare(self, db, item):
        opposite = "found" if item.report_type == "lost" else "lost"
        candidates = db.query(Item).filter(
            Item.report_type == opposite, Item.status == "open", Item.id != item.id
        ).all()
        created = []
        for candidate in candidates:
            lost, found = (item, candidate) if item.report_type == "lost" else (candidate, item)
            exists = db.query(Match).filter_by(lost_item_id=lost.id, found_item_id=found.id).first()
            if exists:
                continue
            confidence, breakdown = score_items(item, candidate)
            if confidence < 55:
                continue
            status = "verification" if confidence >= 75 else "suggested"
            match = Match(
                lost_item_id=lost.id, found_item_id=found.id, confidence=confidence,
                score_breakdown_json=__import__("json").dumps(breakdown), status=status,
            )
            db.add(match)
            db.flush()
            lost.status = "verification" if status == "verification" else "matched"
            found.status = lost.status
            created.append(match)
        return created
