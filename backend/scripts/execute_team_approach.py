"""Standalone executable real-time SDLC Team Assembly & SOP Execution script.

Usage:
  python backend/scripts/execute_team_approach.py --name "PulseAI" --idea "Build an AI agent SaaS dashboard" --platforms web,ai,saas
  python backend/scripts/execute_team_approach.py --project-id <uuid>
"""

from __future__ import annotations

import argparse
import asyncio
from pathlib import Path
import sys
import uuid

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.database import SessionLocal, init_db  # noqa: E402
from app.models import Project, User  # noqa: E402
from app.services import orchestrator  # noqa: E402
from app.services.team_engine import classify_project_topology, run_realtime_sdlc_script  # noqa: E402


async def main() -> None:
    parser = argparse.ArgumentParser(description="Execute NEWSTARS real-time SDLC team creation script.")
    parser.add_argument("--name", default="PulseDemo", help="Project name when creating/previewing")
    parser.add_argument("--idea", default="Build an AI-assisted SaaS analytics workspace with automated QA and mobile view", help="Product idea description")
    parser.add_argument("--platforms", default="web,saas,ai", help="Comma-separated platforms (web,saas,mobile,android,ai,api)")
    parser.add_argument("--project-id", default="", help="Optional existing project ID in SQLite/PostgreSQL to mutate live")
    parser.add_argument("--dry-run", action="store_true", help="Print the computed team topology & SOP pipeline without writing to DB")
    args = parser.parse_args()

    platforms = [p.strip() for p in args.platforms.split(",") if p.strip()]
    topo = classify_project_topology(args.name, args.idea, platforms)

    print("=" * 72)
    print(f"NEWSTARS REAL-TIME SDLC TEAM APPROACH — {args.name}")
    print("=" * 72)
    print(f"Topology   : {topo['label']} ({topo['topology_id']})")
    print(f"Methodology: {topo['methodology']}")
    print(f"Cadence    : {topo['cadence']}")
    print(f"Structure  : {topo['team_topology']}")
    print(f"Rationale  : {topo['rationale']}")
    print("-" * 72)
    print(f"CORE ACTIVE SQUAD ({len(topo['core_squad'])}):")
    for m in topo["core_squad"]:
        print(f"  [{m['track']:<21}] {m['name']:<14} -> {m['squad_role']} (room: {m['home_room']})")
    print(f"\nON-CALL SUPPORTING SPECIALISTS ({len(topo['supporting_specialists'])}):")
    for m in topo["supporting_specialists"]:
        print(f"  [On-Call              ] {m['name']:<14} -> {m['squad_role']}")
    print("-" * 72)
    print("META-GPT / CHATDEV SOP HANDOFF PIPELINE (reviewer != author):")
    for p in topo["sop_pipeline"]:
        print(f"  {p['phase']:<26} | {p['lead']:<10} -> {p['reviewer']:<10} | {p['artifact']} | {p['gate']}")
    print("-" * 72)

    if args.dry_run:
        print("Dry-run complete (no database records modified).")
        return

    init_db()
    db = SessionLocal()
    try:
        if args.project_id:
            project = db.query(Project).filter(Project.id == args.project_id).first()
            if not project:
                print(f"ERROR: Project ID '{args.project_id}' not found.")
                sys.exit(1)
        else:
            demo_email = f"script_{uuid.uuid4().hex[:8]}@newstars.local"
            user = User(name="SDLC Script Runner", email=demo_email, password_hash="script-only", role="founder")
            db.add(user)
            db.commit()
            db.refresh(user)
            project = Project(owner_id=user.id, name=args.name, idea_text=args.idea, target_platforms=platforms)
            db.add(project)
            db.commit()
            db.refresh(project)
            await orchestrator.bootstrap_project(db, project)

        result = await run_realtime_sdlc_script(db, project, hint_text=args.idea, initiated_by="ceo", step_delay=0.02)
        print(f"\nEXECUTED LIVE ON PROJECT {project.id}:")
        for st in result["executed_steps"]:
            print(f"  ✓ {st['phase']:<26} {st['lead_name']} -> {st['reviewer_name']} :: {st['artifact']}")
        print(f"\nSummary: {result['summary']}")
    finally:
        db.close()


if __name__ == "__main__":
    asyncio.run(main())
