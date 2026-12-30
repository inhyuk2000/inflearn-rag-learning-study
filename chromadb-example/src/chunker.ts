/* 데이터 청킹 (청킹 전략) **/

export function chunkText(text: string, chunkSize = 120): string[] { // 한국어 기준: chunkSize는 100~500자가 무난함.
    const sentences = text.split(/(?<=[.!?])\s+/)
    const chunks: string[] = []
    let current = "";

    /* chunks: ["...", "...", ...] **/

    for (const sentence of sentences) {
        if ((current + sentence).length > chunkSize && current.length > 0) {
            chunks.push(current.trim());
            current = sentence;
        } else {
            current += (current ? " " : "") + sentence;
        }
    }

    if (current.trim()) {
        chunks.push(current.trim());
    }

    return chunks;
}