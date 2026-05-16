export const ko = {
    approval: {
        fileCreate: "파일 생성",
        fileModify: "파일 수정",
        fileDelete: "파일 삭제",
        runCommand: "명령어 실행",
        confirm: "[Y]승인 [N]거부 [A]항상승인 [V]미리보기",
        approved: "승인됨",
        denied: "거부됨",
        alwaysApproved: "항상 승인 모드 활성화",
    },
    danger: {
        warning: "⚠ 위험한 작업입니다!",
        confirmMsg: "계속하려면 'CONFIRM'을 입력하세요:",
        blocked: "차단된 명령어입니다.",
    },
    status: {
        scanning: "프로젝트 스캔 중...",
        planning: "작업 계획 수립 중...",
        coding: "코드 생성 중...",
        reviewing: "코드 검증 중...",
        testing: "테스트 실행 중...",
        saving: "파일 저장 중...",
        done: "완료!",
        thinking: "생각 중...",
    },
    result: {
        created: "생성됨",
        modified: "수정됨",
        deleted: "삭제됨",
        buildOk: "빌드 성공",
        buildFail: "빌드 실패",
        reviewOk: "검증 통과",
        reviewFail: "검증 실패",
        tokenUsed: "토큰 사용",
        apiCalls: "API 호출",
    },
    help: {
        title: "AutoClaw 도움말",
        commands: `
  /help     도움말
  /quit     종료
  /clear    대화 초기화
  /model    모델 정보
  /approve  자동승인 토글
  /cost     토큰 사용량
  /cd       작업 디렉토리 변경`,
    },
    error: {
        noApiKey: "API 키가 설정되지 않았습니다.",
        rateLimited: "API 한도 초과. 잠시 후 다시 시도합니다.",
        networkError: "네트워크 오류가 발생했습니다.",
        parseError: "AI 응답 파싱 실패.",
        providerSwitch: "프로바이더 전환 중...",
    },
    provider: {
        gemini: "Gemini (메인)",
        groq: "Groq (보조)",
        ollama: "Ollama (로컬)",
        switchedTo: "로 전환됨",
    },
};
//# sourceMappingURL=ko.js.map