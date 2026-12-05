const BASE = import.meta.env.VITE_API_URL || "/api";

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Is the API running?");
  }

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && auth) onUnauthorized(); // expired or invalid token
  if (!res.ok) throw new Error(data.message || "Request failed.");
  return data;
}
