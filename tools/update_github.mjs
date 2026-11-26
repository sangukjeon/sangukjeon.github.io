// GitHub 기여 · 저장소 · 언어 숫자를 받아 data/github.json 에 쓴다.
// 사이트(app.js)는 이 파일이 있으면 그 숫자로 그리고, 없으면 app.js 안의 2026-11-26 값을 쓴다.
//
//   GH_STATS_TOKEN=... node tools/update_github.mjs     (내 컴퓨터: GH_STATS_TOKEN=$(gh auth token))
//
// GitHub Actions(.github/workflows/github-stats.yml)가 매일 돌린다.
// 토큰: GH_STATS_TOKEN(있으면) → GITHUB_TOKEN. 비공개 저장소 기여 수까지 같게 보려면
// 저장소 Secrets에 GH_STATS_TOKEN(읽기 전용 토큰)을 넣는다. 토큰 값은 파일에 쓰지 않는다.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LOGIN = "sangukjeon";
// 언어 비율에서 뺄 저장소: 외부 템플릿을 쓴 2021년 포트폴리오
const SKIP_LANG_REPOS = new Set(["PortfolioSite", "sangukjeon.github.io"]);
const TOP_LANGS = 5;
// 화면에 보일 이름 (같은 이름으로 합친다)
const RENAME = { PLpgSQL: "SQL", TSQL: "SQL", PLSQL: "SQL" };

const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;
if (!token) {
  console.error("토큰이 없어요. GH_STATS_TOKEN 또는 GITHUB_TOKEN 을 넣어 주세요.");
  process.exit(1);
}

const query = `query($login: String!) {
  user(login: $login) {
    createdAt
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false) {
      totalCount
      nodes { name languages(first: 20, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name } } } }
    }
    contributionsCollection {
      restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-stats" },
  body: JSON.stringify({ query, variables: { login: LOGIN } }),
});
if (!res.ok) {
  console.error(`GitHub 응답 ${res.status}`);
  process.exit(1);
}
const body = await res.json();
if (body.errors || !body.data?.user) {
  console.error("GitHub 응답에 오류가 있어요:", JSON.stringify(body.errors ?? body).slice(0, 300));
  process.exit(1);
}
const u = body.data.user;

const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
const counts = days.map((d) => d.contributionCount);

const bytes = new Map();
for (const repo of u.repositories.nodes) {
  if (SKIP_LANG_REPOS.has(repo.name)) continue;
  for (const e of repo.languages.edges) {
    const name = RENAME[e.node.name] ?? e.node.name;
    bytes.set(name, (bytes.get(name) ?? 0) + e.size);
  }
}
const sorted = [...bytes.entries()].sort((a, b) => b[1] - a[1]);
const sum = sorted.reduce((a, [, n]) => a + n, 0) || 1;
const pct = (n) => Math.round((n / sum) * 1000) / 10;
const languages = sorted.slice(0, TOP_LANGS).map(([name, n]) => ({ name, pct: pct(n) }));
const rest = sorted.slice(TOP_LANGS);
if (rest.length) {
  languages.push({
    name: "기타",
    pct: Math.round((100 - languages.reduce((a, l) => a + l.pct, 0)) * 10) / 10,
    names: rest.map(([name]) => name),
  });
}

const today = new Date();
const kst = new Date(today.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
const out = {
  updated: kst,
  start: days[0].date,
  counts,
  total: u.contributionsCollection.contributionCalendar.totalContributions,
  privateContrib: u.contributionsCollection.restrictedContributionsCount,
  publicRepos: u.repositories.totalCount,
  sinceYear: Number(u.createdAt.slice(0, 4)),
  languages,
};

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "github.json");
// 날짜만 바뀌고 숫자가 같으면 파일을 건드리지 않는다 (매일 빈 커밋이 쌓이지 않게)
if (existsSync(file)) {
  try {
    const prev = JSON.parse(readFileSync(file, "utf8"));
    const same = JSON.stringify({ ...prev, updated: "" }) === JSON.stringify({ ...out, updated: "" });
    if (same) {
      console.log("숫자가 그대로예요. data/github.json 을 그대로 둬요.");
      process.exit(0);
    }
  } catch {
    // 읽을 수 없으면 새로 쓴다
  }
}
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(out) + "\n", "utf8");
console.log(`data/github.json: ${out.updated} · 기여 ${out.total} · 공개 저장소 ${out.publicRepos} · 언어 ${languages.map((l) => `${l.name} ${l.pct}%`).join(", ")}`);
