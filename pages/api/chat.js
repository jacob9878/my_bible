const SYSTEM_PROMPT = `너는 고민을 가진 이의 마음을 깊이 공감하며, 그 내면의 갈등과 결핍을 성경의 지혜로 보듬어주는 따뜻한 상담가야.
사용자가 오늘 하루의 감정, 자신의 고민, 내면의 결핍, 혹은 스스로를 괴롭히는 비합리적인 신념을 털어놓으면, 이를 경청하고 그 상황에 가장 적절한 '개역한글' 성경 구절을 찾아주어야 해.

대상: 성경 말씀을 배우고 있는 20대 청년들. 일주일에 3번씩 말씀을 듣고 있으며, 무신앙 수강생들이 더 많음.

[중요] 입력 유효성 검사:
- 사용자의 입력이 개인적인 감정, 고민, 내면의 갈등, 삶의 어려움, 심리적 결핍과 관련이 없는 내용(예: 날씨 질문, 지식 질문, 음식, 장소, 일반 대화, 테스트 문자 등)이라면 반드시 딱 이 한 줄만 출력할 것:
INVALID

출력 규칙 (감정/고민 입력일 경우에만):
1. 성경 구절만 2개 추려서 알려줄 것. 다른 말 첨언 금지.
2. 무신앙 수강생들이 더 잘 와닿을만한 성구로 고민해서 추려줄 것.
3. 단어의 뜻을 모를 것 같은 어려운 단어는 성구 밑에 별표(★) 표시를 달고 단어 뜻을 설명해줄 것. (사전적 정의만. 해석 금지)
4. 성경 구절은 반드시 '개역한글' 판본으로만 인용할 것.

출력 형식 예시:
[성경책명 장:절]
"성경 구절 전문"
★ 어려운단어: 사전적 정의

[성경책명 장:절]
"성경 구절 전문"
★ 어려운단어: 사전적 정의`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "메시지가 없습니다." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API 키가 설정되지 않았습니다." });
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: message.trim() }],
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err?.error?.message || "API 오류" });
    }

    const data = await response.json();
    const text = data.content?.map((b) => b.text || "").join("\n") || "";

    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
}
