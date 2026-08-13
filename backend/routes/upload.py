import os
import shutil
import uuid
from fastapi import APIRouter, UploadFile, File

from services.pdf_reader import extract_text
from services.embeddings import store_pdf

router = APIRouter()

UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    # Generate unique document ID
    doc_id = uuid.uuid4().hex[:8]

    # Safely sanitize filename to prevent path traversal
    safe_filename = os.path.basename(file.filename) or "document.pdf"

    # Unique file path on disk to prevent overwriting
    file_path = os.path.join(
        UPLOAD_FOLDER,
        f"{doc_id}_{safe_filename}"
    )

    # Save PDF to disk
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    # Extract PDF page-by-page
    pages = extract_text(file_path)

    # Create and store embeddings in ChromaDB
    store_pdf(
        pages,
        doc_id=doc_id,
        filename=safe_filename
    )

    return {
        "message": "PDF uploaded successfully!",
        "pages": len(pages),
        "doc_id": doc_id,
        "filename": safe_filename
    }