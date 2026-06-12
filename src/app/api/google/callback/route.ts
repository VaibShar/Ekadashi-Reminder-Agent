import { NextResponse } from "next/server";
import { getGoogleRedirectUri } from "@/lib/google/client";
import { google } from "googleapis";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return new NextResponse(
      `<html><body style="font-family:sans-serif;padding:2rem">
        <h1>Google authorization failed</h1>
        <p>${error ?? "No authorization code received."}</p>
      </body></html>`,
      { headers: { "Content-Type": "text/html" } },
    );
  }

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.json(
      { error: "Google client credentials not configured" },
      { status: 500 },
    );
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getGoogleRedirectUri(),
  );

  const { tokens } = await oauth2Client.getToken(code);
  const refreshToken = tokens.refresh_token;

  const html = refreshToken
    ? `<html><body style="font-family:sans-serif;padding:2rem;max-width:640px">
        <h1>Google connected</h1>
        <p>Add this to your <code>.env.local</code> and Vercel environment variables:</p>
        <pre style="background:#f4f4f5;padding:1rem;overflow:auto;border-radius:8px">GOOGLE_REFRESH_TOKEN=${refreshToken}</pre>
        <p>Then restart the server. You can close this tab.</p>
      </body></html>`
    : `<html><body style="font-family:sans-serif;padding:2rem">
        <h1>No refresh token received</h1>
        <p>Revoke app access at <a href="https://myaccount.google.com/permissions">Google Account permissions</a>, then visit <code>/api/google/auth</code> again.</p>
      </body></html>`;

  return new NextResponse(html, { headers: { "Content-Type": "text/html" } });
}
