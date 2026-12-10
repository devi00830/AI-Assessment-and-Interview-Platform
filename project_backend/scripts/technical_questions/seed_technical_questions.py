import asyncio
import json
import sys
from collections import Counter
from pathlib import Path

from dotenv import load_dotenv

# Allow `python seed_technical_questions.py` from this question-bank folder.
PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))
load_dotenv(PROJECT_ROOT / ".env")

from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.features.aptitude.model import Difficulty
from app.features.technical.model import TechnicalQuestion, TechnicalQuestionType, Technology


BASE_DIR = Path(__file__).parent
QUESTION_FILE = BASE_DIR / "technical_questions.json"
VALID_OPTIONS = {"A", "B", "C", "D"}


def validate_question(raw_question: dict, position: int) -> dict:
    required_fields = {
        "technology", "question_type", "difficulty", "question",
        "option_a", "option_b", "option_c", "option_d",
        "correct_answer", "marks",
    }
    missing = required_fields - raw_question.keys()
    if missing:
        raise ValueError(f"Question {position}: missing fields: {', '.join(sorted(missing))}.")

    question = {key: value.strip() if isinstance(value, str) else value
                for key, value in raw_question.items()}
    if any(not question[field] for field in required_fields - {"marks"}):
        raise ValueError(f"Question {position}: text fields cannot be blank.")
    if not isinstance(question["marks"], int) or isinstance(question["marks"], bool) or question["marks"] <= 0:
        raise ValueError(f"Question {position}: marks must be a positive integer.")

    try:
        question["technology"] = Technology(question["technology"].upper().replace(" ", "_"))
        question["question_type"] = TechnicalQuestionType(question["question_type"].upper())
        question["difficulty"] = Difficulty(question["difficulty"].upper())
    except ValueError as error:
        raise ValueError(
            f"Question {position}: technology must be JAVA, PYTHON, SQL, LINUX, or FULL_STACK; "
            "question_type must be MCQ, MULTI_SELECT, or SCENARIO_BASED; "
            "difficulty must be EASY, MEDIUM, or HARD."
        ) from error

    answers = [answer.strip().upper() for answer in question["correct_answer"].split(",")]
    if not answers or any(answer not in VALID_OPTIONS for answer in answers) or len(set(answers)) != len(answers):
        raise ValueError(
            f"Question {position}: correct_answer must contain unique option letters, e.g. 'B' or 'A,C,D'."
        )
    if question["question_type"] == TechnicalQuestionType.MCQ and len(answers) != 1:
        raise ValueError(f"Question {position}: MCQ must have exactly one correct answer.")

    question["correct_answer"] = ",".join(answers)
    return question


async def seed_questions() -> None:
    if not QUESTION_FILE.exists():
        raise FileNotFoundError(
            f"{QUESTION_FILE.name} was not found. Copy technical_questions_template.json and fill it in first."
        )

    with QUESTION_FILE.open("r", encoding="utf-8") as file:
        raw_questions = json.load(file)
    if not isinstance(raw_questions, list) or not raw_questions:
        raise ValueError("technical_questions.json must contain a non-empty JSON array.")

    questions = [validate_question(question, position)
                 for position, question in enumerate(raw_questions, start=1)]
    counts = Counter(question["technology"].value for question in questions)
    undersized = [technology for technology, count in counts.items() if count < 20]
    if undersized:
        raise ValueError(
            "Each technology needs at least 20 questions to start an assessment. "
            f"Insufficient: {', '.join(sorted(undersized))}."
        )

    async with AsyncSessionLocal() as session:
        existing = await session.execute(select(TechnicalQuestion.id).limit(1))
        if existing.scalar_one_or_none() is not None:
            print("Technical question bank already contains questions. Seeding cancelled to prevent duplicates.")
            return

        session.add_all([
            TechnicalQuestion(
                technology=question["technology"],
                question_type=question["question_type"],
                difficulty=question["difficulty"],
                question=question["question"],
                option_a=question["option_a"],
                option_b=question["option_b"],
                option_c=question["option_c"],
                option_d=question["option_d"],
                correct_answer=question["correct_answer"],
                marks=question["marks"],
            )
            for question in questions
        ])
        await session.commit()

    print(f"Seeded {len(questions)} technical questions across {len(counts)} technologies.")


if __name__ == "__main__":
    asyncio.run(seed_questions())
