export const API_URL = (process.env.REACT_APP_API_URL || "http://localhost:5001").replace(/\/$/, "");

async function request(path, options = {}, timeoutMs = 70000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${API_URL}${path}`, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkHealth() {
  try {
    const res = await request("/api/health", {}, 60000);
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data.model_loaded);
  } catch {
    return false;
  }
}

export async function predictRisk(answers) {
  let res;
  try {
    res = await request("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(answers),
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("The server took too long to respond. Wait a moment and try again.");
    }
    throw new Error(
      `Can't reach the prediction server at ${API_URL}. Check that the backend is running.`
    );
  }

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON error body */
  }
  if (!res.ok) {
    throw new Error(body?.error || `The server returned an error (${res.status}). Try again.`);
  }
  return body;
}
