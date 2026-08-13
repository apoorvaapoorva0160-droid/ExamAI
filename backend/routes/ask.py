from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel

from services.ai import ask_ai
from services.embeddings import search_pdf, has_indexed_pdf


router = APIRouter()


# =========================
# Chat History
# =========================

chat_history = []


# =========================
# Question Model
# =========================

class Question(BaseModel):
    question: str
    doc_id: Optional[str] = None


# =========================
# Ask Question
# =========================

@router.post("/ask")
async def ask(question: Question):

    # =========================
    # Check PDF
    # =========================

    if not has_indexed_pdf(doc_id=question.doc_id):
        if question.doc_id:
            return {
                "answer": "Selected PDF not found or has no indexed content."
            }
        return {
            "answer": "Please upload a PDF first."
        }

    # =========================
    # Search PDF
    # =========================

    context = search_pdf(
        question.question,
        doc_id=question.doc_id
    )

    # =========================
    # Check Search Result
    # =========================

    if not context or not context.strip():

        return {
            "answer":
            "The uploaded PDF does not contain enough information to answer this question."
        }

    # =========================
    # Ask Ollama
    # =========================

    answer = ask_ai(
        context,
        question.question,
        chat_history
    )

    # =========================
    # Save Conversation
    # =========================

    if not answer.startswith("⚠️"):
        chat_history.append({
            "question": question.question,
            "answer": answer
        })

        # =========================
        # Keep Last 5
        # =========================

        if len(chat_history) > 5:
            chat_history.pop(0)

    # =========================
    # Return Answer
    # =========================

    return {
        "answer": answer
    }


# =========================
# Clear Chat
# =========================

@router.post("/clear-chat")
async def clear_chat():

    chat_history.clear()

    return {
        "message": "Chat history cleared."
    }