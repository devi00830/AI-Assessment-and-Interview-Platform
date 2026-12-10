import json


def parse_question(
    response: str,
) -> dict:
    """
    Parse Gemini response into a Python dictionary.
    Removes Markdown code blocks if present.
    """

    response = response.strip()

    if response.startswith("```json"):
        response = response.replace("```json", "", 1)

    if response.startswith("```"):
        response = response.replace("```", "", 1)

    if response.endswith("```"):
        response = response[:-3]

    response = response.strip()

    data = json.loads(response)

    if "question" not in data:
        raise ValueError("Missing 'question' in Gemini response.")

    if "difficulty" not in data:
        raise ValueError("Missing 'difficulty' in Gemini response.")

    return data