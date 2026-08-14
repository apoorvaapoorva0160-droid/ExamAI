from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.ai import ask_ai, summarize_document
from services.embeddings import search_pdf, has_indexed_pdf, get_document_full_text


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
    marks: Optional[int] = None
    mode: Optional[str] = None


# =========================
# Ask Question
# =========================

@router.post("/ask")
async def ask(question: Question):

    # =========================
    # Validate Mode & Marks
    # =========================

    if question.mode is not None and question.mode not in ("qa", "summary"):
        raise HTTPException(
            status_code=400,
            detail="Invalid mode value. Allowed values are 'qa', 'summary', or null."
        )

    if question.marks is not None and question.marks not in (2, 5, 8, 10):
        raise HTTPException(
            status_code=400,
            detail="Invalid marks value. Allowed values are 2, 5, 8, 10 or null."
        )

    # =========================
    # Summary Mode
    # =========================

    if question.mode == "summary":
        if not question.doc_id:
            raise HTTPException(
                status_code=400,
                detail="Please select a PDF before generating a summary."
            )

        if not has_indexed_pdf(doc_id=question.doc_id):
            raise HTTPException(
                status_code=404,
                detail="Selected PDF not found or has no indexed content."
            )

        doc_data = get_document_full_text(question.doc_id)

        if not doc_data or not doc_data.get("text"):
            raise HTTPException(
                status_code=404,
                detail="The selected PDF does not contain enough text to summarize."
            )

        answer = summarize_document(
            doc_data["text"],
            filename=doc_data.get("filename")
        )

        if not answer.startswith("⚠️"):
            chat_history.append({
                "question": question.question or "Summary of Document",
                "answer": answer
            })

            if len(chat_history) > 5:
                chat_history.pop(0)

        return {
            "answer": answer
        }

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
        chat_history,
        marks=question.marks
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