from sentence_transformers import SentenceTransformer

_model = None

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


def get_model():
    global _model

    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)

    return _model


def generate_embeddings(texts):
    if not texts:
        return []

    model = get_model()

    embeddings = model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    return embeddings.tolist()


def generate_query_embedding(query):
    if not query or not query.strip():
        raise ValueError("Query cannot be empty.")

    return generate_embeddings([query])[0]
