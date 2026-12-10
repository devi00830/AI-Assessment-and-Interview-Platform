from app.features.interviews.ai.prompt import build_prompt
from app.features.interviews.ai.parser import parse_question

from google import genai

from app.core.config import settings


client = genai.Client(
    api_key=settings.GEMINI_API_KEY,
)


def generate_interview_question(
    interview,
    previous_questions,
    previous_responses,
) -> dict:

    prompt = build_prompt(
        interview_type=interview.interview_type.value,
        job_role=interview.job_role,
        previous_questions=[
            q.question_text for q in previous_questions
        ],
        previous_answers=[
            r.answer_text or ""
            for r in previous_responses
        ],
    )

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
    )

    return parse_question(response.text)