import asyncio
import json
import sys
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))
load_dotenv(PROJECT_ROOT / ".env")

from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.features.aptitude.model import AptitudeQuestion


BASE_DIR = Path(__file__).parent

FILES = [
    "quantitative.json",
    "logical.json",
    "verbal.json",
]


async def seed_questions():
    async with AsyncSessionLocal() as session:

        # Prevent duplicate seeding
        result = await session.execute(
            select(AptitudeQuestion)
        )

        existing = result.scalars().first()

        if existing:
            print("Question bank already seeded.")
            return

        for file_name in FILES:

            file_path = BASE_DIR / file_name

            with open(file_path, "r", encoding="utf-8") as f:
                questions = json.load(f)

            for q in questions:

                question = AptitudeQuestion(
                    category=q["category"],
                    difficulty=q["difficulty"],
                    question=q["question"],
                    option_a=q["option_a"],
                    option_b=q["option_b"],
                    option_c=q["option_c"],
                    option_d=q["option_d"],
                    correct_option=q["correct_option"],
                    marks=q["marks"],
                )

                session.add(question)

        await session.commit()

        print("Questions seeded successfully.")


if __name__ == "__main__":
    asyncio.run(seed_questions())
