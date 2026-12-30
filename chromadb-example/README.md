## SourceCode

// const result = await collection.query({
//     queryTexts: ["커피"],
//     nResults: 3,
// })

// printSearchResult(result)

// const collection = await client.getOrCreateCollection({
//     name: "test",
//     embeddingFunction: embedder,
//     metadata: {
//         "hnsw:space": "cosine",
//         embeddingModel: "bge-m3",
//         embeddingDim: 1024,
//         createdAt: "2026-12-27",
//         chunkingVersion: "v1",
//     }
// })

// await collection.add({
//     ids: ["a", "b", "c"],
//     documents: [
//         "오늘 아침 따뜻한 라떼 한 잔",
//         "출근길에 마신 아메리카노",
//         "친구가 새 자전거를 샀다",
//     ]
// })

// const result = await collection.query({
//     queryTexts: ["커피 한 잔"],
//     nResults: 3,
// })

// console.log("문서들: ", result.documents?.[0]);
// console.log("거리들: ", result.distances?.[0]);

// const fetched = await client.getCollection({ name: "test" });
// console.log("컬렉션 메타데이터: ", fetched.metadata);

// const result = await collection.query({
//     queryTexts: ["커피 마시기 좋은 시간"],
//     nResults: 3,
// })

// console.log(JSON.stringify(result, null, 2));

// await collection.upsert({
//     ids: ["doc-5", "doc-6"],
//     documents: [
//         "비행기는 하늘을 가른다.",
//         "버스는 도시 곳곳을 잇는다.",
//     ],
//     metadatas: [
//         { category: "transport", subcategory: "air" },
//         { category: "transport", subcategory: "road" },
//     ],
// });

// console.log("재추가 후 개수: ", await collection.count())

// const all = await collection.get()
// if (all.ids.length > 0) {
//     await collection.delete({ ids: all.ids })
// }

// console.log("비운 뒤 개수: ", await collection.count());

// await  collection.delete({
//     where: { type: "temp" }
// });

// await collection.add({
//     ids: ["temp-1", "temp-2", "temp-3"],
//     documents: ["임시 1", "임시 2", "임시 3"],
//     metadatas: [
//         { type: "temp" },
//         { type: "temp" },
//         { type: "temp" },
//     ],
// })

// console.log("삭제 후 개수: ", await collection.count())

// await collection.delete({
//     ids: ["doc-4", "doc-5"],
// })

// const all = await collection.get();
// console.log("남은 문서 ids: ", all.ids)

// await collection.delete({
//     ids: ["doc-100"],
// })

// const result = await collection.get({ ids: ["doc-100"] });
// console.log("삭제 후 조회 결과: ", result.ids.length)

// const result1 = await collection.get({ ids: ["doc-4"] })
// console.log("수정 전 메타데이터: ", result1.metadatas);

// await collection.upsert({
//     ids: ["doc-100"],
//     documents: ["같은 아이디로 다시 들어왔어요."],
// });

// const result = await collection.get({ ids: ["doc-100"] })
// console.log("upsert로 추가된 문서: ", result.documents);

// await collection.update({
//     ids: ["doc-1"],
//     documents: ["커피는 잠깐의 쉼을 선물한다."],
// })

// const result = await collection.get({ ids: ["doc-1"] })
// console.log("수정된 문서: ", result.documents);



// const preview = await collection.peek({ limit: 3 });

// console.log("미리보기 ids: ", preview.ids);
// console.log("미리보기 문서: ", preview.documents);

// const result = await collection.get({
//     where: {category: "transport"},
// })

// const result = await collection.get()
// console.log("transport 카테고리 문서들: ", result.documents);

// await collection.add({
//     ids: ["doc-1", "doc-2", "doc-3"],
//     documents: [
//         "라떼 한 잔이 하루를 채워 준다.",
//         "에스프레소는 짧지만 강렬하다.",
//         "자동차는 도시를 빠르게 가로지른다.",
//     ],
// })

// await collection.add({
//     ids: ["doc-4", "doc-5"],
//     documents: [
//         "비행기는 하늘을 가른다.",
//         "버스는 도시 곳곳을 잇는다.",
//     ],
//     metadatas: [
//         {
//             category: "transport", subcategory: "air"
//         },
//         {
//             category: "transport", subcategory: "road"
//         }
//     ]
// })

// await collection.add({
//     ids: ["doc-1"],
//     documents: ["이미 존재하는 id로 덮어쓰기 시도"],
// })

// const result = await collection.get({ ids: ["doc-1"] });
// console.log("doc-1의 현재 내용: ", result.documents)
// console.log("전체 개수: ", await collection.count());

// const count = await collection.count()
// console.log("저장된 문서 개수: ", count)

/*

const heartbeat = await client.heartbeat();
console.log("서버 응답", heartbeat)

await client.deleteCollection({
    name: "getting-started",
})

const collections = await client.listCollections();
console.log("정리 후 컬렉션 목록: ", collections.map((c) => c.name))

const collection = await client.getOrCreateCollection({
    name: "getting-started",
})

await collection.add({
    ids: ["doc-1"],
    documents: ["커피는 마음의 안식이다."]
})

const count = await collection.count();
console.log("저장된 문서 갯수: ", count)

*/

/*

const collection = await client.createCollection({
    name: "articles"
})

const collection = await client.getCollection({
    name: "articles"
})

console.log("생성된 컬렉션 이름: ", collection.name)

await client.deleteCollection({
    name: "reviews",
})

const collections = await client.listCollections();
console.log("정리 후 컬렉션 목록: ", collections.map((c) => c.name))

*/

/*

const collection = await client.getOrCreateCollection({
    name: "demo",
    embeddingFunction: embedder,
    metadata: {"hnsw:space": "cosine"}
})

console.log("임베딩 함수가 연결된 컬렉션 이름: ", collection.name)

await collection.add({
    ids: ["doc-1"],
    documents: ["커피는 마음의 안식이다"]
})

const result = await collection.get({
    ids: ["doc-1"],
    include: ["documents", "embeddings"] as const,
})

console.log("문서: ", result.documents)
console.log("벡터 길이: ", result.embeddings?.[0].length)

*/

/*

const collection = await client.getOrCreateCollection({
    name: "demo-timing",
    embeddingFunction: embedder,
    metadata: {"hnsw:space": "cosine"}
})

await collection.upsert({
    ids: ["call-1"],
    documents: ["임베딩 함수가 호출되어 벡터가 만들어진다."]
})


const dummy: number[] = Array.from({ length: 1024 }, () => 0)
await collection.upsert({
    ids: ["call-2"],
    documents: ["벡터는 내가 직접 만들었다."],
    embeddings: [dummy]
})

const result = await collection.get({
    ids: ["call-1", "call-2"],
    include: ["embeddings"] as const
})

console.log("1 벡터 길이: ", result.embeddings?.[0]?.slice(0, 5))
console.log("2 벡터 길이: ", result.embeddings?.[1]?.slice(0, 5))

*/