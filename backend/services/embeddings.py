import os
import re
import uuid
import chromadb
from sentence_transformers import SentenceTransformer


# =========================
# Embedding Model
# =========================

model = SentenceTransformer("all-MiniLM-L6-v2")


# =========================
# ChromaDB
# =========================

client = chromadb.PersistentClient(
    path="chroma_db"
)

collection = client.get_or_create_collection(
    name="examai"
)


# =========================
# Check Indexed PDF
# =========================

def has_indexed_pdf(doc_id=None):
    try:
        if doc_id:
            results = collection.get(
                where={"doc_id": doc_id},
                limit=1
            )
            return len(results.get("ids", [])) > 0
        return collection.count() > 0
    except Exception as e:
        print("Chroma count error:", e)
        return False


# =========================
# List Indexed Documents
# =========================

def list_indexed_documents():
    try:
        results = collection.get(include=["metadatas"])
    except Exception as e:
        print("List documents error:", e)
        return []

    metadatas = results.get("metadatas") or []
    documents = {}

    for metadata in metadatas:
        if not metadata:
            metadata = {}

        raw_doc_id = metadata.get("doc_id")
        filename = metadata.get("filename")

        if raw_doc_id:
            key = raw_doc_id
            doc_id = raw_doc_id
            display_name = filename or "Unknown"
        else:
            if filename:
                key = f"legacy:{filename}"
                doc_id = key
                display_name = filename
            else:
                key = "legacy:unknown"
                doc_id = "legacy:unknown"
                display_name = "Legacy Document"

        if key not in documents:
            documents[key] = {
                "doc_id": doc_id,
                "filename": display_name,
                "pages": set(),
                "chunks": 0,
            }

        entry = documents[key]
        entry["chunks"] += 1

        page = metadata.get("page")
        if page is not None:
            entry["pages"].add(page)

    result = []
    for entry in documents.values():
        result.append({
            "doc_id": entry["doc_id"],
            "filename": entry["filename"],
            "pages": len(entry["pages"]),
            "chunks": entry["chunks"],
        })

    result.sort(key=lambda d: d["filename"].lower())
    return result


# =========================
# Store PDF
# =========================

def store_pdf(pages, doc_id=None, filename=None):

    doc_id = doc_id or uuid.uuid4().hex[:8]
    filename = filename or "document.pdf"

    chunk_size = 800
    overlap = 200

    chunks = []
    metadatas = []
    ids = []

    for page_data in pages:

        page_number = page_data["page"]
        text = page_data["text"]

        start = 0
        chunk_number = 0

        while start < len(text):

            end = start + chunk_size

            chunk = text[start:end].strip()

            if chunk:

                chunks.append(chunk)

                metadatas.append({
                    "doc_id": doc_id,
                    "filename": filename,
                    "page": page_number,
                    "chunk": chunk_number
                })

                ids.append(f"{doc_id}_p{page_number}_c{chunk_number}")

                chunk_number += 1

            start += chunk_size - overlap

    # ==================================================
    # Delete previous chunks for this specific document if re-uploading
    # ==================================================

    try:
        existing = collection.get(
            where={"doc_id": doc_id}
        )

        if existing.get("ids"):
            collection.delete(
                ids=existing["ids"]
            )

    except Exception as e:
        print("Delete Error:", e)

    # =========================
    # Check PDF
    # =========================

    if not chunks:
        print("No text found in PDF.")
        return doc_id

    # =========================
    # Create Embeddings
    # =========================

    embeddings = model.encode(
        chunks,
        normalize_embeddings=True
    ).tolist()

    # =========================
    # Store in ChromaDB
    # =========================

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )

    print(
        f"Stored {len(chunks)} chunks for document '{filename}' (ID: {doc_id})."
    )

    return doc_id


# =========================
# Search PDF
# =========================

def search_pdf(question, doc_id=None):

    # =========================
    # Expand common abbreviations
    # =========================

    replacements = {
        "oop": "object oriented programming",
        "oops": "object oriented programming",
        "dbms": "database management system",
        "os": "operating system",
        "cn": "computer networks",
        "dsa": "data structures and algorithms"
    }

    search_question = question.lower()

    for short, full in replacements.items():
        search_question = search_question.replace(
            short,
            full
        )

    # =========================
    # Search Query
    # =========================

    question_embedding = model.encode(
        search_question,
        normalize_embeddings=True
    ).tolist()

    # =========================
    # Retrieve relevant chunks
    # =========================

    query_kwargs = {
        "query_embeddings": [question_embedding],
        "n_results": 6
    }

    if doc_id:
        query_kwargs["where"] = {"doc_id": doc_id}

    results = collection.query(**query_kwargs)

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]

    # =========================
    # Build relevant context
    # =========================

    selected = []

    for document, metadata in zip(
        documents,
        metadatas
    ):
        selected.append({
            "text": document,
            "doc_id": metadata.get("doc_id"),
            "filename": metadata.get("filename", "Unknown"),
            "page": metadata.get("page", "Unknown"),
            "chunk": metadata.get("chunk", 0)
        })

    # =========================
    # Add nearby chunks (scoped to same document and page)
    # =========================

    expanded = []

    for item in selected:

        item_doc_id = item.get("doc_id")
        page = item["page"]
        chunk_number = item["chunk"]

        if item_doc_id:
            where_filter = {
                "$and": [
                    {"doc_id": item_doc_id},
                    {"page": page}
                ]
            }
        else:
            where_filter = {
                "page": page
            }

        page_results = collection.get(
            where=where_filter
        )

        page_documents = page_results.get(
            "documents",
            []
        )

        page_metadatas = page_results.get(
            "metadatas",
            []
        )

        for document, metadata in zip(
            page_documents,
            page_metadatas
        ):

            current_chunk = metadata.get(
                "chunk",
                0
            )

            if abs(current_chunk - chunk_number) <= 1:

                expanded.append({
                    "text": document,
                    "doc_id": metadata.get("doc_id", item_doc_id),
                    "filename": metadata.get("filename", item.get("filename", "Unknown")),
                    "page": metadata.get("page", page),
                    "chunk": current_chunk
                })

    # =========================
    # Remove duplicates
    # =========================

    unique = {}

    for item in expanded:

        key = (
            item.get("doc_id"),
            item["page"],
            item["chunk"]
        )

        unique[key] = item

    # =========================
    # Sort
    # =========================

    final_chunks = sorted(
        unique.values(),
        key=lambda x: (
            str(x.get("doc_id", "")),
            x["page"] if isinstance(x["page"], int) else 0,
            x["chunk"] if isinstance(x["chunk"], int) else 0
        )
    )

    # =========================
    # LIMIT CONTEXT
    # =========================

    final_chunks = final_chunks[:10]

    # =========================
    # Build context
    # =========================

    context_parts = []

    for item in final_chunks:

        context_parts.append(
            f"[Page {item['page']}]\n"
            f"{item['text']}"
        )

    context = "\n\n".join(
        context_parts
    )

    # =========================
    # Debug
    # =========================

    print("\n==============================")
    print("QUESTION:")
    print(question)

    print("==============================")
    print("RETRIEVED PDF CHUNKS:")

    for item in final_chunks:

        print(
            f"Doc: {item.get('filename')} (ID: {item.get('doc_id')}) | "
            f"Page {item['page']} | "
            f"Chunk {item['chunk']}"
        )

    print("==============================")
    print(
        "CONTEXT CHARACTERS:",
        len(context)
    )
    print("==============================\n")

    return context


# =========================
# Get Full Document Text
# =========================

def get_document_full_text(doc_id: str):
    """
    Retrieve all chunks for a specific document in chronological page/chunk order
    without semantic filtering. Returns {"text": full_text, "filename": filename} or None.
    """
    if not doc_id or not isinstance(doc_id, str) or not doc_id.strip():
        return None

    doc_id = doc_id.strip()

    try:
        results = collection.get(
            where={"doc_id": doc_id},
            include=["documents", "metadatas"]
        )
    except Exception as e:
        print("Error retrieving full document text:", e)
        return None

    documents = results.get("documents") or []
    metadatas = results.get("metadatas") or []

    if not documents or not metadatas:
        return None

    paired = []
    filename = "Document"

    for doc, meta in zip(documents, metadatas):
        if not meta:
            meta = {}
        if meta.get("filename"):
            filename = meta.get("filename")

        page = meta.get("page")
        chunk = meta.get("chunk")
        page_num = page if isinstance(page, int) else 0
        chunk_num = chunk if isinstance(chunk, int) else 0

        paired.append({
            "text": doc,
            "page": page_num,
            "chunk": chunk_num
        })

    paired.sort(key=lambda x: (x["page"], x["chunk"]))

    formatted_parts = []
    current_page = None

    for item in paired:
        if item["page"] != current_page:
            current_page = item["page"]
            formatted_parts.append(f"\n--- [Page {current_page}] ---\n{item['text']}")
        else:
            formatted_parts.append(item["text"])

    full_text = "\n\n".join(formatted_parts).strip()

    return {
        "text": full_text,
        "filename": filename
    }


# =========================
# Delete Document
# =========================

def delete_document(doc_id: str) -> dict:
    """
    Safely delete a single document's ChromaDB chunks and associated physical file.
    Strictly validates doc_id, rejects legacy IDs, and leaves other documents untouched.
    """
    if not isinstance(doc_id, str) or not doc_id.strip():
        return {
            "success": False,
            "message": "Invalid document ID.",
            "doc_id": doc_id,
            "deleted_chunks": 0,
            "deleted_file": None,
        }

    doc_id = doc_id.strip()

    # Reject legacy IDs
    if doc_id.startswith("legacy:") or ":" in doc_id:
        return {
            "success": False,
            "message": "Legacy documents cannot be deleted.",
            "doc_id": doc_id,
            "deleted_chunks": 0,
            "deleted_file": None,
        }

    # Validate doc_id format (alphanumeric, hyphens, underscores)
    if not re.match(r"^[a-zA-Z0-9_-]+$", doc_id):
        return {
            "success": False,
            "message": "Invalid document ID format.",
            "doc_id": doc_id,
            "deleted_chunks": 0,
            "deleted_file": None,
        }

    # Find ChromaDB chunks for this doc_id
    try:
        existing = collection.get(where={"doc_id": doc_id})
    except Exception as e:
        print("Error querying chunks for deletion:", e)
        return {
            "success": False,
            "message": f"Database error: {str(e)}",
            "doc_id": doc_id,
            "deleted_chunks": 0,
            "deleted_file": None,
        }

    chunk_ids = existing.get("ids") or []

    if not chunk_ids:
        return {
            "success": False,
            "message": "Document not found.",
            "doc_id": doc_id,
            "deleted_chunks": 0,
            "deleted_file": None,
        }

    # Delete ONLY the matching chunk IDs
    try:
        collection.delete(ids=chunk_ids)
        print(f"Deleted {len(chunk_ids)} ChromaDB chunks for document ID: {doc_id}")
    except Exception as e:
        print("Error deleting ChromaDB chunks:", e)
        return {
            "success": False,
            "message": f"Failed to delete chunks: {str(e)}",
            "doc_id": doc_id,
            "deleted_chunks": 0,
            "deleted_file": None,
        }

    # Find and delete the physical uploaded file
    deleted_file = None
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    uploads_dir = os.path.join(base_dir, "uploads")
    if not os.path.exists(uploads_dir):
        uploads_dir = os.path.abspath("uploads")

    if os.path.exists(uploads_dir):
        prefix = f"{doc_id}_"
        for fname in os.listdir(uploads_dir):
            if fname.startswith(prefix):
                fpath = os.path.join(uploads_dir, fname)
                if os.path.isfile(fpath):
                    try:
                        os.remove(fpath)
                        deleted_file = fname
                        print(f"Deleted physical file from disk: {fname}")
                    except Exception as fe:
                        print(f"Failed to delete physical file {fname}:", fe)

    return {
        "success": True,
        "message": "Document deleted successfully.",
        "doc_id": doc_id,
        "deleted_chunks": len(chunk_ids),
        "deleted_file": deleted_file,
    }