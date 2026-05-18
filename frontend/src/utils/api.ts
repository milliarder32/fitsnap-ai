export async function apiGet(path: string, token?: string) {
  const res = await fetch(`/api${path}`, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : undefined
  });
  return res.json();
}
