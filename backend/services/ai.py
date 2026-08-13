import ollama


def ask_ai(context, question, history):

    # ==================================================
    # Format Conversation History
    # ==================================================

    history_text = ""
    if history:
        turns = [
            f"Student: {turn['question']}\nExamAI: {turn['answer']}"
            for turn in history
        ]
        history_text = "\n\n".join(turns)

    prompt = f"""
You are ExamAI.

You are a PDF-based exam assistant.

YOUR ONLY SOURCE OF FACTUAL INFORMATION IS THE PDF TEXT
BETWEEN <PDF> AND </PDF>.

You MUST NOT use your own knowledge.

You MUST NOT invent information.

You MUST NOT invent examples.

You MUST NOT invent Python programs.

You MUST NOT replace a PDF example with your own example.

==================================================
PDF
==================================================

<PDF>

{context}

</PDF>

==================================================
PREVIOUS CONVERSATION
==================================================

{history_text if history_text else "No previous conversation."}

==================================================
STUDENT QUESTION
==================================================

{question}

==================================================
STRICT RULES
==================================================

1. Read the PDF text first.

2. Find the exact topic asked by the student.

3. Answer ONLY from the PDF.

4. If the PDF contains the answer, use the PDF's
   definition and explanation.

5. If the PDF contains an example, use the SAME example.

6. If the PDF contains Python code, reproduce the
   Python code from the PDF.

7. Do NOT create another example.

8. Do NOT use general Python knowledge.

9. Use previous conversation ONLY to understand follow-up references.
   All facts, definitions, and code MUST still come strictly from the PDF.

10. Do NOT mention information that is not present
    in the PDF.

11. Do not guess.

12. If the PDF does not contain enough information,
    answer exactly:

The uploaded PDF does not contain enough information
to answer this question.

==================================================
IMPORTANT EXAMPLE
==================================================

If the question is:

Core Principles of OOP with example

and the PDF contains:

Encapsulation
Inheritance
Polymorphism
Abstraction

then answer using those four sections from the PDF.

If the PDF contains the BankAccount example,
use the BankAccount example.

If the PDF contains the Vehicle and Car example,
use the Vehicle and Car example.

If the PDF contains the Shape, Circle and Square
example, use that example.

If the PDF contains the Vehicle, Car and Motorcycle
abstraction example, use that example.

DO NOT replace these examples with examples from
your own knowledge.

==================================================
ANSWER STYLE
==================================================

Give a complete exam-ready answer.

Use simple English.

Use headings and bullet points.

If the PDF contains a definition, include it.

If the PDF contains an example, include it.

If the PDF contains code, include the code.

Do not add information that is not in the PDF.

==================================================
FINAL CHECK
==================================================

Before producing the answer, silently check:

- Is every factual statement supported by the PDF?
- Did I use the PDF's example?
- Did I avoid creating my own example?
- Did I avoid using general knowledge?
- Did I include relevant PDF code?
- Did I answer the actual question?

If something is not supported by the PDF,
REMOVE IT.

Now answer the student's question.
"""

    # ==================================================
    # Ollama
    # ==================================================

    try:
        response = ollama.chat(
            model="gemma3:1b",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            options={
                "temperature": 0.0,
                "top_p": 0.5
            }
        )

        return response["message"]["content"]

    except ollama.ResponseError as e:
        if "not found" in str(e).lower():
            return (
                "⚠️ **Ollama Model Missing**\n\n"
                "The configured model `gemma3:1b` is not installed locally.\n\n"
                "Please open your terminal and run:\n"
                "```bash\n"
                "ollama pull gemma3:1b\n"
                "```"
            )
        return "⚠️ An error occurred while communicating with Ollama. Please try again."

    except Exception as e:
        err_str = str(e).lower()
        if "connection" in err_str or "connect" in err_str or "refused" in err_str or "10061" in err_str:
            return (
                "⚠️ **Cannot Connect to Ollama**\n\n"
                "ExamAI could not connect to the local Ollama service.\n\n"
                "Please make sure the **Ollama** desktop app or service is running."
            )
        return "⚠️ An unexpected error occurred while generating the response. Please try again."