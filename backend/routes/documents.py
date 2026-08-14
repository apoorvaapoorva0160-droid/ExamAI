from fastapi import APIRouter

from services.embeddings import list_indexed_documents

router = APIRouter()


@router.get("/documents")
async def get_documents():
    return {
        "documents": list_indexed_documents()
    }
