import { createRemoteJWKSet, jwtVerify } from "jose";

// ── Config ─────────────────────────────────────────────────────────
const PROJECT_ID = "wpfacturacion-38e46";
const MAX_BYTES = 300 * 1024; // 300 KB por foto
const JWKS = createRemoteJWKSet(
	new URL(
		"https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
	),
);

// ── Env bindings (kept in sync with wrangler.jsonc via `npm run cf-typegen`) ──
interface Env {
	BUCKET: R2Bucket;
	PUBLIC_BASE_URL: string;
	ADMIN_UIDS: string; // secret: comma-separated UIDs
}

// ── Helpers ─────────────────────────────────────────────────────────
const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), {
		status,
		headers: { "content-type": "application/json" },
	});

/** Verifica el token de Firebase Auth y que el UID sea administrador. */
async function getAdminUid(request: Request, env: Env): Promise<string | null> {
	const auth = request.headers.get("Authorization") || "";
	if (!auth.startsWith("Bearer ")) return null;
	try {
		const { payload } = await jwtVerify(auth.slice(7), JWKS, {
			issuer: `https://securetoken.google.com/${PROJECT_ID}`,
			audience: PROJECT_ID,
		});
		const admins = (env.ADMIN_UIDS || "")
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean);
		return admins.includes(payload.sub!) ? payload.sub! : null;
	} catch {
		return null;
	}
}

/** Comprueba la firma del archivo: debe ser WebP real (RIFF....WEBP). */
function isWebp(buf: ArrayBuffer): boolean {
	const b = new Uint8Array(buf.slice(0, 12));
	const is = (o: number, t: string) =>
		[...t].every((c, i) => b[o + i] === c.charCodeAt(0));
	return b.length >= 12 && is(0, "RIFF") && is(8, "WEBP");
}

const KEY_RE = /^productos\/[A-Za-z0-9_-]{1,40}\/[a-f0-9-]{36}\.webp$/;

// ── Worker ──────────────────────────────────────────────────────────
export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		// ── Auth ──
		const uid = await getAdminUid(request, env);
		if (!uid) return json({ error: "No autorizado" }, 401);

		// ── POST /upload?id=01  (cuerpo = imagen WebP) ──
		if (request.method === "POST" && url.pathname === "/upload") {
			const id = url.searchParams.get("id") || "";
			if (!/^[A-Za-z0-9_-]{1,40}$/.test(id))
				return json({ error: "id invalido" }, 400);

			const body = await request.arrayBuffer();
			if (body.byteLength === 0 || body.byteLength > MAX_BYTES)
				return json({ error: "Tamano invalido (max 300 KB)" }, 413);
			if (!isWebp(body))
				return json({ error: "Solo se aceptan imagenes WebP" }, 415);

			const key = `productos/${id}/${crypto.randomUUID()}.webp`;
			await env.BUCKET.put(key, body, {
				httpMetadata: {
					contentType: "image/webp",
					cacheControl: "public, max-age=31536000, immutable",
				},
			});
			return json({ key, url: `${env.PUBLIC_BASE_URL}/${key}` });
		}

		// ── POST /delete  {"keys": ["productos/01/uuid.webp", ...]} ──
		if (request.method === "POST" && url.pathname === "/delete") {
			const data = (await request
				.json()
				.catch(() => ({}))) as { keys?: unknown };
			const keys = data.keys;
			if (
				!Array.isArray(keys) ||
				keys.length === 0 ||
				keys.length > 10 ||
				!keys.every(
					(k: unknown) => typeof k === "string" && KEY_RE.test(k),
				)
			)
				return json({ error: "keys invalidas" }, 400);
			await env.BUCKET.delete(keys as string[]);
			return json({ deleted: keys.length });
		}

		return json({ error: "No encontrado" }, 404);
	},
} satisfies ExportedHandler<Env>;
