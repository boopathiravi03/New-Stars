"""Comprehensive 12-bot training & conversational evaluation suite.

Verifies every one of the 12 NEWSTARS AI specialists handles diverse founder questions,
messy typos/shorthand, out-of-scope checks, step-order queries, upload help,
plain-language explanations, and zero-jargon/zero-Control-Mode standards.
"""

from __future__ import annotations

from pathlib import Path
import sys

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.bot_scripts import BOT_SCRIPTS  # noqa: E402
from app.bot_scripts.relay_chain import RELAY_INDEX, RELAY_STEPS  # noqa: E402
from app.bot_scripts.training_examples import ROLE_TRAINING_EXAMPLES  # noqa: E402
from app.bot_scripts.world_context import AgentWorldContext  # noqa: E402

BANNED_INTERNAL_JARGON = ("blackboard", "control mode", "flow dock below", "waht are you")


def _wc_for(agent_key: str) -> AgentWorldContext:
    idx = RELAY_INDEX.get(agent_key, 0)
    step = RELAY_STEPS[idx]
    return AgentWorldContext(
        agent_key=agent_key,
        agent_name=step["name"],
        role_title=step["role_title"],
        current_room=step["room_key"],
        home_room=step["room_key"],
        state="WORKING",
        current_task_title="Helping founder",
        progress=0.4,
        room_peers=[],
        all_agent_locations={s["agent_key"]: (s["name"], s["room_key"], "IDLE") for s in RELAY_STEPS},
        completed_stages=1,
        total_stages=10,
        active_stage_title="02 Research",
        topology_label="AI / ML Squad",
        methodology="Dual-Track Agile",
    )


def test_all_13_bots_have_training_examples_in_system_prompt():
    assert len(BOT_SCRIPTS) == 13
    for key, script in BOT_SCRIPTS.items():
        assert key in ROLE_TRAINING_EXAMPLES and len(ROLE_TRAINING_EXAMPLES[key]) >= 2
        prompt = script.build_system_prompt("PulseAI", "Idea Discovery", 0, world_context=_wc_for(key))
        assert "TRAINING EXAMPLES" in prompt
        assert "ALWAYS answer the founder's latest message directly FIRST" in prompt
        assert "Blackboard Slice" not in prompt
        assert "Shared Project Notes" in prompt


def test_all_13_bots_handle_diverse_founder_prompts_and_typos():
    prompts = [
        ("ok tell about you", lambda r, s: s.name.split()[0].lower() in r.lower()),
        ("tll me abt urself", lambda r, s: s.name.split()[0].lower() in r.lower()),
        ("expln smpl", lambda r, s: "simple" in r.lower() and s.name.split()[0].lower() in r.lower()),
        ("what do u ned frm me", lambda r, s: len(r) > 20),
        ("who comes aftr u", lambda r, s: "step" in r.lower() or "13/13" in r.lower()),
        ("hw do i uplod abstrat pdf", lambda r, s: "pdf" in r.lower() and "5 mb" in r.lower()),
        ("can i skp this stp", lambda r, s: "1 → 12" in r.lower() or "1 → 13" in r.lower() or "step" in r.lower()),
        ("how long will this take", lambda r, s: "minute" in r.lower() or "fast" in r.lower()),
        ("is it free do i own the code", lambda r, s: "100% ownership" in r.lower() or "own" in r.lower()),
        ("can i change it later", lambda r, s: "v2" in r.lower() or "theme" in r.lower() or "feedback" in r.lower()),
        ("awsm grt job", lambda r, s: "thank" in r.lower() or "glad" in r.lower()),
        ("bye gn", lambda r, s: "see you" in r.lower() or "saved" in r.lower()),
        ("the bot response is wrost", lambda r, s: "sharper" in r.lower() or "direct" in r.lower()),
        ("where r u", lambda r, s: s.agent_key in BOT_SCRIPTS and "working" in r.lower()),
    ]
    for key, script in BOT_SCRIPTS.items():
        wc = _wc_for(key)
        for text, check in prompts:
            reply, sugs = script.render_local_reply(
                user_message=text,
                project_name="PulseAI",
                project_stage="IDEA_DISCOVERY",
                idea_text="",
                idea_analysis={},
                current_version=0,
                world_context=wc,
            )
            assert check(reply, script), f"[{key}] failed on '{text}': {reply}"
            assert isinstance(sugs, list) and len(sugs) >= 1
            for banned in BANNED_INTERNAL_JARGON:
                assert banned not in reply.lower(), f"[{key}] leaked '{banned}' on '{text}': {reply}"


def test_repeated_greetings_feel_human_and_never_reintroduce():
    aria = BOT_SCRIPTS["ceo"]
    wc = _wc_for("ceo")
    r1, _ = aria.render_local_reply("hi", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc, history=[])
    assert "siva" in r1.lower()

    hist1 = [{"role": "user", "content": "hi"}, {"role": "agent", "content": r1}]
    r2, _ = aria.render_local_reply("hi", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc, history=hist1)
    assert "siva" not in r2.lower() and "ceo" not in r2.lower() and "newstars" not in r2.lower()

    hist2 = hist1 + [{"role": "user", "content": "hi"}, {"role": "agent", "content": r2}]
    r3, _ = aria.render_local_reply("hi", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc, history=hist2)
    assert r3 != r2 and "siva" not in r3.lower() and "ceo" not in r3.lower()

