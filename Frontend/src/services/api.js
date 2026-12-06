// src/services/api.js

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const apiBase = configuredApiBase ? configuredApiBase.replace(/\/+$/, "") : "";

function getNetworkErrorMessage() {
  if (apiBase) {
    return `Can’t reach the SolarView backend at ${apiBase}.`;
  }
  if (import.meta.env.DEV) {
    return "Can’t reach the SolarView backend. Make sure it is running at http://127.0.0.1:8000.";
  }
  return "Can’t reach the SolarView API. Please try again in a moment.";
}

const apiFetch = async (endpoint, options = {}) => {
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  let response;
  try {
      response = await fetch(`${apiBase}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      throw new Error(getNetworkErrorMessage(), { cause: error });
    }

    if (!response.ok) {
      let message = `Request failed (${response.status}).`;
      try {
        const body = await response.json();
        const detail = body.detail;
        if (typeof detail === "string") message = detail;
        else if (Array.isArray(detail)) message = detail.map((issue) => issue.msg).filter(Boolean).join(" ") || message;
      } catch {
        // Keep the HTTP status message when the error body is not JSON.
      }
      throw new Error(message);
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("Received an unexpected non-JSON response from the API.");
    }

    return response.json();
  };

  export default apiFetch;
