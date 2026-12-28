"""Registry of all 12 standalone NEWSTARS AI employee bot scripts."""

from .base import BotScript
from . import (
    ai_eng,
    architect,
    ba,
    backend,
    ceo,
    cofounder,
    database,
    designer,
    devops,
    frontend,
    qa,
    researcher,
    security,
)

BOT_SCRIPTS: dict[str, BotScript] = {
    "ceo": ceo.SCRIPT,
    "cofounder": cofounder.SCRIPT,
    "researcher": researcher.SCRIPT,
    "ba": ba.SCRIPT,
    "architect": architect.SCRIPT,
    "designer": designer.SCRIPT,
    "frontend": frontend.SCRIPT,
    "backend": backend.SCRIPT,
    "database": database.SCRIPT,
    "ai_eng": ai_eng.SCRIPT,
    "qa": qa.SCRIPT,
    "security": security.SCRIPT,
    "devops": devops.SCRIPT,
}


def get_bot_script(agent_key: str) -> BotScript | None:
    return BOT_SCRIPTS.get(agent_key)
