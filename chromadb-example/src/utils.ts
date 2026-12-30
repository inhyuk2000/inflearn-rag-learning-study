export function printSearchResult(result: {
    documents?: (string | null)[][] | null;
    distances?: number[][] | null;
    ids: string[][];
}) {
    const documents = result.documents?.[0] ?? [];
    const distances = result.distances?.[0] ?? [];
    const ids = result.ids[0];

    ids.forEach((id, i) => {
        console.log(`[${i + 1} id=${id} distance=${distances[i]?.toFixed(3)}]`);
        console.log(`   ${documents[i]}`);
    });
}