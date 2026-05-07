// Use VITE_ prefix for Vite environment variables
// Falls back to /api for seamless Vercel integration
const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const method = options.method || "GET";
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    console.error(`[API Error] Network failure on ${method} ${url}:`, error);
    throw new Error("API not reachable. Ensure the backend is running and the API URL is correct.");
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    console.error(`[API Error] ${method} ${url} failed (${response.status}):`, payload);
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return response.json();
}

export function fetchSummary() {
  return request("/summary");
}

export function fetchDashboard() {
  return request("/dashboard");
}

export function fetchSystem() {
  return request("/system");
}

export function fetchCases({ query = "", status = "all", department = "all", risk = "all" } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  params.set("status", status);
  params.set("department", department);
  params.set("risk", risk);
  return request(`/cases?${params.toString()}`);
}

export function fetchCase(id) {
  return request(`/cases/${id}`);
}

export function fetchActivity() {
  return request("/activity");
}

export function uploadDocument(file, mode = "auto") {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("mode", mode);
  return request("/uploads", {
    method: "POST",
    body: formData,
  });
}

export function updateCase(id, payload) {
  return request(`/cases/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function reextractCase(id, mode = "auto") {
  return request(`/cases/${id}/reextract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode }),
  });
}

export function fetchAnalytics() {
  return request("/analytics");
}

export function askRagQuestion(question, caseId = null) {
  return request("/rag/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, caseId }),
  });
}

export function fetchRagStatus() {
  return request("/rag/status");
}

