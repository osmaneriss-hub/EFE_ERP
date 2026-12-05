import { getRequest, setResponseStatus } from "@tanstack/react-start/server";

export function requireSameOrigin(request = getRequest()) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  const expected = process.env.EFE_ORIGIN ?? new URL(request.url).origin;
  if ((origin && origin !== expected) || (site && !["same-origin", "none"].includes(site))) {
    setResponseStatus(403);
    throw new Error("İstek kaynağı geçersiz.");
  }
}

export function enforceRole(user, admin) {
  if (!user) {
    setResponseStatus(401);
    throw new Error("Oturum açmalısınız.");
  }
  if (admin && user.role !== "admin") {
    setResponseStatus(403);
    throw new Error("Bu işlem için yönetici yetkisi gerekir.");
  }
}

