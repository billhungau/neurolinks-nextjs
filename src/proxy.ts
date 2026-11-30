import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { lookupRedirect } from "@/lib/redirects";
import {
  CMS_API_PATH,
  hostnameFromHostHeader,
  PRODUCTION_ORIGIN,
  robotsTagForRequest,
  withTrailingSlash,
  WWW_HOST,
} from "@/lib/site";

/**
 * Payload owns its own URLs. Rewriting them to trailing slashes breaks admin
 * navigation and the REST calls the admin makes, so they pass straight
 * through with only the noindex header applied.
 */
function isCmsRequest(pathname: string) {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === CMS_API_PATH ||
    pathname.startsWith(`${CMS_API_PATH}/`)
  );
}

function applyRobots(request: NextRequest, response: NextResponse) {
  const tag = robotsTagForRequest(request.headers.get("host"), request.nextUrl.pathname);
  if (tag) response.headers.set("X-Robots-Tag", tag);
  return response;
}

function preserveSearch(url: URL, search: string) {
  url.search = search;
  return url;
}

function rewriteAISourceDocuments(request: NextRequest) {
  const base = `${CMS_API_PATH}/ai-source-documents`;
  const pathname = request.nextUrl.pathname;
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return null;

  const suffix = pathname.slice(base.length);

  // Payload owns the binary file-serving endpoint. Only collection CRUD is
  // routed through our authenticated admin handlers; rewriting `/file/...`
  // prevents Payload/Vercel Blob from serving the uploaded bytes back to the
  // article generator.
  if (suffix === "/file" || suffix.startsWith("/file/")) return null;

  // The custom admin API only implements the collection route and a single-id
  // route. Do not swallow any other future Payload sub-routes.
  if (suffix && !/^\/[^/]+$/.test(suffix)) return null;

  const destination = request.nextUrl.clone();
  destination.pathname = `/api/admin/ai-source-documents${suffix}`;
  return applyRobots(request, NextResponse.rewrite(destination));
}

/**
 * Page-only trailing slashes, host-aware robots, www → apex, and one-hop
 * legacy redirects. Query strings (UTM and ad click identifiers) are kept.
 *
 * Next's built-in trailingSlash redirect also matches `/_next/image` (no file
 * extension), which 308s the optimizer. skipTrailingSlashRedirect + this proxy
 * keep slashes on public routes only.
 *
 * Do not redirect vercel.app or preview hosts to production.
 */
/** Public promotional materials withdrawn while the regulatory review is ongoing. */
function isWithdrawnPublicPath(value: string) {
  let path = value.toLowerCase();
  try { path = decodeURIComponent(path); } catch { /* keep original path */ }
  if (path.startsWith("/media/") || path.startsWith("/wp-content/") || path.startsWith("/documents/")) {
    return /ketamine|esketamine|spravato|physician[_-]referral[_-]form|neurolinks-hero-retouched|home-hero-(banner|desktop|portrait)|hero-treatment-modalities|\/og\/home\.jpg/.test(path);
  }
  return false;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = hostnameFromHostHeader(request.headers.get("host"));
  const imageSource = pathname === "/_next/image" ? request.nextUrl.searchParams.get("url") : null;
  if (isWithdrawnPublicPath(pathname) || (imageSource && isWithdrawnPublicPath(imageSource))) {
    return new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" } });
  }

  if (host === WWW_HOST) {
    const destination = new URL(`${PRODUCTION_ORIGIN}${withTrailingSlash(pathname)}`);
    preserveSearch(destination, search);
    return NextResponse.redirect(destination, 301);
  }

  const aiSourceRewrite = rewriteAISourceDocuments(request);
  if (aiSourceRewrite) return aiSourceRewrite;

  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    isCmsRequest(pathname) ||
    pathname.includes(".")
  ) {
    return applyRobots(request, NextResponse.next());
  }

  const redirectTo = lookupRedirect(pathname) ?? lookupRedirect(withTrailingSlash(pathname));
  if (redirectTo) {
    const destination = new URL(redirectTo, request.nextUrl);
    preserveSearch(destination, search);
    return applyRobots(request, NextResponse.redirect(destination, 301));
  }

  if (pathname !== "/" && !pathname.endsWith("/")) {
    const destination = new URL(`${pathname}/${search}`, request.nextUrl);
    return applyRobots(request, NextResponse.redirect(destination, 308));
  }

  return applyRobots(request, NextResponse.next());
}

export const config = {
  matcher: [
    // Include extensioned files so www → apex also covers PDFs and media.
    "/((?!_next/static|_next/data).*)",
  ],
};
