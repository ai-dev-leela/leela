from app.models import Item
from app.services.image_service import store_image


class IntakeAgent:
    async def create_item(self, db, payload, image):
        image_path, image_hash = await store_image(image)
        item = Item(
            user_id=payload["user_id"], report_type=payload["report_type"].lower(),
            title=payload["title"].strip(), description=payload["description"].strip(),
            category=payload["category"].strip().title(), location=payload["location"].strip().title(),
            occurred_at=payload["occurred_at"], image_path=image_path, image_hash=image_hash,
        )
        db.add(item)
        db.flush()
        return item
