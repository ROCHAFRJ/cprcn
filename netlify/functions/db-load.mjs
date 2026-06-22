const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const TOKEN = process.env.GITHUB_TOKEN;
const DB_FILE_PATH = process.env.DB_FILE_PATH || 'data/hextra.sqlite';

function ghHeaders(extra = {}){
  return {
    'Authorization': `Bearer ${TOKEN}`,
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'cprcn-netlify-app',
    ...extra,
  };
}

export default async () => {
  if (!OWNER || !REPO || !BRANCH || !TOKEN) {
    return Response.json({ error: 'Variáveis de ambiente do GitHub ausentes.' }, { status: 500 });
  }

  const metaUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(DB_FILE_PATH).replace(/%2F/g,'/')}?ref=${encodeURIComponent(BRANCH)}`;
  const metaRes = await fetch(metaUrl, { headers: ghHeaders() });
  if (!metaRes.ok) {
    const text = await metaRes.text();
    return new Response(text || 'Falha ao localizar banco no GitHub.', { status: metaRes.status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  const meta = await metaRes.json();

  const rawRes = await fetch(metaUrl, { headers: ghHeaders({ 'Accept': 'application/vnd.github.raw' }) });
  if (!rawRes.ok) {
    const text = await rawRes.text();
    return new Response(text || 'Falha ao baixar banco do GitHub.', { status: rawRes.status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }

  return new Response(rawRes.body, {
    status: 200,
    headers: {
      'content-type': 'application/octet-stream',
      'cache-control': 'no-store, max-age=0',
      'x-db-sha': meta.sha || '',
      'x-db-size': String(meta.size || ''),
    },
  });
};
