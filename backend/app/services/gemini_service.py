import google.generativeai as genai
from app.core.config import settings
import json
from typing import Dict, Any, List
import re


class GeminiService:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-pro')

    async def process_goal(self, natural_language_input: str) -> Dict[str, Any]:
        """
        Process natural language goal input and generate structured goal data
        """
        prompt = f"""
You are an AI goal planning assistant. Analyze the following goal and provide a structured response in JSON format.

User's Goal: "{natural_language_input}"

Please provide a detailed analysis with the following structure:
{{
    "title": "A clear, concise title for the goal",
    "description": "A detailed description of the goal",
    "category": "One of: fitness, career, learning, health, finance, relationships, personal, other",
    "frequency": "How often this should be done (e.g., 'daily', 'weekly', 'every Monday and Wednesday')",
    "duration": "Expected duration (e.g., '30 minutes', '3 months', '1 year')",
    "success_metrics": [
        {{"metric": "Description of success metric", "target": "Target value"}}
    ],
    "milestones": [
        {{"title": "Milestone title", "description": "Milestone description", "order": 1}}
    ],
    "obstacles": [
        {{"obstacle": "Potential challenge", "solution": "Suggested solution"}}
    ],
    "motivational_content": "Inspiring message to keep the user motivated",
    "start_date_suggestion": "When to start (e.g., 'immediately', 'next Monday')",
    "target_date_suggestion": "When to complete by (e.g., '3 months from now', '2024-12-31')"
}}

Provide ONLY the JSON response, no additional text.
"""

        try:
            response = self.model.generate_content(prompt)
            text_response = response.text

            # Extract JSON from response (handle markdown code blocks)
            json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', text_response, re.DOTALL)
            if json_match:
                json_str = json_match.group(1)
            else:
                # Try to find JSON without code blocks
                json_str = text_response.strip()

            result = json.loads(json_str)
            return result
        except Exception as e:
            print(f"Error processing goal with Gemini: {e}")
            # Return a basic structure if AI fails
            return {
                "title": natural_language_input[:100],
                "description": natural_language_input,
                "category": "other",
                "frequency": "as needed",
                "duration": "ongoing",
                "success_metrics": [],
                "milestones": [],
                "obstacles": [],
                "motivational_content": "You can do this! Take it one step at a time.",
                "start_date_suggestion": "immediately",
                "target_date_suggestion": "flexible"
            }

    async def generate_progress_feedback(
        self,
        goal_title: str,
        goal_description: str,
        progress_note: str,
        current_streak: int,
        completion_rate: float
    ) -> str:
        """
        Generate personalized feedback for progress check-ins
        """
        prompt = f"""
You are a supportive AI coach helping users achieve their goals.

Goal: {goal_title}
Description: {goal_description}
Current Streak: {current_streak} days
Completion Rate: {completion_rate}%

User's latest update: "{progress_note}"

Provide encouraging, personalized feedback (2-3 sentences) that:
1. Acknowledges their progress
2. Celebrates wins or offers support for challenges
3. Provides actionable advice or motivation

Keep it warm, supportive, and specific to their update.
"""

        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Error generating feedback: {e}")
            return "Great work on tracking your progress! Keep going, you're doing amazing!"

    async def chat_about_goal(
        self,
        message: str,
        conversation_history: List[Dict[str, str]],
        goal_context: str = None
    ) -> str:
        """
        Handle conversational AI chat about goals
        """
        context = ""
        if goal_context:
            context = f"Current goal context: {goal_context}\n\n"

        # Build conversation history
        history_text = ""
        for msg in conversation_history[-10:]:  # Last 10 messages
            role = "User" if msg["role"] == "user" else "Assistant"
            history_text += f"{role}: {msg['content']}\n"

        prompt = f"""
You are a supportive AI goal accountability coach. You help users stay motivated,
provide guidance, and help them think through challenges with their goals.

{context}Previous conversation:
{history_text}

User: {message}

Provide a helpful, encouraging response that helps the user with their goals.
Be conversational, supportive, and actionable.
"""

        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Error in chat: {e}")
            return "I'm here to help you with your goals! Could you tell me more about what you're working on?"

    async def analyze_patterns(
        self,
        goal_title: str,
        progress_entries: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Analyze progress patterns and provide insights
        """
        entries_text = "\n".join([
            f"- {entry['created_at']}: {entry['note']}"
            for entry in progress_entries[-20:]  # Last 20 entries
        ])

        prompt = f"""
Analyze the following progress entries for the goal: "{goal_title}"

Progress History:
{entries_text}

Provide a JSON analysis with:
{{
    "patterns": ["List of observed patterns in behavior or progress"],
    "strengths": ["What they're doing well"],
    "areas_for_improvement": ["Constructive suggestions"],
    "trend": "improving/declining/stable",
    "recommendation": "Specific actionable recommendation"
}}

Provide ONLY the JSON response.
"""

        try:
            response = self.model.generate_content(prompt)
            text_response = response.text

            json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', text_response, re.DOTALL)
            if json_match:
                json_str = json_match.group(1)
            else:
                json_str = text_response.strip()

            result = json.loads(json_str)
            return result
        except Exception as e:
            print(f"Error analyzing patterns: {e}")
            return {
                "patterns": ["Regular progress tracking"],
                "strengths": ["Consistent effort"],
                "areas_for_improvement": ["Continue tracking progress"],
                "trend": "stable",
                "recommendation": "Keep up the good work!"
            }


# Singleton instance
gemini_service = GeminiService()
