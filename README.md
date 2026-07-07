# 말씀 상담소

고민을 나누면 개역한글 성경 말씀으로 답해주는 웹앱입니다.

---

## 배포 방법 (Vercel — 무료)

### 1단계: GitHub에 올리기

```bash
# 이 폴더에서 실행
git init
git add .
git commit -m "첫 배포"
```

GitHub에서 새 저장소를 만들고 연결:

```bash
git remote add origin https://github.com/내아이디/bible-counsel.git
git push -u origin main
```

---

### 2단계: Vercel 배포

1. [vercel.com](https://vercel.com) 접속 → GitHub으로 로그인
2. **"Add New Project"** 클릭
3. 방금 만든 GitHub 저장소 선택 → **"Import"**
4. 그대로 **"Deploy"** 클릭

---

### 3단계: API 키 등록 (중요!)

배포 후 Vercel 대시보드에서:

1. 프로젝트 선택 → **Settings** → **Environment Variables**
2. 아래 값 추가:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` |

3. **Save** → **Redeploy** (Deployments 탭에서 최신 배포 우클릭 → Redeploy)

---

### 로컬에서 테스트하려면

```bash
# 패키지 설치
npm install

# .env.local 파일 만들기
cp .env.local.example .env.local
# .env.local 열어서 API 키 입력

# 실행
npm run dev
```

브라우저에서 http://localhost:3000 접속

---

## 파일 구조

```
bible-counsel/
├── pages/
│   ├── index.js        # 프론트엔드 화면
│   ├── _app.js         # 앱 설정
│   └── api/
│       └── chat.js     # 백엔드 API (API 키 여기서 사용)
├── styles/
│   └── globals.css
├── .env.local.example  # API 키 형식 예시
├── package.json
└── README.md
```

## API 키 발급

[https://console.anthropic.com](https://console.anthropic.com) 에서 가입 후 발급
