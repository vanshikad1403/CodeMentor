from services.code_parser import parse_source_files
from database.vector_store import add_documents, search_documents


def index_repository(source_files):
    if not source_files:
        return 0

    chunks = parse_source_files(source_files)

    if not chunks:
        return 0

    return add_documents(chunks)


def retrieve_relevant_code(query, n_results=5):
    if not query or not query.strip():
        raise ValueError("Query cannot be empty.")

    return search_documents(query, n_results)


def build_context(matches):
    if not matches:
        return "No relevant code was found in the repository."

    context_parts = []

    for match in matches:
        metadata = match["metadata"]

        context_parts.append(
            f"File: {metadata['path']}\n"
            f"Language: {metadata['language']}\n"
            f"Lines: {metadata['start_line']}-{metadata['end_line']}\n"
            f"Code:\n{match['content']}"
        )

    return "\n\n---\n\n".join(context_parts)
