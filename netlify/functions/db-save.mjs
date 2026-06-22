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
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function getCurrentSha(url){
  const res = await fetch(url, { headers: ghHeaders() });
  if (res.status === 404) return '';
  if (!res.ok) throw new Error(`GitHub metadata ${res.status}`);
  const meta = await res.json();
  return meta.sha || '';
}

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Método não permitido.' }, { status: 405 });
  }
  if (!OWNER || !REPO || !BRANCH || !TOKEN) {
    return Response.json({ error: 'Variáveis de ambiente do GitHub ausentes.' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const dbBase64 = body?.db_base64;
    const reason = String(body?.reason || 'sync').slice(0, 120);
    if (!dbBase64 || typeof dbBase64 !== 'string') {
      return Response.json({ error: 'db_base64 ausente.' }, { status: 400 });
    }

    const apiUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(DB_FILE_PATH).replace(/%2F/g,'/')}?ref=${encodeURIComponent(BRANCH)}`;
    const currentSha = await getCurrentSha(apiUrl);

    const putRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(DB_FILE_PATH).replace(/%2F/g,'/')}` , {
      method: 'PUT',
      headers: ghHeaders(),
      body: JSON.stringify({
        message: `db sync: ${reason}`,
        content: dbBase64,
        branch: BRANCH,
        sha: currentSha || undefined,
      }),
    });

    const data = await putRes.json().catch(() => ({}));
    if (!putRes.ok) {
      return Response.json({ error: data?.message || `GitHub PUT ${putRes.status}` }, { status: putRes.status });
    }

    return Response.json({
      ok: true,
      sha: data?.content?.sha || '',
      commit: data?.commit?.sha || '',
      path: data?.content?.path || DB_FILE_PATH,
    });
  } catch (e) {
    return Response.json({ error: e.message || 'Erro inesperado.' }, { status: 500 });
  }
};
