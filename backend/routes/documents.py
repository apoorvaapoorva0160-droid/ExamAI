from fastapi import APIRouter, HTTPException

from services.embeddings import list_indexed_documents, delete_document

router = APIRouter()


@router.get("/documents")
async def get_documents():
    return {
        "documents": list_indexed_documents()
    }


@router.delete("/documents/{doc_id}")
async def delete_document_by_id(doc_id: str):
    if doc_id.startswith("legacy:") or ":" in doc_id:
        raise HTTPException(
            status_code=400,
            detail="Legacy documents cannot be deleted."
        )

    result = delete_document(doc_id)

    if not result.get("success"):
        if result.get("message") == "Document not found.":
            raise HTTPException(
                status_code=404,
                detail=result.get("message", "Document not found.")
            )
        raise HTTPException(
            status_code=400,
            detail=result.get("message", "Failed to delete document.")
        )

    return result
