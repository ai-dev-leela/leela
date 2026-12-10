from app.models import AgentLog


class Agent:
    name = "Agent"

    @staticmethod
    def log(db, action, reasoning, match_id=None):
        db.add(AgentLog(match_id=match_id, agent_name=Agent.name, action=action, reasoning=reasoning))
