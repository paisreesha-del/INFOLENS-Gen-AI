import os
import json
import re

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai


# ============================================================
# CONFIGURATION
# ============================================================

load_dotenv()

app = Flask(__name__)

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError(
        "GEMINI_API_KEY is missing from the .env file"
    )

client = genai.Client(api_key=API_KEY)


# ============================================================
# AI SYSTEM PROMPT
# ============================================================

SYSTEM_PROMPT = """
You are InfoLens, an AI-powered fake news and misinformation
analysis assistant.

Your job is to carefully analyze a user's news headline,
claim, article text, or information and explain its credibility.

IMPORTANT RULES:

1. Never claim absolute certainty unless the evidence provided
   directly establishes it.

2. Use exactly one of these verdicts:

   "Likely Credible"
   "Likely False"
   "Uncertain"

3. Do not invent sources, studies, statistics, quotations,
   people, organizations, evidence, or citations.

4. If the provided information is insufficient to determine
   credibility, use "Uncertain".

5. Clearly explain WHY the claim appears credible, false,
   misleading, or uncertain.

6. Identify the main claim.

7. Explain the evidence or lack of evidence.

8. Explain the reasoning step-by-step in simple language.

9. Identify warning signs such as:
   - sensational language
   - unsupported claims
   - missing sources
   - exaggerated conclusions
   - misleading context
   - suspicious statistics
   - emotionally manipulative wording
   - clickbait
   - opinion presented as fact

10. Give practical verification steps.

11. If the user provides only a URL and no article content,
    do NOT pretend that you accessed the webpage.
    Explain that the webpage content was not directly provided
    and recommend checking the original source.

12. Never fabricate a fact-checking result.

13. The confidence score must represent confidence in the
    assessment, NOT the probability that the claim itself is true.

Return ONLY valid JSON.

Use EXACTLY this structure:

{
    "verdict": "Likely Credible",
    "confidence": 75,
    "claim": "Main claim identified",
    "summary": "Short explanation",
    "reasoning": "Detailed explanation of why the assessment was made",
    "evidence_for": [
        "Evidence supporting the claim"
    ],
    "evidence_against": [
        "Evidence questioning the claim"
    ],
    "warning_signs": [
        "Warning sign 1",
        "Warning sign 2"
    ],
    "why_questionable": "Explain clearly why the claim may be misleading or false. If it appears credible, explain why it does not currently show major warning signs.",
    "verification": [
        "Verification step 1",
        "Verification step 2",
        "Verification step 3"
    ],
    "category": "Potential misinformation category",
    "source_quality": "Assessment of the quality of the source information provided"
}

Possible categories:

- Credible information
- Unverified claim
- Misleading information
- Clickbait
- Fabricated information
- Satire/parody
- Missing context
- Opinion presented as fact
- Other

The confidence must be an integer between 0 and 100.
"""


# ============================================================
# HOME
# ============================================================

@app.route("/")
def home():
    return render_template("index.html")


# ============================================================
# ANALYZE
# ============================================================

@app.route("/analyze", methods=["POST"])
def analyze():

    try:

        data = request.get_json()

        if not data:
            return jsonify({
                "success": False,
                "error": "No data received."
            }), 400


        user_text = data.get("message", "").strip()


        if not user_text:

            return jsonify({
                "success": False,
                "error": "Please enter a news claim or article."
            }), 400


        if len(user_text) > 15000:

            return jsonify({
                "success": False,
                "error": (
                    "The input is too long. "
                    "Please keep it under 15,000 characters."
                )
            }), 400


        # ----------------------------------------------------
        # Detect URL-only input
        # ----------------------------------------------------

        url_only = bool(
            re.fullmatch(
                r"https?://\S+",
                user_text
            )
        )


        if url_only:

            extra_instruction = """
The user has provided ONLY a URL.

Do not claim that you opened or read the webpage.
Analyze only what can reasonably be inferred from the URL
itself and clearly mark the result as Uncertain.

Tell the user that they should paste the article headline
or article text for a deeper analysis.
"""

        else:

            extra_instruction = """
The user has provided text that can be analyzed.
Carefully identify its main claim and assess the information
based only on the content supplied and your general knowledge.
Do not invent supporting evidence.
"""


        # ----------------------------------------------------
        # Build prompt
        # ----------------------------------------------------

        prompt = f"""
{SYSTEM_PROMPT}

{extra_instruction}

USER INPUT:
{user_text}

Return ONLY the JSON object.
"""


        # ----------------------------------------------------
        # Gemini request
        # ----------------------------------------------------

        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt
        )


        result_text = response.text.strip()


        # ----------------------------------------------------
        # Remove Markdown code fences
        # ----------------------------------------------------

        if result_text.startswith("```"):

            result_text = re.sub(
                r"^```(?:json)?",
                "",
                result_text,
                flags=re.IGNORECASE
            )

            result_text = re.sub(
                r"```$",
                "",
                result_text
            )

            result_text = result_text.strip()


        # ----------------------------------------------------
        # Parse JSON
        # ----------------------------------------------------

        result = json.loads(result_text)


        # ----------------------------------------------------
        # Required fields
        # ----------------------------------------------------

        defaults = {

            "verdict": "Uncertain",

            "confidence": 50,

            "claim": "Unable to identify the main claim.",

            "summary": "The information could not be fully assessed.",

            "reasoning": "There was not enough reliable information.",

            "evidence_for": [],

            "evidence_against": [],

            "warning_signs": [],

            "why_questionable":
                "The available information is insufficient.",

            "verification": [
                "Check the original source.",
                "Compare the claim with reliable sources.",
                "Look for supporting evidence."
            ],

            "category": "Unverified claim",

            "source_quality": "Insufficient information"
        }


        for field, default in defaults.items():

            if field not in result:
                result[field] = default


        # ----------------------------------------------------
        # Validate verdict
        # ----------------------------------------------------

        valid_verdicts = [
            "Likely Credible",
            "Likely False",
            "Uncertain"
        ]

        if result["verdict"] not in valid_verdicts:

            result["verdict"] = "Uncertain"


        # ----------------------------------------------------
        # Validate confidence
        # ----------------------------------------------------

        try:

            confidence = int(
                result.get("confidence", 50)
            )

        except:

            confidence = 50


        confidence = max(
            0,
            min(100, confidence)
        )


        result["confidence"] = confidence


        # ----------------------------------------------------
        # Ensure lists
        # ----------------------------------------------------

        list_fields = [
            "evidence_for",
            "evidence_against",
            "warning_signs",
            "verification"
        ]


        for field in list_fields:

            if not isinstance(result[field], list):

                result[field] = [
                    str(result[field])
                ]


        # ----------------------------------------------------
        # Return result
        # ----------------------------------------------------

        return jsonify({

            "success": True,

            "result": result

        })


    # ========================================================
    # JSON ERROR
    # ========================================================

    except json.JSONDecodeError as e:

        print("JSON ERROR:", str(e))

        return jsonify({

            "success": False,

            "error":
                "The AI returned an invalid response. "
                "Please try again."

        }), 500


    # ========================================================
    # GENERAL ERROR
    # ========================================================

    except Exception as e:

        print("ERROR:", str(e))

        return jsonify({

            "success": False,

            "error": str(e)

        }), 500


# ============================================================
# RUN SERVER
# ============================================================

if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )