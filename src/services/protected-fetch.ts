import { protectedApiRequest } from "@/app/actions/protected-api";

const BACKEND_ORIGIN = "https://ecommerce.routemisr.com";

export async function protectedFetch(
  input: string | URL,
  init: RequestInit = {},
): Promise<Response> {
  const url = new URL(input.toString());
  if (url.origin !== BACKEND_ORIGIN) {
    throw new Error("Protected requests must target the configured API host.");
  }

  const headers = new Headers(init.headers);
  const methodValue = (init.method ?? "GET").toUpperCase();
  if (
    methodValue !== "GET" &&
    methodValue !== "POST" &&
    methodValue !== "PUT" &&
    methodValue !== "DELETE"
  ) {
    throw new Error("Unsupported protected API method.");
  }
  const method = methodValue as "GET" | "POST" | "PUT" | "DELETE";

  const result = await protectedApiRequest(`${url.pathname}${url.search}`, {
    method,
    ...(typeof init.body === "string" ? { body: init.body } : {}),
    ...(headers.get("Content-Type")
      ? { contentType: headers.get("Content-Type")! }
      : {}),
  });

  const emptyBody = result.body.length === 0;
  return new Response(emptyBody ? null : result.body, {
    status: result.status,
    statusText: result.statusText,
  });
}
