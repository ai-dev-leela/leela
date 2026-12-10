import json
import re
from rapidfuzz.fuzz import token_set_ratio

from app.models import VerificationQuestion


class VerificationAgent:
    def create_questions(self, db, match):
        found = match.found_item
        text = f"{found.title} {found.description}"
        stop_words = {"the", "and", "with", "from", "found", "near", "this", "that", "item", "one", "inside"}
        tokens = [
            word.lower() for word in re.findall(r"[A-Za-z0-9-]+", text)
            if len(word) > 3 and word.lower() not in stop_words
        ]
        unique = list(dict.fromkeys(tokens))
        chosen = (unique[-3:] if len(unique) >= 3 else
                  (unique + ["detail", "mark", "item"])[:3])
        prompts = [
            f"What distinctive detail or mark is mentioned on the {found.category.lower()}?",
            f"Name one specific detail included in the found-item description.",
            f"What word or detail helps identify this {found.title.lower()}?",
        ]
        questions = []
        for prompt, keyword in zip(prompts, chosen):
            q = VerificationQuestion(
                match_id=match.id, question=prompt,
                expected_keywords_json=json.dumps([keyword]), asked_to_user_id=match.lost_item.user_id,
            )
            db.add(q)
            questions.append(q)
        db.flush()
        return questions

    def answer_correct(self, answer, expected):
        terms = json.loads(expected)
        return any(term.casefold() in answer.casefold() or token_set_ratio(answer, term) >= 85 for term in terms)
