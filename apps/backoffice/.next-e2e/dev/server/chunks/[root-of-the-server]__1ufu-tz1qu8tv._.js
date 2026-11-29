module.exports = [
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/next/dist/build/adapter/setup-node-env.external.js [external] (next/dist/build/adapter/setup-node-env.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/build/adapter/setup-node-env.external.js", () => require("next/dist/build/adapter/setup-node-env.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/lib/incremental-cache/memory-cache.external.js [external] (next/dist/server/lib/incremental-cache/memory-cache.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/memory-cache.external.js", () => require("next/dist/server/lib/incremental-cache/memory-cache.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/lib/incremental-cache/shared-cache-controls.external.js [external] (next/dist/server/lib/incremental-cache/shared-cache-controls.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/shared-cache-controls.external.js", () => require("next/dist/server/lib/incremental-cache/shared-cache-controls.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/lib/incremental-cache/tags-manifest.external.js [external] (next/dist/server/lib/incremental-cache/tags-manifest.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/tags-manifest.external.js", () => require("next/dist/server/lib/incremental-cache/tags-manifest.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/lib/router-utils/instrumentation-globals.external.js [external] (next/dist/server/lib/router-utils/instrumentation-globals.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/router-utils/instrumentation-globals.external.js", () => require("next/dist/server/lib/router-utils/instrumentation-globals.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[externals]/node:path [external] (node:path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/apps/backoffice/proxy.ts [middleware] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "config",
    ()=>config,
    "proxy",
    ()=>proxy
]);
/**
 * Runs before every request (Next 16 `proxy.ts`).
 *
 * 1. Content security policy with a per-request nonce. No `unsafe-inline` for styles or scripts.
 * 2. `Cache-Control: no-store` and noindex on everything.
 * 3. A first gate: without the staff session cookie, only the sign-in pages are reachable. This is a
 *    convenience redirect; the real check is `requireStaff()` on the server, which also knows whether the
 *    session has a verified authenticator code.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/server.js [middleware] (ecmascript)");
;
const PUBLIC = [
    /^\/sign-in(\/.*)?$/,
    /^\/invite\/[^/]+$/,
    /^\/forgot-password$/,
    /^\/reset-password\/[^/]+$/,
    /^\/robots\.txt$/
];
const SESSION_COOKIES = [
    'bo_session',
    '__Secure-bo_session'
];
const TWO_FACTOR_COOKIES = [
    'bo_two_factor',
    '__Secure-bo_two_factor'
];
function proxy(request) {
    const { pathname } = request.nextUrl;
    const nonce = btoa(crypto.randomUUID());
    const dev = ("TURBOPACK compile-time value", "development") !== 'production';
    const csp = [
        "default-src 'self'",
        `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${("TURBOPACK compile-time truthy", 1) ? " 'unsafe-eval'" : "TURBOPACK unreachable"}`,
        "style-src 'self'",
        "img-src 'self' blob:",
        "font-src 'self'",
        `connect-src 'self'${("TURBOPACK compile-time truthy", 1) ? ' ws: wss:' : "TURBOPACK unreachable"}`,
        "frame-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'self'"
    ].join('; ');
    const hasSession = SESSION_COOKIES.some((n)=>request.cookies.has(n));
    const isPublic = PUBLIC.some((re)=>re.test(pathname));
    let response;
    if (!hasSession && !isPublic) {
        const url = request.nextUrl.clone();
        url.pathname = '/sign-in';
        url.search = '';
        // `next` is a path only, never a query string.
        if (pathname !== '/' && /^\/[A-Za-z0-9/_-]*$/.test(pathname) && !pathname.startsWith('/files')) url.searchParams.set('next', pathname);
        response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url, 303);
    } else if (!hasSession && /^\/sign-in\/(code|recovery-code)$/.test(pathname) && !TWO_FACTOR_COOKIES.some((n)=>request.cookies.has(n))) {
        const url = request.nextUrl.clone();
        url.pathname = '/sign-in';
        url.search = '';
        response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url, 303);
    } else {
        const headers = new Headers(request.headers);
        headers.set('x-nonce', nonce);
        headers.set('content-security-policy', csp);
        response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next({
            request: {
                headers
            }
        });
    }
    if (hasSession && pathname === '/applications' && request.method === 'GET') {
        // Where "Applications" in the breadcrumb returns to: the query string only. A passport term is never in a URL.
        response.cookies.set('bo_queue_return', request.nextUrl.search.slice(0, 300), {
            path: '/',
            sameSite: 'strict',
            httpOnly: true
        });
    }
    response.headers.set('Content-Security-Policy', csp);
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
}
const config = {
    matcher: [
        {
            source: '/((?!_next/static|_next/image|favicon.ico).*)'
        }
    ]
};
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1ufu-tz1qu8tv._.js.map