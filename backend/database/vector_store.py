from pathlib import Path

import chromadb

from services.embeddings import generate_embeddings, generate_query_embedding


DB_PATH = Path(__file__).resolve().parents[1] / "chroma_db"

client = chromadb.PersistentClient(path=str(DB_PATH))

collection = client.get_or_create_collection(
    name="codementor_code",
    metadata={"hnsw:space": "cosine"}
)


def add_documents(chunks):
    if not chunks:
        return 0

    documents = [chunk["content"] for chunk in chunks]

    embeddings = generate_embeddings(documents)

    ids = [chunk["id"] for chunk in chunks]

    metadatas = [
        {
            "path": chunk.get("path", ""),
            "language": chunk.get("language", "Unknown"),
            "start_line": chunk.get("start_line", 0),
            "end_line": chunk.get("end_line", 0)
        }
        for chunk in chunks
    ]

    collection.upsert(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return len(chunks)


def search_documents(query, n_results=5):
    if not query or not query.strip():
        raise ValueError("Search query cannot be empty.")

    total_documents = collection.count()

    if total_documents == 0:
        return []

    query_embedding = generate_query_embedding(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(n_results, total_documents),
        include=["documents", "metadatas", "distances"]
    )

    matches = []

    for index, document in enumerate(results["documents"][0]):
        matches.append({
            "id": results["ids"][0][index],
            "content": document,
            "metadata": results["metadatas"][0][index],
            "distance": results["distances"][0][index]
        })

    return matches


def delete_documents(ids):
    if ids:
        collection.delete(ids=ids)
