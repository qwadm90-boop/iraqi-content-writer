// مخزن بيانات عبر GitHub API — مجاني، بدون قاعدة بيانات
const REPO = process.env.GITHUB_REPO; // e.g. "user/repo"
const TOKEN = process.env.GITHUB_TOKEN;
const BRANCH = process.env.GITHUB_BRANCH || 'main';

async function gh(path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}?ref=${BRANCH}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  return res;
}

async function readJson(path, fallback) {
  const res = await gh(path);
  if (res.status === 404) return { data: fallback, sha: null };
  const json = await res.json();
  if (!res.ok) throw new Error('GitHub read failed: ' + res.status);
  const content = Buffer.from(json.content, 'base64').toString('utf-8');
  return { data: JSON.parse(content), sha: json.sha };
}

async function writeJson(path, data, sha) {
  const content = Buffer.from(JSON.stringify(data, null, 1), 'utf-8').toString('base64');
  const body = { message: `data: ${path} ${new Date().toISOString()}`, content, branch: BRANCH };
  if (sha) body.sha = sha;
  const res = await gh(path, { method: 'PUT', body: JSON.stringify(body) });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error('GitHub write failed: ' + (err.message || res.status));
  }
}

export async function getRestaurants() {
  const { data } = await readJson('data/restaurants.json', {});
  return data;
}

export async function saveRestaurants(map) {
  const { sha } = await readJson('data/restaurants.json', {});
  await writeJson('data/restaurants.json', map, sha);
}

export async function getOrders() {
  const { data } = await readJson('data/orders.json', {});
  return data;
}

export async function saveOrders(map) {
  const { sha } = await readJson('data/orders.json', {});
  await writeJson('data/orders.json', map, sha);
}

export function genSlug() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return 'r-' + s;
}

export function genKey() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
