// Gera public/projects.json em tempo de build (Node), nunca no navegador.
//
// Por que: qualquer variável VITE_* é embutida no JS público. Um token ali fica
// legível por qualquer visitante — foi assim que o token antigo vazou.
//
// Aqui o token é opcional e só existe no ambiente do build:
//   - No GitHub Actions, o workflow passa o GITHUB_TOKEN automático do job
//     (somente leitura, expira quando o job termina).
//   - Localmente roda sem token (limite de 60 req/h, sobra: são ~1-2 requisições).
// O arquivo gerado contém apenas dados públicos dos repositórios.

import { writeFile, readFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USERNAME = "nicoryy";
const CATEGORIES = ["web", "mobile", "desktop"];
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = resolve(root, "public", "projects.json");

const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "nicoryy-portfolio-build",
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function fetchAllRepos() {
  const repos = [];
  for (let page = 1; ; page++) {
    const res = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?type=owner&per_page=100&page=${page}`,
      { headers }
    );
    if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
    const batch = await res.json();
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

function toProject(repo) {
  const branch = repo.default_branch || "main";
  return {
    name: repo.name,
    description: repo.description || "",
    url: repo.html_url,
    topics: repo.topics || [],
    profileImage: `https://raw.githubusercontent.com/${USERNAME}/${repo.name}/refs/heads/${branch}/public/profile.png`,
  };
}

try {
  const repos = (await fetchAllRepos()).filter((r) => !r.private && !r.archived);
  const projects = repos.map(toProject);
  const data = Object.fromEntries(
    CATEGORIES.map((c) => [c, projects.filter((p) => p.topics.includes(c))])
  );
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, JSON.stringify(data, null, 2) + "\n");
  const total = CATEGORIES.map((c) => `${c}=${data[c].length}`).join(" ");
  console.log(`[fetch-projects] ${outFile} atualizado (${total})`);
} catch (err) {
  // Sem rede ou limite estourado: mantém o arquivo existente para não quebrar o build.
  try {
    await readFile(outFile);
    console.warn(`[fetch-projects] ${err.message} — mantendo projects.json existente.`);
  } catch {
    console.error(`[fetch-projects] ${err.message} e não existe projects.json para reaproveitar.`);
    process.exit(1);
  }
}
