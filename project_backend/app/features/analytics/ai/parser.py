import json


def parse_analysis(
    response: str,
) -> dict:
    """
    Parse Gemini interview analysis response
    into a validated Python dictionary.
    """

    response = response.strip()

    # Remove Markdown code fences if Gemini returns them.
    if response.startswith("```json"):
        response = response[7:]

    elif response.startswith("```"):
        response = response[3:]

    if response.endswith("```"):
        response = response[:-3]

    response = response.strip()

    try:
        data = json.loads(response)
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"Invalid JSON returned by Gemini: {exc}"
        ) from exc

    required_fields = [
        "technical_score",
        "communication_score",
        "confidence_score",
        "overall_score",
        "strengths",
        "improvements",
        "overall_assessment",
    ]

    for field in required_fields:
        if field not in data:
            raise ValueError(
                f"Missing '{field}' in Gemini response."
            )

    # Validate scores
    score_fields = [
        "technical_score",
        "communication_score",
        "confidence_score",
        "overall_score",
    ]

    for field in score_fields:

        score = data[field]

        if not isinstance(score, int):
            raise ValueError(
                f"'{field}' must be an integer."
            )

        if not 0 <= score <= 100:
            raise ValueError(
                f"'{field}' must be between 0 and 100."
            )

    # Validate strengths
    if not isinstance(data["strengths"], list):
        raise ValueError(
            "'strengths' must be a list."
        )

    # Validate improvements
    if not isinstance(data["improvements"], list):
        raise ValueError(
            "'improvements' must be a list."
        )

    # Validate overall assessment
    if not isinstance(
        data["overall_assessment"],
        str,
    ):
        raise ValueError(
            "'overall_assessment' must be a string."
        )

    return data