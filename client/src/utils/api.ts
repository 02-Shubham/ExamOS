import { auth } from "../config/firebase";

const API_BASE = "http://localhost:5000/api";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {});
  
  // Try to get token from current authenticated user
  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      // Support both real Firebase and mock getIdToken
      const token = typeof currentUser.getIdToken === "function" 
        ? await currentUser.getIdToken(true) 
        : (currentUser.getIdToken || "");
        
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    } catch (e) {
      console.warn("Could not retrieve ID token:", e);
    }
  }

  // Set default content type if not set and body is present
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// REST wrapper helpers
export const api = {
  get: (endpoint: string) => apiFetch(endpoint, { method: "GET" }),
  post: (endpoint: string, body: any) => apiFetch(endpoint, {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body)
  }),
  put: (endpoint: string, body: any) => apiFetch(endpoint, {
    method: "PUT",
    body: typeof body === "string" ? body : JSON.stringify(body)
  }),
  patch: (endpoint: string, body: any) => apiFetch(endpoint, {
    method: "PATCH",
    body: typeof body === "string" ? body : JSON.stringify(body)
  }),
  delete: (endpoint: string) => apiFetch(endpoint, { method: "DELETE" })
};
