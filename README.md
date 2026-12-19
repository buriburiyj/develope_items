# develope_items

개발 프로젝트 연습작을 모아 둔 저장소입니다. 폴더마다 독립된 프로젝트입니다.

| 폴더 | 이름 | 내용 |
| --- | --- | --- |
| `developer/` | **koi** | Python 터미널 AI 코딩 에이전트 (`koi` CLI, Gemini 프로바이더, 도구·안전 분류·세션) |
| `developer2/` | **OpenClaw** | TypeScript 멀티 에이전트 AI 코딩 어시스턴트 (npm 패키지) |
| `developer3/` | **autoclaw** | TypeScript 자율 멀티 에이전트 AI 코딩 어시스턴트 (`autoclaw` CLI, Gemini·Groq) |

## 실행

```bash
# koi
cd developer && pip install -e . && koi

# developer2 (OpenClaw)
cd developer2 && npm install && npm run build

# developer3 (autoclaw)
cd developer3 && npm install && npm run build && npm start
```

각 프로젝트의 자세한 내용은 폴더 안 README와 소스를 참고하세요.
