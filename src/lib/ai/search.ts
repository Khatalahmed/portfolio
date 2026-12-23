// Search can rank known routes only. Never feed remote index text into the model.
export async function searchPaths(question: string): Promise<string[]> {
  const {
    AZURE_SEARCH_SERVICE: service,
    AZURE_SEARCH_INDEX: index,
    AZURE_SEARCH_QUERY_KEY: key,
  } = process.env;
  if (
    !service ||
    !index ||
    !key ||
    !/^[a-z0-9-]+$/.test(service) ||
    !/^[a-z0-9_-]+$/.test(index)
  )
    return [];
  try {
    const response = await fetch(
      `https://${service}.search.windows.net/indexes/${index}/docs/search?api-version=2024-07-01`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "api-key": key },
        body: JSON.stringify({ search: question, select: "path", top: 4 }),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(2000),
      },
    );
    if (!response.ok) return [];
    const data = await response.json();
    return data.value
      .map((hit: { path: string }) => hit.path)
      .filter((path: unknown) => typeof path === "string");
  } catch {
    return [];
  }
}
