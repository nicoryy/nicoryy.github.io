// Os projetos vêm de /projects.json, gerado no build por scripts/fetch-projects.mjs.
// O navegador não fala com a API do GitHub e nenhum token chega ao bundle público.
const fetchGitHubData = async () => {
  const res = await fetch(`${import.meta.env.BASE_URL}projects.json`);
  if (!res.ok) throw new Error(`Failed to load projects: ${res.status}`);
  const data = await res.json();
  return {
    web: data.web ?? [],
    mobile: data.mobile ?? [],
    desktop: data.desktop ?? [],
  };
};

export default fetchGitHubData;
