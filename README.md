# chromadb-example

한국어 문서 3개를 문장 단위로 나누고, Ollama의 `bge-m3`로 임베딩한 뒤 ChromaDB에서 질의와 가까운 청크를 검색하는 TypeScript 예제입니다. RAG의 문서 색인과 검색 단계를 다루며, 검색 결과를 바탕으로 답변을 생성하는 단계는 포함하지 않습니다.

## 들어야 할 강의 위치
- 16. 데모 다듬기와 검색 진단 및 평가를 위한 패턴 (4:20)

## 실습 범위

| 질의 | 확인할 내용 |
| --- | --- |
| 원두 산지가 맛에 미치는 영향 | 커피 문서에서 산지와 풍미를 설명하는 부분이 검색되는지 |
| 겨울에 전기차 충전이 느린 이유 | 질문과 문서의 표현이 달라도 관련 문장을 찾는지 |
| 자전거로 통근할 때 신경 쓸 점 | 한 문서에서 나뉜 두 청크가 각각 어떤 정보를 담는지 |
| 오늘 점심 메뉴 추천 | 문서에 답이 없는 질문에도 결과가 반환되는지 |

## 설치

Node.js 22와 npm, Chroma CLI(`chroma`), Ollama가 설치된 환경을 기준으로 합니다. Ollama 앱을 실행한 뒤 저장소 루트에서 다음 명령을 실행합니다.

```powershell
cd .\chromadb-example
npm ci
ollama pull bge-m3
```

## 사용법

두 터미널 모두 **저장소 루트**에서 시작합니다. 이미 `chromadb-example` 폴더에 있다면 각 명령의 첫 줄을 생략합니다.

### 터미널 1 — ChromaDB 서버

```powershell
cd .\chromadb-example
chroma run --path ./chroma-data
```

서버가 시작되면 이 터미널을 열어 둡니다. `./chroma-data`는 명령을 실행한 폴더를 기준으로 정해지므로, 기존 데이터를 사용하려면 항상 같은 위치에서 실행합니다.

### 터미널 2 — 색인 및 검색

```powershell
cd .\chromadb-example
npm start
```

`npm start`는 문서 색인부터 네 가지 질의까지 순서대로 실행한 뒤 종료합니다. 질의를 바꾸려면 [src/index.ts](src/index.ts)의 `queries` 배열을 수정하고 터미널 2에서 `npm start`를 다시 실행합니다.

## 검색 결과

빈 컬렉션에서 시작하면 콘솔에 `저장된 청크 개수: 6`이 출력됩니다. 각 질의 아래에는 가까운 청크 2개의 순위, 문서 제목, 거리(`distance`), 청크 본문이 표시됩니다.

- **거리**는 코사인 거리입니다. 값이 작을수록 질의와 청크의 임베딩 방향이 가깝습니다.
- **순위**는 청크 기준입니다. 같은 제목이 두 번 나오면 두 결과의 본문을 비교합니다.
- **관련성**을 확인하려면 마지막 점심 메뉴 질의와 앞선 세 질의의 결과를 비교합니다. 현재는 거리 상한이 없어 문서에 답이 없어도 가장 가까운 청크 두 개를 반환합니다.

## 색인 방식

| 항목 | 설정 |
| --- | --- |
| 컬렉션 | `demo-chunks` |
| 문서 및 질의 임베딩 | Ollama `bge-m3` · `POST http://localhost:11434/api/embed` |
| ChromaDB | `http://localhost:8000` |
| 청크 ID | `doc-{docIdx}-chunk-{chunkIdx}` |
| 메타데이터 | `title`(원문 제목), `docIdx`(문서 순번), `chunkIdx`(문서 내 청크 순번) |

### 청크 구성 규칙

마침표, 느낌표, 물음표 뒤에 공백이 있으면 문장을 나눕니다. 원문 순서대로 문장을 묶되, 다음 문장을 더했을 때 120자를 넘으면 새 청크를 시작합니다. 문장 자체를 자르지 않으므로 120자는 목표 길이입니다.

### 재실행 시 데이터 처리

매 실행마다 `upsert`로 같은 ID의 청크를 갱신하고 새 ID를 추가합니다. 원문을 삭제하거나 청크 수가 줄어도 이전 ID는 자동으로 삭제되지 않습니다. 출력되는 개수는 컬렉션 전체 건수이므로 기존 데이터가 있으면 6보다 클 수 있습니다.

## 실행 오류 확인

| 증상 | 확인 방법 |
| --- | --- |
| `ChromaConnectionError` | 터미널 1에서 서버가 실행 중인지 확인하고 `Test-NetConnection localhost -Port 8000`으로 연결을 점검합니다. |
| Ollama 연결 실패 | Ollama 앱을 실행하고 `ollama list`로 서버 응답과 모델 목록을 확인합니다. |
| 모델 목록에 `bge-m3`가 없음 | `ollama pull bge-m3`로 모델을 받은 뒤 다시 실행합니다. |

## 코드 구조

| 파일 | 역할 |
| --- | --- |
| [src/index.ts](src/index.ts) | 컬렉션 준비, 청크 저장, 질의 실행 및 결과 출력 |
| [src/sample-data.ts](src/sample-data.ts) | 커피, 전기차, 자전거 관련 샘플 문서 |
| [src/chunker.ts](src/chunker.ts) | 문장 경계와 길이를 기준으로 본문 분할 |
| [src/ollama.embedding.ts](src/ollama.embedding.ts) | Ollama 임베딩 API 호출 |
| [src/utils.ts](src/utils.ts) | 검색 결과 출력용 보조 함수 |

[이전 실습 코드 모음](https://github.com/inhyuk2000/inflearn-rag-learning-study/blob/1492eda0d47f9ffb3c372803a39b83881067d1ba/chromadb-example/README.md)
