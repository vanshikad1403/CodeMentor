def split_into_chunks(content, chunk_size=80, overlap=15):
    if chunk_size <= 0:
        raise ValueError("Chunk size must be positive.")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("Overlap must be smaller than chunk size.")

    lines = content.splitlines()

    if not lines:
        return []

    chunks = []
    start = 0

    while start < len(lines):
        end = min(start + chunk_size, len(lines))

        chunks.append({
            "content": "\n".join(lines[start:end]),
            "start_line": start + 1,
            "end_line": end
        })

        if end == len(lines):
            break

        start += chunk_size - overlap

    return chunks


def parse_source_files(source_files):
    parsed_chunks = []

    for source_file in source_files:
        path = source_file.get("path", "")
        language = source_file.get("language", "Unknown")
        content = source_file.get("content", "")

        if not content.strip():
            continue

        chunks = split_into_chunks(content)

        for index, chunk in enumerate(chunks):
            parsed_chunks.append({
                "id": f"{path}::chunk_{index}",
                "path": path,
                "language": language,
                "content": chunk["content"],
                "start_line": chunk["start_line"],
                "end_line": chunk["end_line"]
            })

    return parsed_chunks
