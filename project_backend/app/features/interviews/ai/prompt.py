def get_max_questions(interview_type: str) -> int:
    if interview_type == "TECHNICAL":
        return 5

    return 3


def build_prompt(
    interview_type: str,
    job_role: str,
    previous_questions: list[str],
    previous_answers: list[str],
) -> str:

    max_questions = get_max_questions(interview_type)

    questions = "\n".join(
        f"{i + 1}. {question}"
        for i, question in enumerate(previous_questions)
    )

    answers = "\n".join(
        f"{i + 1}. {answer}"
        for i, answer in enumerate(previous_answers)
    )

    prompt = f"""
You are an expert AI interviewer.

Interview Type:
{interview_type}

Job Role:
{job_role}

Rules:

- Generate ONLY ONE interview question.
- Do not greet the candidate.
- Do not explain the answer.
- Do not provide hints.
- Do not repeat previous questions.
- Keep the question relevant to the job role.
- Return ONLY valid JSON.

This interview has a maximum of {max_questions} questions.

Previous Questions:
{questions if questions else "None"}

Previous Answers:
{answers if answers else "None"}

Return exactly this JSON:

{{
    "question": "...",
    "difficulty": "EASY | MEDIUM | HARD"
}}
"""

    return prompt