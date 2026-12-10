from datetime import datetime

from rapidfuzz.fuzz import token_set_ratio


def score_items(first, second):
    breakdown = {}
    weights = {"image": 35, "text": 30, "category": 15, "location": 10, "time": 10}
    if first.image_hash and second.image_hash:
        try:
            distance = (int(first.image_hash, 16) ^ int(second.image_hash, 16)).bit_count()
            breakdown["image"] = round((1 - distance / 64) * 100, 1)
        except (ValueError, TypeError):
            breakdown["image"] = 0
    else:
        weights.pop("image")
    text_a = f"{first.title} {first.description}"
    text_b = f"{second.title} {second.description}"
    breakdown["text"] = float(token_set_ratio(text_a, text_b))
    breakdown["category"] = 100.0 if first.category.casefold() == second.category.casefold() else 0.0
    breakdown["location"] = float(token_set_ratio(first.location, second.location))
    hours = abs((first.occurred_at - second.occurred_at).total_seconds()) / 3600
    breakdown["time"] = round(max(0.0, 100.0 * (1 - hours / (24 * 14))), 1)
    active_weight = sum(weights.values())
    confidence = round(sum(breakdown[key] * weights[key] for key in weights) / active_weight, 1)
    return confidence, breakdown
