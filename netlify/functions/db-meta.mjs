const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const TOKEN = process.env.GITHUB_TOKEN;
const DB_FILE_PATH = process.env.DB_FILE_PATH || 'data/hextra.sqlite';

export default async () => {
  const ok = Boolean(OWNER && REPO && BRANCH && TOKEN);
  return Response.json({
    ok,
    owner: OWNER || '',
    repo: REPO || '',
    branch: BRANCH || '',
    dbFilePath: DB_FILE_PATH,
    provider: 'github-repo-sqlite',
  });
};
