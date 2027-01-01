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

async function search(query: string, nResults = 3, dedupByDoc = false) {
    const fetched = dedupByDoc ? nResults * 5 : nResults;
    const result = await collection.query({
        queryTexts: [query],
        nResults: fetched,
    });

    const documents = result.documents?.[0] ?? [];
    const distances = result.distances?.[0] ?? [];
    const metadatas = result.metadatas?.[0] ?? [];
    const ids = result.ids[0];

    const seen = new Set<number>();
    const filtered: number[] = [];

    for (let i = 0; i < ids.length; i++) {
        const docIdx = (metadatas[i] as { docIdx?: number } | null)?.docIdx;
        if (dedupByDoc && docIdx !== undefined) {
            if (seen.has(docIdx)) continue;
            seen.add(docIdx);
        }
        filtered.push(i);
        if (filtered.length >= nResults) break;
    }

    console.log(`\n[질의] ${query}`);
    console.log("-".repeat(60));

    filtered.forEach((idx, rank) => {
        const dist = distances[idx]?.toFixed(3);
        const title = (metadatas[idx] as { title?: string } | null)?.title ?? "(제목 없음)";
        console.log(`[${rank + 1}] ${title} (distance=${dist})`);
        console.log(`    ${docs[idx]}\n`);
    });
}

async function searchWithThreshold(query: string, threshold = 0.5) {
    const result = await collection.query({
        queryTexts: [query],
        nResults: 5,
    });

    const docs = result.documents?.[0] ?? [];
    const distances = result.distances?.[0] ?? [];

    console.log(`\n[질의] ${query} (threshold=${threshold})`);
    console.log("-".repeat(60));

    const filtered = distances
        .map((dist, i) => ({ dist, doc: docs[i] }))
        .filter((r): r is { dist: number; doc: string } =>
            r.dist !== null && r.dist !== undefined && r.doc !== null && r.dist < threshold,
        );

    if (filtered.length === 0) {
        console.log("관련도 있는 결과를 찾지 못했습니다.");
        return;
    }

    filtered.forEach((r, i) => {
        console.log(`[${i + 1}] (distance=${r.dist.toFixed(3)}) ${r.doc}`);
    });
}

// RAG 답변 품질이 낮은 케이스
// 1. 너무 구체적인 질문: "에티오피아 게이샤 원두 가격대"
// 2. 동음이의어: "충전이 잘 안된다." -> 전기차 충전, 핸드폰 충전

// Embedding 이 동일하게 되었는 지 점검. (결정적인 요소가 있는지 확인)
const [a] = await embedder.generate(["커피 한 잔"]);
const [b] = await embedder.generate(["커피 한 잔"]);

// console.log("같은 결과 여부: ", JSON.stringify(a) === JSON.stringify(b));
// console.log("a 첫 다섯 값: ", a.slice(0, 5));
// console.log("b 첫 다섯 값: ", b.slice(0, 5));

const result = await collection.query({
    queryTexts: ["양자역학의 슈뢰딩거 방정식"],
    nResults: 5,
});

// 최소값:  0.686, 평균값:  0.714 -> collection 안에 이 query에 가까운 답변이 없음.
const distances = result.distances?.[0] ?? [];
console.log("distance 분포: ", distances.map((d) => d.toFixed(3)));
console.log("최소값: ", Math.min(...distances).toFixed(3));
console.log("평균값: ", (distances.reduce((a, b) => a + b, 0) / distances.length).toFixed(3));

// await searchWithThreshold("커피 원두 맛 차이", 0.5);
// await searchWithThreshold("오늘 점심 메뉴 추천", 0.5);

// await search("커피 원두 맛 차이", 3, true);

// const userQuery = process.argv[2]; // 외부에서 사용자 요청을 받는 부분 npm script로 동작.
// if (userQuery) {
//     await search(userQuery, 2);
// }

// const queries = [
//     "원두 산지가 맛에 미치는 영향",
//     "겨울에 전기차 충전이 느린 이유",
//     "자전거로 통근할 때 신경 쓸 점",
//     "오늘 점심 메뉴 추천",
// ]

// for (const q of queries) {
//     await search(q, 2);
// }

// await search("커피 원두에 따라 맛이 어떻게 달라지나요?");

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