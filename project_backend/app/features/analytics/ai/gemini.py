from google import genai

from app.core.config import settings

from app.features.analytics.ai.prompt import (
    build_analysis_prompt,
)

from app.features.analytics.ai.parser import (
    parse_analysis,
)


# Initialize Gemini client
client = genai.Client(
    api_key=settings.GEMINI_API_KEY,
)


def generate_interview_analysis(
    interview,
    interview_data,
) -> dict:
    """
    Generate AI-powered interview analytics using Gemini.

    interview_data contains the questions and their corresponding
    candidate responses prepared by AnalyticsService.
    """

    # Build the interview evaluation prompt
    prompt = build_analysis_prompt(
        interview=interview,
        interview_data=interview_data,
    )

    # Send prompt to Gemini
    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
    )

    # Parse Gemini's JSON response
    return parse_analysis(response.text)