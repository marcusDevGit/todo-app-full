const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5001/api";

const buildUrl = (path, params) => {
  const normalizedBase = BASE_URL.endsWith("/") ? BASE_URL.slice(0, -1) : BASE_URL;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
};

const request = async (method, path, { data, params, headers = {} } = {}) => {
  const requestHeaders = { ...api.defaults.headers.common, ...headers };

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token && !requestHeaders.Authorization) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  if (isFormData) {
    // O navegador define automaticamente Content-Type com o boundary do multipart
    delete requestHeaders["Content-Type"];
  } else if (data !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  const response = await fetch(buildUrl(path, params), {
    method,
    headers: requestHeaders,
    body:
      data === undefined
        ? undefined
        : isFormData
          ? data
          : JSON.stringify(data),
  });

  const contentType = response.headers.get("content-type") || "";
  const responseData = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !path.startsWith("/auth/")
    ) {
      localStorage.removeItem("token");
      delete api.defaults.headers.common.Authorization;
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    const error = new Error(
      responseData?.message || `HTTP Error ${response.status}`,
    );
    error.response = { status: response.status, data: responseData };
    throw error;
  }

  return { data: responseData, status: response.status };
};

const api = {
  defaults: {
    headers: {
      common: {},
    },
  },
  get: (path, config = {}) => request("GET", path, config),
  post: (path, data, config = {}) => request("POST", path, { ...config, data }),
  put: (path, data, config = {}) => request("PUT", path, { ...config, data }),
  delete: (path, config = {}) => request("DELETE", path, config),
};

export default api;
