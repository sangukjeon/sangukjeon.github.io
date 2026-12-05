<div align="center">

<img src="assets/og-card.png" alt="전상욱 포트폴리오 2026 미리보기" width="100%">

# 전상욱 포트폴리오

**하드웨어부터 소프트웨어, 인프라까지.**<br>
직접 만들어 보며 배우는 학생 개발자 전상욱의 2026 포트폴리오 사이트예요.

**[사이트 바로가기 →](https://sangukjeon.github.io/)**

`우송대학교 26학번` · `대전 코디세이 AI 올인원 1기` · `북경이공대학교 여름학기 수료`

<a href="mailto:jeonsanguk1217@gmail.com"><img src="https://img.shields.io/badge/Mail-2563EB?style=for-the-badge&logo=gmail&logoColor=white" alt="Mail"></a>
<a href="https://github.com/sangukjeon"><img src="https://img.shields.io/badge/GitHub-2563EB?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"></a>
<a href="https://www.pelova.kr"><img src="https://img.shields.io/badge/PELOVA-2563EB?style=for-the-badge" alt="PELOVA"></a>

</div>

<br>

## 수상

| 날짜 | 상 | 대회 | 주최 |
| --- | :---: | --- | --- |
| 2026.11.06 | 🏆 **1위** | 2026 비교과 연계 창의융합 협력학습 경진대회 | 우송대학교 |
| 2026.11.12 | **우수상** | 2026 대전 창업 One 클럽 AI 바이브코딩 아이디어 경진대회 | 한남대학교 HUSS 사업단 |
| 2026 상반기 | **단정상(2등)** | SW중심대학 오픈소스 AI·SW활용 경진대회 | 우송대학교 |
| 2026.11.27 | **단정상(2등)** | 2026 제2회 AI·SW창업 아이디어 경진대회 (펠로바 PELOVA) | 우송대학교 |
| 2026.12.04 | **단정상(2등)** | 2026 하반기 SW중심대학 오픈소스 AI·SW활용 경진대회 (DOTCI · 프로토타입 부문) | 우송대학교 |

<br>

## 기술

**Languages**<br>
<img src="https://skillicons.dev/icons?i=js,py,java,ts,html,css,c,cpp,solidity" height="40" alt="JavaScript, Python, Java, TypeScript, HTML, CSS, C, C++, Solidity">

**Web & Data**<br>
<img src="https://skillicons.dev/icons?i=react,fastapi,nodejs,postgres,supabase,mysql,vercel" height="40" alt="React, FastAPI, Node.js, PostgreSQL, Supabase, MySQL, Vercel">
&nbsp;<sub>+ JSP/Servlet</sub>

**Hardware & Infra**<br>
<img src="https://skillicons.dev/icons?i=arduino,raspberrypi,linux,docker,githubactions,git" height="40" alt="Arduino, Raspberry Pi, Linux, Docker, GitHub Actions, Git">
&nbsp;<sub>+ Proxmox</sub>

**AI Tools** · Claude Code · MCP

<br>

## 이 사이트는

빌드 없이 HTML · CSS · JS 세 파일과 그림만으로 돌아가요. 인터넷 글꼴·스크립트는 불러오지 않아요.

| 기능 | 설명 |
| --- | --- |
| **디자인 기준** | 펠로바 디자인 기준(`design.md`)의 색·글꼴만 써요. 밝은 · 어두운 테마를 골라요 |
| **필터** | 이력은 학력·교육 · 수료 · 수상 · 대회·전시 · 활동으로 나눠 봐요 |
| **짧게 보기** | 대표작 넷만 크게 보여 주고, 예전 이력과 디버그 기록 일부는 '더 보기'로 접어 둬요 |
| **GitHub 기여** | 최근 1년 기여를 하루 한 점으로 찍고, 언어 비율을 보여 줘요 |
| **자동 갱신** | 매일 한국 시간 06:00에 GitHub Actions가 숫자를 새로 받아요. 바뀌었을 때만 커밋해요 |
| **가벼운 글꼴** | Pretendard에서 이 사이트에 쓰인 글자만 남겨 130KB로 줄였어요 |

```mermaid
flowchart LR
    A["GitHub API"] -- "매일 06:00" --> B["GitHub Actions<br/>update_github.mjs"]
    B -- "바뀌면 커밋" --> C["data/github.json"]
    C -- "fetch" --> D["app.js"]
    D --> E["sangukjeon.github.io"]
```

<br>

## 구성

```
sangukjeon.github.io/
├─ index.html          사이트의 모든 내용
├─ style.css           색 · 글꼴 · 배치
├─ app.js              테마, 필터, 더 보기, 기여 그래프, GitHub 숫자, 메일 복사
├─ design.md           펠로바 디자인 기준
├─ assets/
│  ├─ img/             화면 그림 (.webp)
│  ├─ fonts/           sanguk-sans.woff2 · OFL.txt
│  ├─ video/           홍보 영상 (DOTCI · 펠로바, 소리 없음) · 첫 화면 그림
│  ├─ favicon.svg      탭 아이콘
│  ├─ og-card.png      링크 미리보기 그림 (1200×630)
│  └─ resume.pdf       이력서 (A4 한 장)
├─ data/github.json    GitHub 기여 · 저장소 · 언어 숫자
├─ tools/              make_assets.py (그림 · 글꼴), update_github.mjs (GitHub 숫자), resume.html (이력서 원본)
└─ .github/workflows/  github-stats.yml (매일 숫자 갱신)
```

<br>

## 로컬에서 보기

```powershell
python -m http.server 5179
```

브라우저에서 `http://localhost:5179`를 열어요.

<details>
<summary><b>고칠 때</b></summary>
<br>

- **글자를 바꿨다면 글꼴도 다시 만들어요.** 글꼴에는 지금 사이트에 쓰인 글자만 들어 있어요.
  `tools/src/fonts/`에 PretendardVariable.woff2와 LICENSE.txt를 두고 실행해요.
  ```powershell
  pip install -r tools/requirements.txt
  python tools/make_assets.py font
  ```
- **그림을 바꿀 때**는 원본(jpg · png)을 `tools/src/img/`에 두고 `python tools/make_assets.py img`를 실행해요. `index.html`에는 `.webp`로 적어요.
- **GitHub 숫자를 손으로 받으려면** (토큰은 파일에 남지 않아요)
  ```powershell
  $env:GH_STATS_TOKEN = gh auth token; node tools/update_github.mjs
  ```
- **이력서를 고칠 때**는 `tools/resume.html`을 고치고 Chrome으로 열어 인쇄 → PDF로 저장(A4, 여백 없음, 배경 그래픽 켜기)해서 `assets/resume.pdf`를 바꿔요. 새 글자를 넣었다면 글꼴부터 다시 만들어요.
- 바꾼 뒤에는 펠로바 `pelova_design_check` → `pelova_gate`로 점검해요.

</details>

<br>

## 배포

- `main`에 push하면 1~2분 뒤 https://sangukjeon.github.io/ 에 반영돼요. `.nojekyll`이 있어 파일을 그대로 올려요.
- 매일 갱신은 **Settings → Secrets and variables → Actions**에 `GH_STATS_TOKEN`(읽기 전용)이 있을 때만 돌아요. 없으면 마지막 숫자와 그 날짜를 보여 줘요.
- 주소가 바뀌면 `index.html` 머리의 `og:url` · `og:image` · `canonical`도 바꿔요.

---

<div align="center">
<sub>
© 2026 전상욱 · 예전 사이트(2021)가 있던 <a href="https://github.com/sangukjeon/PortfolioSite">PortfolioSite</a> 저장소는 보관해 두었어요.
</sub>
</div>
