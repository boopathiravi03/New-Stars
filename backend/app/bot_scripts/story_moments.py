"""Living Startup Story Moments — turns casual founder rituals into real 3D props & narrative beats.

Based on cozy office simulation micro-interactions (AI Town, Gather, Stardew Valley) and
authentic software startup founder rituals:
1. Coffee & The Spark      -> Real 3D steaming espresso cup in the founder's hand!
2. Whiteboard Brainstorm   -> Day-1 messy spark to crisp hypothesis beat
3. Lounge Check-In         -> Empathy for burnout / "ugly middle" founder stress
4. Late-Night Sprint Push  -> Hackathon pizza/energy narrative
5. Launch Celebration      -> Golden sparkle confetti burst around the founder
6. Demo Day Pitch Arc      -> 4-act startup story tailored to the active project
7. Founder Notebook        -> Hands over a sleek 3D project notebook
8. Deep Work Focus Mode    -> Pulsing cyan focus aura halo around the founder
"""

from __future__ import annotations

from dataclasses import dataclass
import re


@dataclass(frozen=True)
class StoryMoment:
    moment_id: str
    title: str
    badge: str
    prop: str  # "coffee" | "notebook" | "celebrate" | "focus"
    action_summary: str
    reply_addon: str
    suggestions: list[str]


_STORY_RULES: tuple[tuple[re.Pattern[str], str], ...] = (
    (
        re.compile(
            r"\b(coffee|espresso|latte|cappuccino|americano|mocha|tea|chai|caffeine|drink|thirsty|water|"
            r"coffee\s+break|grab\s+a\s+coffee|want\s+coffee|need\s+coffee|give\s+(me\s+)?coffee)\b",
            re.I,
        ),
        "coffee_break",
    ),
    (
        re.compile(r"\b(whiteboard|brainstorm|sketch\s+(the\s+)?idea|spark\s+mode|mind\s*map)\b", re.I),
        "spark_whiteboard",
    ),
    (
        re.compile(r"\b(stressed|tired|exhausted|burnout|burnt\s+out|nervous|overwhelmed|take\s+a\s+break|couch|sofa|relax)\b", re.I),
        "sit_lounge_chat",
    ),
    (
        re.compile(r"\b(pizza|snack|hungry|late\s+night|hackathon|crunch|all[- ]?nighter)\b", re.I),
        "sprint_pizza_push",
    ),
    (
        re.compile(r"\b(high\s+five|cheers|toast|celebrate|party|congrats|congratulations|we\s+did\s+it|shipped\s+it|launched)\b", re.I),
        "high_five_win",
    ),
    (
        re.compile(r"\b(pitch\s+story|startup\s+story|founder\s+story|investor\s+pitch|tell\s+(me\s+)?the\s+story|story\s+of)\b", re.I),
        "pitch_rehearsal",
    ),
    (
        re.compile(r"\b(notebook|notepad|take\s+notes|write\s+this\s+down|journal)\b", re.I),
        "notebook_notes",
    ),
    (
        re.compile(r"\b(lo[- ]?fi|focus\s+mode|deep\s+work|zone\s+in|headphones\s+on|quiet\s+mode)\b", re.I),
        "music_focus",
    ),
)


def detect_story_moment(
    user_message: str,
    agent_name: str,
    project_name: str,
    idea_text: str = "",
) -> StoryMoment | None:
    """Detects a startup ritual inside founder chat and returns the matching 3D story beat."""
    text = (user_message or "").strip()
    if not text:
        return None

    matched_id = ""
    for pat, mid in _STORY_RULES:
        if pat.search(text):
            matched_id = mid
            break
    if not matched_id:
        return None

    first = agent_name.split()[0] if agent_name else "I"
    idea_hint = (idea_text or project_name).strip()[:90]

    if matched_id == "coffee_break":
        return StoryMoment(
            moment_id=matched_id,
            title="Coffee & The Spark",
            badge="☕ Coffee Served · Ready to Build",
            prop="coffee",
            action_summary="Fresh house espresso poured from the CEO Cabin Coffee Bar right into your hand!",
            reply_addon=(
                f"I just poured a steaming cup from our **CEO Cabin Coffee Bar** — it's right in your hand now! "
                f"Every great startup begins with a quiet sip and one honest question: *what pain are we solving first for **{project_name}**?*"
            ),
            suggestions=["Let's brainstorm on the whiteboard", "Tell me our startup story", "What should we focus on first?"],
        )

    if matched_id == "spark_whiteboard":
        return StoryMoment(
            moment_id=matched_id,
            title="Day-1 Whiteboard Spark",
            badge="💡 Whiteboard Spark Active",
            prop="notebook",
            action_summary=f"{first} opened a fresh project notebook for your whiteboard sprint!",
            reply_addon=(
                f"Love that Day-1 energy! Grab the **project notebook** I handed you — let's map **{project_name}** "
                "in 3 boxes: **(1) Broken workflow today**, **(2) Our 60-second magic moment**, and **(3) Who tries v1 first**."
            ),
            suggestions=["I want coffee first", "Help me write the problem statement", "Who do I meet next?"],
        )

    if matched_id == "sit_lounge_chat":
        return StoryMoment(
            moment_id=matched_id,
            title="Founder Lounge Check-In",
            badge="☕ Take a Breather · You've Got This",
            prop="coffee",
            action_summary=f"{first} brought you a warm cup of coffee at the CEO Cabin lounge!",
            reply_addon=(
                f"Take a slow breath — every real founder hits the messy middle. Here's a fresh warm cup in your hand. "
                f"We don't have to build all of **{project_name}** today; we only need to take the very next clear step together."
            ),
            suggestions=["What's the smallest v1 win?", "Tell me our startup story", "Start deep work focus mode"],
        )

    if matched_id == "sprint_pizza_push":
        return StoryMoment(
            moment_id=matched_id,
            title="Hackathon Sprint Fuel",
            badge="☕ Late-Night Sprint Fuel",
            prop="coffee",
            action_summary=f"{first} poured sprint fuel coffee so the squad can ship!",
            reply_addon=(
                f"Classic startup crunch mode! Coffee's in your hand — remember our rule at NEWSTARS: "
                f"cut scope before cutting quality. Let's keep **{project_name}** tight, clean, and shippable."
            ),
            suggestions=["Turn on focus mode", "Review our MVP scope", "Celebrate our progress!"],
        )

    if matched_id == "high_five_win":
        return StoryMoment(
            moment_id=matched_id,
            title="Milestone Celebration",
            badge="🎉 Cheers! Launch Spirit",
            prop="celebrate",
            action_summary=f"The squad popped golden launch sparkles around you for {project_name}!",
            reply_addon=(
                f"High five!! So many founders sprint straight past their wins — taking a second to celebrate keeps the whole team energized for **{project_name}**'s next chapter."
            ),
            suggestions=["Grab a celebratory coffee", "Tell me our 4-act founder story", "What's next on the roadmap?"],
        )

    if matched_id == "pitch_rehearsal":
        return StoryMoment(
            moment_id=matched_id,
            title="4-Act Startup Story Arc",
            badge="📓 Pitch Notebook Ready",
            prop="notebook",
            action_summary=f"{first} handed you the 4-act pitch notebook for {project_name}!",
            reply_addon=(
                f"Here's **{project_name}**'s founder arc:\n"
                f"1. **The Spark:** Something around *{idea_hint}* was too slow and fragmented.\n"
                f"2. **The Ugly Middle:** Manual handoffs and guesswork drained time — so we validated the real user pain first.\n"
                f"3. **The Breakthrough:** One cohesive v1 built with verified architecture, design, and automated QA.\n"
                f"4. **The Vision:** Start lean, earn real love from early users, and scale calmly into v2+."
            ),
            suggestions=["Let's test this in Presentation!", "Refine our core features", "I want coffee first"],
        )

    if matched_id == "notebook_notes":
        return StoryMoment(
            moment_id=matched_id,
            title="Founder Notebook",
            badge="📓 Project Notebook Ready",
            prop="notebook",
            action_summary=f"{first} handed you a crisp blue notebook for {project_name}!",
            reply_addon=(
                f"You've got a **project notebook** in your hand now! Jot down key decisions, objections, or user feedback — "
                f"and whenever you're in the **Conference Hall**, you can lock them straight into real project tasks."
            ),
            suggestions=["Open our startup story", "I want coffee first", "Who do I meet next?"],
        )

    # music_focus
    return StoryMoment(
        moment_id=matched_id,
        title="Deep Work Focus Mode",
        badge="⚡ Deep Work Focus Active",
        prop="focus",
        action_summary=f"Activated cyan deep-work focus halo for {project_name}!",
        reply_addon=(
            f"Deep work aura is live! Headphones mentality on, distractions muted — let's push **{project_name}** forward one crisp milestone at a time."
        ),
        suggestions=["Give me my next step", "I want coffee first", "Celebrate when we finish!"],
    )
