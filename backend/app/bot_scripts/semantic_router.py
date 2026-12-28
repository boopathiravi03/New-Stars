"""Hybrid Word + Character-WB TF-IDF Semantic Intent Router (scikit-learn).

Runs 100% locally in < 2ms with zero API keys, inspired by aurelio-labs/semantic-router.
Combining word n-grams (1,2) with character word-boundary n-grams (3,5) handles both
natural paraphrasing and messy typos (e.g. 'waht are you wan t', 'whr r u', 'competetors').
"""

from __future__ import annotations

import logging
import numpy as np

from .nlu import normalize_message

logger = logging.getLogger(__name__)

# Rich natural-language anchor utterances per intent (24 intents covering spatial,
# state, team, project, SDLC, and conversational queries)
INTENT_PROTOTYPES: dict[str, list[str]] = {
    "greeting": [
        "hi", "hello", "hey there", "yo", "good morning", "good evening", "hola", "howdy", "sup",
    ],
    "how_are_you": [
        "how are you", "how is it going", "how are you doing today", "you good", "whats up",
    ],
    "location": [
        "where are you", "which room are you in", "what room is this", "where do you sit",
        "where can i find you", "your location", "are you in the lab", "are you on the dev floor",
        "which department are you in", "where r u", "where am i talking to you",
    ],
    "room_peers": [
        "who is with you", "who else is in this room", "who is beside you", "who is next to you",
        "anyone else here", "who is sitting near you", "who shares your room", "who is around you",
    ],
    "teammate_location": [
        "where is siva", "where is sarika", "where is sunil", "where is sakthi", "where is boopathi", "where is samiksha",
        "where is jammu", "where is gokul", "where is prajith", "where is prapachan", "where is sagashram",
        "where is kavin", "where is dharani", "find the ceo", "find cofounder", "locate developer", "where is the tester",
        "where is designer", "where is architect", "where is security",
    ],
    "state_busy": [
        "are you busy", "why are you idle", "what are you doing right now", "what task are you on",
        "are you working right now", "why arent you working", "your current task", "what is your state",
        "show your progress", "what are you building right now",
    ],
    "what_do_you_need": [
        "what do you want", "what are you want", "what do you need from me", "what should i give you",
        "what should i tell you", "what info do you need", "how do i start", "where do i start",
        "what do i do next", "guide me", "what are you asking for", "what details do you need",
    ],
    "who_are_you": [
        "who are you", "what is your role", "what is your job", "what do you do here",
        "introduce yourself", "tell me about yourself", "tell about you", "about you",
        "your background", "your playbook", "your sop", "what is use of you",
        "why do we need you", "whats your name", "explain your job",
    ],
    "who_next_prev": [
        "who do i meet next", "who comes after you", "who is before you", "previous step",
        "next person", "where should i go now", "who should i talk to next",
        "what is the meeting order", "which room is next", "after this who",
    ],
    "explain_simply": [
        "explain simply", "explain easy", "in simple words", "i am confused",
        "i do not understand", "say that simpler", "short version", "tldr", "eli5",
        "make it simple", "what does that mean",
    ],
    "timeline_speed": [
        "how long will this take", "estimated time", "when will it be ready",
        "how many minutes", "how fast can you build", "how much time", "eta",
    ],
    "cost_ownership": [
        "how much does it cost", "is it free", "do i own the code", "copyright",
        "open source", "who owns the project", "license", "do i have to pay",
    ],
    "upload_help": [
        "how do i upload", "can i upload pdf", "upload abstract", "attach file",
        "share document", "supported file types", "max file size", "upload my idea",
        "where do i upload my pdf", "can i send a screenshot",
    ],
    "can_i_skip": [
        "can i skip this step", "why cant i do this now", "why am i blocked",
        "skip ahead", "jump to delivery", "do it out of order", "skip discovery",
    ],
    "change_edit_feedback": [
        "can i change it later", "i want to edit", "make changes", "add another feature",
        "redo this", "iterate version 2", "update my idea", "submit feedback",
    ],
    "compliment": [
        "love this", "amazing work", "you are great", "smart bot", "brilliant",
        "well done", "good job", "super helpful", "very nice",
    ],
    "goodbye": [
        "bye", "goodbye", "see you later", "good night", "cya", "done for now",
        "take care", "exit chat",
    ],
    "capabilities": [
        "what can you do", "how can you help me", "help", "what commands work", "what options do i have",
    ],
    "stage_progress": [
        "what is the project status", "status update", "where are we in the workflow",
        "how many stages are left", "when will this finish", "how far along are we",
        "which stage are we on", "show overall progress", "what is left to do", "summary of project",
    ],
    "team_overview": [
        "who is on my team", "list all employees", "who are the other bots", "show my squad",
        "which team topology are we using", "what methodology are we using", "what is our sdlc approach",
        "who is in the core squad", "team members", "create team", "assemble squad", "run team script",
    ],
    "project_idea": [
        "what is this project about", "tell me about my idea", "read my project brief",
        "what are we building", "summarize my idea", "what problem are we solving",
    ],
    "features_scope": [
        "list our core features", "what features are planned", "how many features",
        "who is our target audience", "draft a user story", "show requirements", "show the prd",
        "what is the mvp scope",
    ],
    "research_info": [
        "who are our competitors", "market demand analysis", "how can we make money",
        "pricing model", "what are the biggest risks", "show research report", "reference url",
    ],
    "tech_stack": [
        "explain our tech stack", "what framework do we use", "show system architecture",
        "how will this scale", "what api endpoints exist", "openapi spec", "backend architecture",
    ],
    "database_info": [
        "show our database tables", "database schema", "is project data isolated",
        "how do we switch to postgresql", "sqlite or postgres", "what sql tables exist", "data storage",
    ],
    "design_prototype": [
        "suggest a visual theme", "change colors or dark mode", "how many screens are planned",
        "show the prototype", "improve ux design", "obsidian aurora amber light theme",
    ],
    "testing_qa": [
        "what tests did you run", "did tests pass", "did any check fail", "show qa evidence",
        "run quality checks", "how do we fix bugs", "auto repair status", "build verification",
    ],
    "security_info": [
        "review our security posture", "are api keys protected", "how are uploads validated",
        "is it safe from hackers", "check secrets scan", "authentication jwt bcrypt",
    ],
    "delivery_artifacts": [
        "how do i download the code", "where is the zip file", "show git commit sha",
        "how do i deploy this", "docker setup", "what deliverables are ready", "release notes",
        "how many builds completed",
    ],
    "how_to_approve": [
        "how do i approve", "ready to launch", "ship it", "move to next stage", "open controls",
        "what is waiting for approval", "approve gate",
    ],
    "dissatisfied": [
        "the bot response is worst", "you are useless", "bad answer", "you did not understand me",
        "this is terrible", "wrong answer", "not helpful", "fix this bot", "you are dumb",
    ],
    "thanks_ack": [
        "thanks", "thank you so much", "cool", "nice", "okay", "got it",
        "sounds good", "perfect", "alright", "yes", "sure",
    ],
    "ai_llm_mode": [
        "are you a real llm", "why are you in local mode", "how do i enable gemini or ollama",
        "connect openai or groq", "local engine vs live ai", "use qwen3",
    ],
}


class HybridSemanticRouter:
    """Fast local TF-IDF (word + char_wb) cosine-similarity intent router."""

    def __init__(self) -> None:
        self._ready = False
        self._labels: list[str] = []
        self._vectorizer = None
        self._matrix = None
        try:
            from sklearn.feature_extraction.text import TfidfVectorizer
            from sklearn.pipeline import FeatureUnion

            corpus: list[str] = []
            labels: list[str] = []
            for intent, examples in INTENT_PROTOTYPES.items():
                for ex in examples:
                    corpus.append(normalize_message(ex))
                    labels.append(intent)

            vec = FeatureUnion(
                [
                    ("word", TfidfVectorizer(analyzer="word", ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
                    ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True, min_df=1)),
                ]
            )
            self._matrix = vec.fit_transform(corpus)
            self._vectorizer = vec
            self._labels = labels
            self._ready = True
        except Exception as exc:
            logger.warning("HybridSemanticRouter unavailable, falling back to basic rules: %s", exc)

    def route(self, raw_message: str, threshold: float = 0.24) -> tuple[str | None, float]:
        if not self._ready or self._vectorizer is None or self._matrix is None:
            return None, 0.0
        norm = normalize_message(raw_message)
        if not norm.strip():
            return "greeting", 1.0
        from sklearn.metrics.pairwise import cosine_similarity

        q_vec = self._vectorizer.transform([norm])
        sims = cosine_similarity(q_vec, self._matrix).flatten()
        best_idx = int(np.argmax(sims))
        best_score = float(sims[best_idx])
        if best_score < threshold:
            return None, best_score
        return self._labels[best_idx], best_score


semantic_router = HybridSemanticRouter()
