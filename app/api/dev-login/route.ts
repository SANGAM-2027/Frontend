import { NextResponse } from "next/server";

const DEV_ISSUER = "https://sangam.local/dev-google";
const DEV_AUDIENCE = "sangam-dev";
const DEFAULT_DEV_SECRET = "sangam-dev-id-token-secret";

function base64Url(bytes: ArrayBuffer | Uint8Array | string): string {
    const buffer = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let binary = "";
    for (const value of buffer) binary += String.fromCharCode(value);
    return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function signDevIdToken(input: { sub: string; email: string }): Promise<string> {
    const secret = process.env.AUTH_DEV_ID_TOKEN_SECRET || DEFAULT_DEV_SECRET;
    const now = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = base64Url(
        JSON.stringify({
            iss: DEV_ISSUER,
            aud: DEV_AUDIENCE,
            sub: input.sub,
            email: input.email,
            email_verified: true,
            iat: now,
            exp: now + 600,
        }),
    );
    const data = `${header}.${payload}`;
    const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
    );
    const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
    return `${data}.${base64Url(signature)}`;
}

export async function POST(request: Request) {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ message: "Local development login is not available." }, { status: 404 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ message: "Enter a valid email and subject." }, { status: 400 });
    }

    if (!body || typeof body !== "object") {
        return NextResponse.json({ message: "Enter a valid email and subject." }, { status: 400 });
    }

    const email = "email" in body && typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const sub = "sub" in body && typeof body.sub === "string" ? body.sub.trim() : "";
    if (!email.includes("@") || email.length > 320 || sub.length < 3 || sub.length > 255) {
        return NextResponse.json({ message: "Enter a verified email and a Google subject of at least 3 characters." }, { status: 400 });
    }

    const idToken = await signDevIdToken({ sub, email });
    return NextResponse.json({ idToken }, { headers: { "Cache-Control": "no-store" } });
}
