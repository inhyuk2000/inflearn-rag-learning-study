export class OllamaEmbeddingFunciton {
    private url: string;
    private model: string;

    constructor(options: {url?: string; model?: string } = {}) {
        this.url = options.url ?? "http://localhost:11434"
        this.model = options.model ?? "bge-m3"
    }

    name(): String {
        return `ollama-${this.model}`;
    }
    /**
     * Generates embeddings for the given texts.
     * @param texts - Array of text strings to embed
     * @returns Promise resolving to array of embedding vectors
     */
    async generate(texts: string[]): Promise<number[][]> {
        const response = await fetch(`${this.url}/api/embed`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: this.model, input: texts }),
        });

        if (!response.ok) {
            throw new Error(`Ollama 요청 실패: ${response.status}`);
        }

        const data = (await response.json()) as { embeddings: number[][] };
        return data.embeddings;
    }
}