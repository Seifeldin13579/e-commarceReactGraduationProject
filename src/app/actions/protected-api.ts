"use server";

import { redirect } from "next/navigation";
import { clearSessionToken, readSessionToken } from "@/lib/auth/session";

const BACKEND_ORIGIN = "https://ecommerce.routemisr.com";

interface ProtectedApiRequest {
  method: "GET" | "POST" | "PUT" | "DELETE";
  body?: string;
  contentType?: string;
}

interface ProtectedApiResult {
  status: number;
  statusText: string;
  body: string;
}

export async function protectedApiRequest(
  path: string,
  request: ProtectedApiRequest,
): Promise<ProtectedApiResult> {
  const url = new URL(path, BACKEND_ORIGIN);
  if (
    url.origin !== BACKEND_ORIGIN ||
    !url.pathname.startsWith("/api/v1/") &&
      !url.pathname.startsWith("/api/v2/") ||
    !isAllowedProtectedPath(url.pathname)
  ) {
    throw new Error("Protected API path is not allowed.");
  }

  const token = await readSessionToken();
  if (!token) {
    await clearSessionToken();
    redirect("/login");
  }

  const response = await fetch(url, {
    method: request.method,
    headers: {
      ...(request.contentType ? { "Content-Type": request.contentType } : {}),
      token,
    },
    ...(request.body !== undefined ? { body: request.body } : {}),
    cache: "no-store",
  });
  const body = await response.text();

  if (isInvalidSessionResponse(response.status, body)) {
    await clearSessionToken();
    redirect("/login");
  }

  return {
    status: response.status,
    statusText: response.statusText,
    body,
  };
}

function isAllowedProtectedPath(pathname: string): boolean {
  return (
    /^\/api\/v1\/users\/(?:changeMyPassword|updateMe)$/.test(pathname) ||
    /^\/api\/v1\/wishlist(?:\/[^/]+)?$/.test(pathname) ||
    /^\/api\/v1\/addresses(?:\/[^/]+)?$/.test(pathname) ||
    /^\/api\/v[12]\/cart(?:\/[^/]+)?$/.test(pathname) ||
    /^\/api\/v[12]\/orders(?:\/[^/]+){0,2}$/.test(pathname) ||
    /^\/api\/v1\/reviews\/[^/]+$/.test(pathname)
  );
}

function isInvalidSessionResponse(status: number, body: string): boolean {
  if (status === 401) return true;

  try {
    const payload: unknown = JSON.parse(body);
    if (typeof payload !== "object" || payload === null) return false;

    const error = payload as Record<string, unknown>;
    return (
      (error.statusMsg === "fail" || error.statusMsg === "error") &&
      typeof error.message === "string" &&
      /expired token|invalid token/i.test(error.message)
    );
  } catch {
    return false;
  }
}
