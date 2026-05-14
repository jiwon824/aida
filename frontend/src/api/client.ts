type ApiResponse<T> = {
  status: number;
  message: string;
  data: T | null;
};

type CsrfResponse = {
  headerName: string;
  token: string;
};

const MUTATION_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

let csrfHeaderName = "X-CSRF-TOKEN";
let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function isMutationMethod(method?: string) {
  return method !== undefined && MUTATION_METHODS.has(method.toUpperCase());
}

async function parseJson<T>(res: Response): Promise<ApiResponse<T>> {
  const raw = await res.text();

  if (!raw.trim()) {
    return {
      status: res.status,
      message: res.statusText || "응답 본문이 비어 있습니다.",
      data: null,
    };
  }

  try {
    return JSON.parse(raw) as ApiResponse<T>;
  } catch (error) {
    if (!res.ok) {
      return {
        status: res.status,
        message: res.statusText || "응답 본문을 해석하지 못했습니다.",
        data: null,
      };
    }

    throw error;
  }
}

async function fetchCsrfToken() {
  const res = await fetch(`${API_BASE_URL}/auth/csrf`, {
    method: "GET",
    credentials: "include",
  });

  const body = await parseJson<CsrfResponse>(res);
  if (!res.ok || !body.data) {
    throw new ApiError(
      res.status,
      body.message ?? "CSRF 토큰을 불러오지 못했습니다.",
    );
  }

  csrfHeaderName = body.data.headerName || "X-CSRF-TOKEN";
  csrfToken = body.data.token;

  return csrfToken;
}

export async function ensureCsrfToken() {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfRequest) {
    csrfRequest = fetchCsrfToken().finally(() => {
      csrfRequest = null;
    });
  }

  return csrfRequest;
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = init.method?.toUpperCase() ?? "GET";
  const headers = new Headers(init.headers);

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (isMutationMethod(method)) {
    const token = await ensureCsrfToken();
    headers.set(csrfHeaderName, token);
  }

  const normalizedPath = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const res = await fetch(normalizedPath, {
    ...init,
    method,
    credentials: "include",
    headers,
  });

  const body = await parseJson<T>(res);
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    throw new ApiError(res.status, body.message ?? "요청에 실패했습니다.");
  }

  return body.data as T;
}
