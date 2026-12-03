const BASE = 'http://127.0.0.1:9099/emulator/v1/projects/demo-crumbs';
export const clearUsers = () => fetch(`${BASE}/accounts`, { method: 'DELETE' });

export async function getOobCodes() {
  const res = await fetch(`${BASE}/oobCodes`);
  return (await res.json()).oobCodes; // [{ email, oobCode, requestType }]
}