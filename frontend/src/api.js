export class ApiError extends Error {
  constructor(status, message, fieldErrors = []) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function csrfToken() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : "";
}

/** Single place where every HTTP call goes through. Always throws ApiError with a user-readable message. */
export async function api(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers["X-XSRF-TOKEN"] = csrfToken();

  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      headers,
      credentials: "same-origin",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      "Cannot reach the server. Check your connection and try again.",
    );
  }
  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.message || "Request failed (" + res.status + ")",
      data?.fieldErrors || [],
    );
  }
  return data;
}

/** Turn server field errors into { 'name': 'msg', 'hr.0.email': 'msg' } so forms can show them inline. */
export function fieldErrorMap(err) {
  const map = {};
  (err.fieldErrors || []).forEach((f) => {
    map[f.field.replace(/hrContacts\[(\d+)\]\./, "hr.$1.")] = f.message;
  });
  return map;
}
