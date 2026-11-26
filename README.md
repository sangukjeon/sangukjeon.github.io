# 전상욱 포트폴리오 (2026)

하드웨어부터 소프트웨어, 인프라까지 만드는 학생 개발자 전상욱의 포트폴리오 사이트예요.
빌드 없이 HTML·CSS·JS 세 파일과 그림으로 돌아가고, 인터넷 글꼴·스크립트를 불러오지 않아요.

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | 모든 내용 (소개 · 프로젝트 · 이력 · 기술 · GitHub · 연락, 프로젝트 '자세히' 창) |
| `style.css` | 색·글꼴·배치. 색은 `design.md` 표에 있는 것만 써요 |
| `app.js` | 테마 전환, 프로젝트·이력 필터, 기술 칩 숫자, 기여 점 그래프, GitHub 숫자 읽기, 메일 복사 |
| `design.md` | 펠로바 디자인 기준 (미니멀 틀 + 정한 것) |
| `assets/img/*.webp` | 프로젝트 화면 (각 저장소의 README 스크린샷을 웹용으로 줄인 것) |
| `assets/fonts/sanguk-sans.woff2` | Pretendard에서 이 사이트에 쓰인 글자만 남긴 글꼴 (125KB, `OFL.txt` 참고) |
| `assets/og-card.png` | 카카오톡 · 슬랙 등에 링크를 붙일 때 나오는 미리보기 그림 (1200×630) |
| `data/github.json` | GitHub 기여 · 저장소 · 언어 숫자. 매일 GitHub Actions가 고쳐요 |
| `tools/` | 그림 · 글꼴 · 미리보기 그림을 만드는 `make_assets.py`, GitHub 숫자를 받는 `update_github.mjs` |
| `.github/workflows/github-stats.yml` | 매일 한국 시간 06:00에 `update_github.mjs`를 돌리고, 숫자가 바뀌었을 때만 커밋 |

## 내 컴퓨터에서 보기

```powershell
python -m http.server 5179
```

브라우저에서 http://localhost:5179 를 열어요.

## 고칠 때

- **프로젝트 추가**: `index.html`의 `#featured`에 카드 한 칸을 복사해 넣어요. `data-cat`(web · ai · tool)과 `data-tech`(기술 칩의 `data-tech-filter` 값)를 적으면 필터와 기술 숫자가 저절로 맞춰져요. "프로젝트 N개"와 첫 화면 숫자 줄(`.glance`)의 "대표 프로젝트"도 함께 고쳐요. 작은 과제와 예전 작품은 일부러 올리지 않아요.
- **문제 해결 기록**(`#debug`): 저장소 README에 적힌 내용만 옮겨요. 증상 · 원인 · 조치(또는 위험 · 설계) 순서예요.
- **이력 · 수상 추가**: `.year` 안 `.event`를 복사하고 `data-type`(edu · cert · award · contest · act)을 적어요. 상이면 "2026년에 받은 상" 칸(`.award-list`)에도 넣어요.
- **글자를 바꿨다면 글꼴도 다시 만들어요.** 글꼴에는 지금 사이트에 쓰인 글자만 들어 있어서, 새 글자는 맑은 고딕 같은 컴퓨터 글꼴로 보여요.
  `tools/src/fonts/`에 PretendardVariable.woff2 와 LICENSE.txt 를 두고 아래를 실행해요.
  ```powershell
  pip install -r tools/requirements.txt
  python tools/make_assets.py font
  ```
- **그림을 바꿀 때**: 원본(jpg·png)을 `tools/src/img/`에 두고 `python tools/make_assets.py img`. `index.html`에서는 `.webp`로 적어요.
- 바꾼 뒤에는 펠로바 `pelova_design_check` → `pelova_gate`로 점검해요.

## GitHub 숫자

- `app.js`는 `data/github.json`을 읽어 기여 점 그래프 · 숫자 · 언어 비율을 그려요. 파일을 못 읽으면 `app.js` 안의 2026-11-26 값을 써요.
- 손으로 받으려면 (토큰은 파일에 남지 않아요):
  ```powershell
  $env:GH_STATS_TOKEN = gh auth token; node tools/update_github.mjs
  ```
- GitHub Actions의 기본 토큰으로는 비공개 저장소 기여 수가 빠져 숫자가 줄 수 있어요. 그래서 매일 갱신은 저장소 Settings → Secrets and variables → Actions에 `GH_STATS_TOKEN`(읽기 전용 토큰)이 있을 때만 돌아요. 없으면 건너뛰고, 사이트는 `data/github.json`의 마지막 숫자와 그 날짜를 보여 줘요.

## 사이트 주소 · 올리기

- 이 저장소(`sangukjeon.github.io`)의 `main` 브랜치 맨 위가 그대로 https://sangukjeon.github.io/ 가 돼요. 고친 뒤 push하면 1~2분 뒤 바뀌어요.
- `.nojekyll`이 있어서 GitHub Pages가 Jekyll 변환 없이 파일을 그대로 올려요.
- `.gitignore`가 `.pelova/`(체크포인트 사본) · `.claude/` · `tools/src/`(그림 원본 · 글꼴 원본)를 빼 줘요.
- 링크 미리보기(`og:url` · `og:image` · `canonical`)는 https://sangukjeon.github.io/ 기준이에요. 주소가 바뀌면 `index.html` 머리의 이 세 줄도 바꿔요.
- 예전 사이트(2021)는 `PortfolioSite` 저장소에 그대로 있어요 (https://sangukjeon.github.io/PortfolioSite/).
