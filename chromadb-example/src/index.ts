import { ChromaClient } from "chromadb"
import { OllamaEmbeddingFunciton } from "./ollama.embedding.js";
import { printSearchResult } from "./utils.js";
import { chunkText } from "./chunker.js";
import { documents } from "./sample-data.js";

const client = new ChromaClient();
const embedder = new OllamaEmbeddingFunciton()

const collection = await client.getOrCreateCollection({ // 현재 임베딩은 진행하지 않음. 그냥 외부 문서 가져와서 청킹만 수행함.
    name: "demo-chunks",
    embeddingFunction: embedder,
    metadata: { "hnsw:space": "cosine" }, // 텍스트 의미 검색에서는 코사인 기반 유사도가 가장 자연스러움.
});

type ChunkMeta = { title: string; docIdx: number; chunkIdx: number };

const ids: string[] = [];
const docs: string[] = [];
const metadatas: ChunkMeta[] = [];

/* 청킹 활용 **/
documents.forEach((doc, docIdx) => { // doc: {"title": "...",  "body": "..."}
    const chunks = chunkText(doc.body, 120);
    chunks.forEach((chunk, chunkIdx) => {
        ids.push(`doc-${docIdx}-chunk-${chunkIdx}`);
        docs.push(chunk);
        metadatas.push({ title: doc.title, docIdx, chunkIdx });
    });
});

/* 임베딩 **/
await collection.upsert({
    ids,
    documents: docs,
    metadatas,
});

const count = await collection.count();
console.log("저장된 청크 개수: ", count);



// console.log("준비된 컬렉션:", collection.name);

// const firstDocChunks = chunkText(documents[0].body, 120);
// console.log("첫 문서의 청크 개수: ", firstDocChunks.length);
// firstDocChunks.forEach((chunk, i) => {
//     console.log(`[${i + 1}] (${chunk.length}자) ${chunk}`);
// })



/** 
 *  긴 텍스트를 RAG 임베딩한다면, 청킹에 대한 개념이 필요함.
 *  가능하긴 하지만 잘 동작하지 않는 경우가 많음
 *  1. 임베딩 모델의 입력값 한계 -> 입력 > 토큰 한계 -> 에러 발생 혹은 임의로 청킹 가능
 *  2. 정밀도가 떨어짐 - 긴 문서 내의 다양한 주제 -> 긴 문서를 하나의 벡터로 넣으면 의미가 평균화됨.
 *  청킹 전략
 *  - 고정 길이 청킹
 *  - 문장이나 문단 단위 청킹 (마침표 혹은 줄바꿈 기준)
 */ 

// const result = await collection.query({
//     queryTexts: ["커피"],
//     nResults: 10,
// })

// const documents = result.documents?.[0] ?? [];
// const distances = result.distances?.[0] ?? [];

// const threshold = 0.5
// const filtered = documents.filter((_, i) => (distances[i] ?? 1) < threshold);

// console.log("거른 결과: ", filtered);

// await collection.upsert({
//     ids: ["d-1", "d-2", "d-3", "d-4"],
//     documents: [
//         "원두를 직접 갈아 마시는 커피의 매력",
//         "캡슐 머신으로 빠르게 즐기는 에스프레소",
//         "전기 자동차의 충전 효율 비교",
//         "도심 자전거 출퇴근 경험담",
//     ],
//     metadatas: [
//         { category: "drink", year: 2024 },
//         { category: "drink", year: 2025 },
//         { category: "transport", year: 2024 },
//         { category: "transport", year: 2025 }
//     ],
// });

// console.log("데이터 채운 뒤 문서 개수: ", await collection.count());

// const result = await collection.query({
//     queryTexts: ["요즘 좋아하는 것"],
//     nResults: 3,
//     where: { category: "drink" },
// });

// console.log("결과 문서: ", result.documents?.[0]);

// const result2 = await collection.query({
//     queryTexts: ["요즘 트렌드"],
//     nResults: 3,
//     where: {
//         $and: [
//             { category: { $eq: "drink" } },
//             { year: { $gte: 2025 } },
//         ],
//     },
// });

// console.log("결과: ", result2.documents?.[0]);