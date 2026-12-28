"""Lightweight, zero-dependency conversational NLU & typo-tolerant matcher for bot scripts.

Fixes brittle exact-substring replies by normalizing casual typos/shorthand,
recognizing user intent (including "what do you want?", acknowledgments,
frustration/feedback, questions, and inline ideas), and ensuring bots NEVER
parrot raw user typos back into canned templates.
"""

from __future__ import annotations

import difflib
import re

# Common casual chat shorthand & typo corrections (domain-safe)
TOKEN_FIXES: dict[str, str] = {
    "waht": "what",
    "wht": "what",
    "wat": "what",
    "wut": "what",
    "whr": "where",
    "whn": "when",
    "wnat": "want",
    "wnt": "want",
    "ned": "need",
    "nid": "need",
    "u": "you",
    "ur": "your",
    "r": "are",
    "im": "i am",
    "pls": "please",
    "plz": "please",
    "hv": "have",
    "abt": "about",
    "hw": "how",
    "thx": "thanks",
    "tnx": "thanks",
    "ty": "thanks",
    "tysm": "thanks",
    "ok": "okay",
    "okk": "okay",
    "kk": "okay",
    "k": "okay",
    "wrk": "work",
    "wrking": "working",
    "bld": "build",
    "mke": "make",
    "tll": "tell",
    "hlp": "help",
    "dnt": "dont",
    "dont": "do not",
    "cnt": "cant",
    "cant": "can not",
    "nxt": "next",
    "stp": "step",
    "tm": "team",
    "proj": "project",
    "prj": "project",
    "feat": "feature",
    "feats": "features",
    "sec": "security",
    "db": "database",
    "wrost": "worst",
    "wrst": "worst",
    "sory": "sorry",
    "expln": "explain",
    "gimme": "give me",
    "gonna": "going to",
    "wanna": "want to",
    "shld": "should",
    "cld": "could",
    "wld": "would",
    "stge": "stage",
    "stat": "status",
    "yr": "your",
    "urs": "yours",
    "wt": "what",
    "wid": "with",
    "wth": "with",
    "fr": "for",
    "frm": "from",
    "upld": "upload",
    "uplod": "upload",
    "dwnld": "download",
    "downlod": "download",
    "abstrat": "abstract",
    "abstrct": "abstract",
    "doc": "document",
    "docs": "documents",
    "prjt": "project",
    "projct": "project",
    "cmplt": "complete",
    "fnsh": "finish",
    "strt": "start",
    "prv": "previous",
    "bfr": "before",
    "aftr": "after",
    "smpl": "simple",
    "smple": "simple",
    "cnfusd": "confused",
    "confusd": "confused",
    "undrstnd": "understand",
    "undrstand": "understand",
    "chng": "change",
    "updt": "update",
    "dlvr": "deliver",
    "deply": "deploy",
    "deplpy": "deploy",
    "resrch": "research",
    "reserch": "research",
    "rsrch": "research",
    "discovry": "discovery",
    "strtgy": "strategy",
    "sftwre": "software",
    "passwrd": "password",
    "tokn": "token",
    "bck": "backend",
    "frnt": "frontend",
    "gv": "give",
    "gve": "give",
    "tq": "thanks",
    "thnks": "thanks",
    "thanku": "thank you",
    "awsm": "awesome",
    "grt": "great",
    "nyce": "nice",
    "gud": "good",
    "srry": "sorry",
    "by": "bye",
    "bcz": "because",
    "coz": "because",
    "becoz": "because",
    "realy": "really",
    "actualy": "actually",
    "intro": "introduce",
    "urself": "yourself",
    "yrslf": "yourself",
    "arch": "architecture",
    "dsgn": "design",
    "tst": "test",
    "tets": "test",
    "rdy": "ready",
    "shd": "should",
    "wont": "will not",
    "isnt": "is not",
    "arent": "are not",
    "didnt": "did not",
    "doesnt": "does not",
    "whats": "what is",
    "whos": "who is",
    "wheres": "where is",
    "howre": "how are",
    "tellme": "tell me",
    "whoami": "who are you",
    "whoru": "who are you",
    "howru": "how are you",
    "msg": "message",
}

KNOWN_VOCAB = tuple(
    {
        "what", "where", "when", "who", "why", "how", "want", "need", "help",
        "next", "step", "status", "progress", "update", "stage", "team",
        "feature", "features", "scope", "story", "stories", "requirement",
        "requirements", "audience", "user", "users", "competitor", "competitors",
        "market", "price", "pricing", "revenue", "risk", "risks", "stack",
        "architecture", "api", "endpoint", "database", "schema", "design",
        "theme", "screen", "screens", "mobile", "responsive", "frontend",
        "backend", "test", "tests", "testing", "security", "deploy", "release",
        "build", "work", "working", "start", "ready", "approve", "problem",
        "error", "bug", "worst", "bad", "wrong", "fix", "better", "thanks",
        "okay", "hello", "hey", "explain", "role", "script", "standup",
        "upload", "abstract", "document", "download", "simple", "simply",
        "confused", "understand", "skip", "blocked", "timeline", "minutes",
        "cost", "free", "ownership", "license", "change", "edit", "feedback",
        "version", "goodbye", "docker", "research", "discovery", "strategy",
        "prototype", "checkpoint", "evidence", "background", "introduce",
        "about", "yourself", "order", "workflow", "approval", "password",
        "token", "private", "isolated", "python", "react", "fastapi", "sqlite",
        "postgres", "postgresql", "groq", "ollama", "previous", "before", "after",
    }
)


def normalize_message(raw: str) -> str:
    """Normalizes punctuation, split-word typos ('wan t' -> 'want'), and common misspellings."""
    s = raw.lower().strip()
    # Collapse common split/joined typos before tokenizing
    s = re.sub(r"\bwan\s+t\b", "want", s)
    s = re.sub(r"\bne\s+ed\b", "need", s)
    s = re.sub(r"\bwh\s+at\b", "what", s)
    s = re.sub(r"\btell\s*me\b", "tell me", s)
    s = re.sub(r"\bwhat\s*you\s*do\b", "what do you do", s)
    s = re.sub(r"\btell\s+about\s+(you|yourself)\b", "tell me about yourself", s)
    s = re.sub(r"[^a-z0-9\s\?]", " ", s)
    tokens = s.split()
    fixed: list[str] = []
    for tok in tokens:
        if tok in TOKEN_FIXES:
            fixed.extend(TOKEN_FIXES[tok].split())
        elif len(tok) >= 4 and tok not in KNOWN_VOCAB:
            match = difflib.get_close_matches(tok, KNOWN_VOCAB, n=1, cutoff=0.78)
            fixed.append(match[0] if match else tok)
        else:
            fixed.append(tok)
    return " ".join(fixed)


def detect_universal_intent(norm: str, raw: str) -> str | None:
    """Classifies common conversational intents cleanly with typo tolerance."""
    clean = norm.replace("?", "").strip()
    words = clean.split()
    if not words:
        return "greeting"

    # Greeting (only short greeting turns)
    if len(words) <= 4 and any(
        clean == g or clean.startswith(f"{g} ")
        for g in ("hi", "hello", "hey", "yo", "howdy", "sup", "good morning", "good afternoon", "good evening", "hola")
    ):
        return "greeting"

    # How are you
    if any(p in clean for p in ("how are you", "how you doing", "how is it going", "whats up", "what is up")):
        return "how_are_you"

    # "What do you want / need from me?" / "how do I start?"
    if any(
        p in clean
        for p in (
            "what do you want",
            "what are you want",
            "what you want",
            "what do you need",
            "what you need",
            "what should i give",
            "what should i tell",
            "what should i do",
            "what info",
            "what details",
            "what do i do",
            "how do i start",
            "where do i start",
            "guide me",
            "ask me",
            "tell me what",
        )
    ):
        return "what_do_you_need"

    # Who are you / role / SOP
    if any(
        p in clean
        for p in (
            "who are you",
            "what is your role",
            "your role",
            "what do you do",
            "your job",
            "introduce yourself",
            "backstory",
            "playbook",
            "sop",
        )
    ):
        return "who_are_you"

    # Capabilities / help
    if clean in {"help", "options", "commands", "what can you do"} or any(
        p in clean for p in ("what can you do", "how can you help", "can you help")
    ):
        return "capabilities"

    # Feedback / frustration / dissatisfied
    if any(
        w in words
        for w in ("worst", "bad", "useless", "stupid", "horrible", "terrible", "trash")
    ) or any(p in clean for p in ("not good", "not working", "do not like", "fix this", "make it better")):
        return "dissatisfied"

    # Thanks / brief acknowledgment
    if len(words) <= 4 and any(
        w in words for w in ("thanks", "thank", "awesome", "great", "cool", "nice", "okay", "yes", "sure", "yep", "fine")
    ):
        return "ack"

    # Team / squad
    if any(p in clean for p in ("who is on", "my team", "team members", "other bots", "other agents", "create team", "build team", "assemble team", "assemble squad", "team topology", "methodology", "run script", "execute script", "standup", "start sprint", "kickoff")):
        return "team_or_script"

    # Status / next step
    if any(p in clean for p in ("status", "progress", "update", "where are we", "what stage", "working on", "next step", "what now")):
        return "status"

    # Generic question check
    if "?" in raw or words[0] in {"what", "why", "how", "when", "where", "which", "can", "could", "should", "do", "does", "is", "are"}:
        return "question"

    return None


def looks_like_product_idea(raw: str, norm: str) -> bool:
    """True when the founder is describing a product/app idea rather than small talk."""
    words = norm.replace("?", "").split()
    if len(words) < 5:
        return False
    return any(
        k in norm
        for k in (
            "build", "create", "make", "app", "website", "platform", "saas",
            "tool", "system", "marketplace", "store", "dashboard", "bot",
            "agent", "mobile", "android", "api", "for ", "helps ", "tracks ",
        )
    )
