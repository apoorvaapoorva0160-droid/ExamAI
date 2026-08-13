def search_text(text, query):
    lines = text.split("\n")

    results = []

    for line in lines:
        if query.lower() in line.lower():
            results.append(line)

    return results