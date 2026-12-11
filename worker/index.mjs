const payloadLimit = 1024 * 1024;
const photoLimit = 5 * 1024 * 1024;
const memberLimit = 8000;
const memberId = /^[a-zA-Z0-9_-]{1,100}$/;
const photoId = /^[a-f0-9-]{36}$/;
const photoKeyPattern = /^photos\/[a-zA-Z0-9_-]{1,100}\/[a-f0-9-]{36}$/;
const adminCookie = "__Host-nep-nha-admin";
const sessionSeconds = 8 * 60 * 60;
const attemptWindowSeconds = 10 * 60;
const attemptLimit = 6;
const encoder = new TextEncoder();

function json(body, status = 200, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extraHeaders }
  });
}

function sameOrigin(request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}

async function readJson(request, limit) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return { status: 415 };
  }
  if (Number(request.headers.get("content-length")) > limit) return { status: 413 };
  if (!request.body) return { status: 400 };

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel().catch(() => {});
        return { status: 413 };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { data: JSON.parse(text + decoder.decode()) };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
}

async function readImage(request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (!["image/jpeg", "image/png", "image/webp"].includes(type)) return { status: 415 };
  if (Number(request.headers.get("content-length")) > photoLimit) return { status: 413 };
  if (!request.body) return { status: 400 };
  const reader = request.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > photoLimit) {
        await reader.cancel().catch(() => {});
        return { status: 413 };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const data = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const valid = type === "image/jpeg"
    ? data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff
    : type === "image/png"
      ? data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47
      : data[0] === 0x52 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x46 &&
        data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50;
  return valid && bytes ? { data, type } : { status: 400 };
}

async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

function hex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function matchingPassword(input, expected) {
  const [left, right] = await Promise.all([digest(input), digest(expected)]);
  let difference = 0;
  for (let index = 0; index < left.length; index++) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

function cookieToken(request) {
  const prefix = adminCookie + "=";
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const cookie = part.trim();
    if (cookie.startsWith(prefix)) {
      const token = cookie.slice(prefix.length);
      return /^[a-f0-9]{64}$/.test(token) ? token : null;
    }
  }
  return null;
}

function sessionCookie(token, seconds) {
  return adminCookie + "=" + token + "; Path=/; Max-Age=" + seconds + "; Secure; HttpOnly; SameSite=Strict";
}

async function sessionHash(token, password) {
  return hex(await digest("nep-nha-admin:" + password + ":" + token));
}

async function canEditTree(request, env) {
  const token = cookieToken(request);
  if (!token || !env.TREE_ADMIN_PASSWORD) return false;
  const tokenHash = await sessionHash(token, env.TREE_ADMIN_PASSWORD);
  return !!await env.DB.prepare(
    "SELECT 1 FROM admin_sessions WHERE token_hash = ? AND expires_at > ?"
  ).bind(tokenHash, Date.now()).first();
}

async function startAdminSession(request, env) {
  const secret = env.TREE_ADMIN_PASSWORD;
  if (!secret) return json({ error: "unavailable" }, 503);
  const { data, status } = await readJson(request, 2048);
  if (status) return json({ error: "invalid_request" }, status);
  if (typeof data?.password !== "string" || !data.password.length || data.password.length > 200) {
    return json({ error: "wrong_password" }, 400);
  }

  const now = Date.now();
  const address = request.headers.get("cf-connecting-ip") || "unknown";
  const visitorKey = hex(await digest("nep-nha-attempt:" + address));
  const attempt = await env.DB.prepare(`
    INSERT INTO admin_login_limits (visitor_key, expires_at, attempts)
    VALUES (?, ?, 1)
    ON CONFLICT (visitor_key) DO UPDATE SET
      attempts = CASE WHEN expires_at <= ? THEN 1 ELSE attempts + 1 END,
      expires_at = CASE WHEN expires_at <= ? THEN excluded.expires_at ELSE expires_at END
    WHERE expires_at <= ? OR attempts < ?
    RETURNING attempts
  `).bind(visitorKey, now + attemptWindowSeconds * 1000, now, now, now, attemptLimit).first();
  if (!attempt) return json({ error: "rate_limited" }, 429, { "Retry-After": String(attemptWindowSeconds) });
  if (!await matchingPassword(data.password, secret)) return json({ error: "wrong_password" }, 401);

  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sessionHash(token, secret);
  const oldToken = cookieToken(request);
  const oldHash = oldToken ? await sessionHash(oldToken, secret) : "";
  await env.DB.batch([
    env.DB.prepare("DELETE FROM admin_login_limits WHERE visitor_key = ? OR expires_at <= ?").bind(visitorKey, now),
    env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ? OR expires_at <= ?").bind(oldHash, now),
    env.DB.prepare("INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)").bind(tokenHash, now + sessionSeconds * 1000)
  ]);
  return json({ canEdit: true }, 200, { "Set-Cookie": sessionCookie(token, sessionSeconds) });
}

async function serveAdminSession(request, env) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  try {
    if (request.method === "POST") return await startAdminSession(request, env);
    if (request.method !== "DELETE") return json({ error: "method" }, 405, { Allow: "POST, DELETE" });
    const token = cookieToken(request);
    if (token && env.TREE_ADMIN_PASSWORD) {
      const tokenHash = await sessionHash(token, env.TREE_ADMIN_PASSWORD);
      await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(tokenHash).run();
    }
    return json({ canEdit: false }, 200, { "Set-Cookie": sessionCookie("", 0) });
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}

function validateTree(input) {
  if (!Array.isArray(input) || input.length > memberLimit) return null;
  if (!input.length) return [];
  const members = [];
  const children = new Map();
  let root;
  for (const entry of input) {
    if (!entry || typeof entry.name !== "string" || typeof entry.id !== "string" ||
      !memberId.test(entry.id) || children.has(entry.id) ||
      (entry.spouseIds !== undefined && (!Array.isArray(entry.spouseIds) ||
        entry.spouseIds.some((id) => typeof id !== "string" || !memberId.test(id)) ||
        new Set(entry.spouseIds).size !== entry.spouseIds.length || entry.spouseIds.includes(entry.id)))) return null;
    const name = entry.name.trim().replace(/\s+/g, " ");
    if (!name || name.length > 100) return null;
    for (const field of ["birthDate", "deathDate", "deathDateLunar", "birthPlace", "bio"]) {
      if (entry[field] !== undefined && typeof entry[field] !== "string") return null;
    }
    if (entry.deathDateLunar) {
      const lunarDate = /^(\d{2})\/(\d{2})$/.exec(entry.deathDateLunar);
      if (!lunarDate || Number(lunarDate[1]) < 1 || Number(lunarDate[1]) > 30 ||
        Number(lunarDate[2]) < 1 || Number(lunarDate[2]) > 12) return null;
    }
    if (entry.deathDateLunarLeap !== undefined && typeof entry.deathDateLunarLeap !== "boolean") return null;
    if (entry.deathDateLunarLeap && !entry.deathDateLunar) return null;
    for (const field of ["birthDate", "deathDate"]) {
      if (entry[field] && !/^(?:\d{4}|\d{4}-\d{2}-\d{2})$/.test(entry[field])) return null;
      if (entry[field]?.length === 10) {
        const [year, month, day] = entry[field].split("-").map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));
        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
      }
    }
    if ((entry.birthPlace?.length ?? 0) > 120 || (entry.bio?.length ?? 0) > 1000 ||
      (entry.photoKey !== undefined && entry.photoKey !== null &&
        (typeof entry.photoKey !== "string" || !photoKeyPattern.test(entry.photoKey)))) return null;
    if (entry.parentId === null) {
      if (root !== undefined) return null;
      root = entry.id;
    } else if (typeof entry.parentId !== "string" || !memberId.test(entry.parentId)) {
      return null;
    }
    const member = {
      id: entry.id,
      name,
      parentId: entry.parentId,
      spouseIds: entry.spouseIds ?? []
    };
    for (const field of ["birthDate", "deathDate", "deathDateLunar", "birthPlace", "bio", "photoKey"]) {
      if (entry[field]) member[field] = field === "birthPlace" ? entry[field].trim() : entry[field];
    }
    if (entry.deathDateLunar) member.deathDateLunarLeap = entry.deathDateLunarLeap ?? false;
    members.push(member);
    children.set(entry.id, []);
  }
  if (root === undefined) return null;

  const memberById = new Map(members.map((member) => [member.id, member]));
  for (const member of members) {
    for (const spouseId of member.spouseIds) {
      if (!memberById.get(spouseId)?.spouseIds.includes(member.id)) return null;
    }
    if (member.parentId === null) continue;
    const siblings = children.get(member.parentId);
    if (!siblings) return null;
    siblings.push(member.id);
  }
  const connected = [root];
  for (const id of connected) {
    for (const child of children.get(id)) connected.push(child);
  }
  return connected.length === members.length ? members : null;
}

async function updateTree(request, env) {
  if (!sameOrigin(request) || !await canEditTree(request, env)) return json({ error: "forbidden" }, 403);
  const { data, status } = await readJson(request, payloadLimit);
  if (status) return json({ error: status === 413 ? "too_large" : "invalid_tree" }, status);
  if (!data || !Number.isSafeInteger(data.revision) || data.revision < 0) {
    return json({ error: "invalid_tree" }, 400);
  }
  const members = validateTree(data.members);
  if (!members || (!members.length && data.revision === 0)) return json({ error: "invalid_tree" }, 400);
  const previous = await env.DB.prepare("SELECT members_json FROM family_tree WHERE id = 1").first();
  const snapshot = JSON.stringify(members);
  const updated = data.revision === 0
    ? await env.DB.prepare(
      "INSERT INTO family_tree (id, revision, members_json) VALUES (1, 1, ?) ON CONFLICT (id) DO NOTHING"
    ).bind(snapshot).run()
    : await env.DB.prepare(
      "UPDATE family_tree SET revision = revision + 1, members_json = ? WHERE id = 1 AND revision = ?"
    ).bind(snapshot, data.revision).run();

  if (updated.meta.changes !== 1) return json({ error: "conflict" }, 409);
  if (env.PHOTOS && previous) {
    const retained = new Set(members.map((member) => member.photoKey).filter(Boolean));
    for (const member of JSON.parse(previous.members_json)) {
      if (member.photoKey && !retained.has(member.photoKey)) {
        try {
          await env.PHOTOS.delete(member.photoKey);
        } catch (error) {
          console.error("Could not remove obsolete family photo", error);
        }
      }
    }
  }
  return json({ revision: data.revision + 1, members, canEdit: true });
}

async function uploadPhoto(request, env, id) {
  if (!memberId.test(id) || !sameOrigin(request) || !await canEditTree(request, env)) {
    return json({ error: "forbidden" }, 403);
  }
  if (!env.PHOTOS) return json({ error: "unavailable" }, 503);
  const image = await readImage(request);
  if (image.status) return json({ error: image.status === 413 ? "too_large" : "invalid_image" }, image.status);
  const row = await env.DB.prepare("SELECT revision, members_json FROM family_tree WHERE id = 1").first();
  if (!row) return json({ error: "not_found" }, 404);
  const members = JSON.parse(row.members_json);
  const index = members.findIndex((member) => member.id === id);
  if (index < 0) return json({ error: "not_found" }, 404);
  const key = "photos/" + id + "/" + crypto.randomUUID();
  const oldKey = members[index].photoKey;
  await env.PHOTOS.put(key, image.data, { httpMetadata: { contentType: image.type } });
  members[index] = { ...members[index], photoKey: key };
  let updated;
  try {
    updated = await env.DB.prepare(
      "UPDATE family_tree SET revision = revision + 1, members_json = ? WHERE id = 1 AND revision = ?"
    ).bind(JSON.stringify(members), row.revision).run();
  } catch (error) {
    await env.PHOTOS.delete(key).catch((cleanupError) => {
      console.error("Could not remove unreferenced family photo", cleanupError);
    });
    throw error;
  }
  if (updated.meta.changes !== 1) {
    await env.PHOTOS.delete(key);
    return json({ error: "conflict" }, 409);
  }
  if (oldKey) {
    try {
      await env.PHOTOS.delete(oldKey);
    } catch (error) {
      console.error("Could not remove replaced family photo", error);
    }
  }
  return json({ revision: row.revision + 1, members, canEdit: true });
}

async function servePhoto(env, id, imageId) {
  if (!memberId.test(id) || !photoId.test(imageId) || !env.PHOTOS) {
    return new Response("Không tìm thấy ảnh.", { status: 404 });
  }
  const photo = await env.PHOTOS.get("photos/" + id + "/" + imageId);
  if (!photo) return new Response("Không tìm thấy ảnh.", { status: 404 });
  return new Response(photo.body, {
    headers: {
      "Content-Type": photo.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

async function serveTree(request, env) {
  try {
    if (request.method === "PUT") return await updateTree(request, env);
    if (request.method !== "GET") return json({ error: "method" }, 405, { Allow: "GET, PUT" });
    const row = await env.DB.prepare("SELECT revision, members_json FROM family_tree WHERE id = 1").first();
    return json({
      revision: row?.revision ?? 0,
      members: row ? JSON.parse(row.members_json) : [],
      canEdit: await canEditTree(request, env)
    });
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/tree") return serveTree(request, env);
    if (path === "/api/admin/session") return serveAdminSession(request, env);
    const photoUpload = path.match(/^\/api\/photos\/([^/]+)$/);
    if (photoUpload && request.method === "PUT") {
      try {
        return await uploadPhoto(request, env, photoUpload[1]);
      } catch (error) {
        console.error("Could not upload family photo", error);
        return json({ error: "unavailable" }, 503);
      }
    }
    const photoRead = path.match(/^\/api\/photos\/([^/]+)\/([a-f0-9-]{36})$/);
    if (photoRead && request.method === "GET") {
      try {
        return await servePhoto(env, photoRead[1], photoRead[2]);
      } catch (error) {
        console.error("Could not load family photo", error);
        return json({ error: "unavailable" }, 503);
      }
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const asset = Object.hasOwn(assets, path) ? assets[path] : null;
    if (!asset) return new Response("Không tìm thấy trang.", { status: 404 });
    const body = request.method === "HEAD" ? null
      : asset.binary ? Uint8Array.from(atob(asset.data), (char) => char.charCodeAt(0))
      : asset.data;
    return new Response(body, {
      headers: {
        "Content-Type": asset.type,
        "Cache-Control": path === "/" ? "no-cache" : "public, max-age=300",
        "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'self'",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer"
      }
    });
  }
};
