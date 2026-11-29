module.exports = [
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[externals]/node:fs [external] (node:fs, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs", () => require("node:fs"));

module.exports = mod;
}),
"[externals]/node:fs/promises [external] (node:fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs/promises", () => require("node:fs/promises"));

module.exports = mod;
}),
"[externals]/node:path [external] (node:path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),
"[externals]/node:url [external] (node:url, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:url", () => require("node:url"));

module.exports = mod;
}),
"[project]/apps/backoffice/.next-internal/server/app/(auth)/invite/[token]/page/actions.js { ACTIONS_MODULE0 => \"[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "0038146242a2a66bf7c477c7c23e568515be43834d",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signOutEverywhereAction"],
    "009efec6b6e4487ba91e920771efdc1f6ef551d2d2",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["keepAliveAction"],
    "009f9d518b914c0cb0c584f734d409da128ba38fdc",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["changePasswordLinkAction"],
    "00a3402299ed88336283ecb8d5ccbde214a7543590",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signOutAction"],
    "600237115f0bb73545f74bdeefbe3fef27969a9a22",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["verifyCodeAction"],
    "60054bd66e7d74ac0a305ddc4c9f64d3f7ff0884a1",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["savePreferencesAction"],
    "6032c50f3b3d41d73fcd525cf08c64376814235d29",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["confirmEnrolmentAction"],
    "6057c36e942ce1424cea76cb06172ef852d9e2a6b5",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["newRecoveryCodesAction"],
    "605f691642d5cfe0bbf95eef60250b5c3e800f9ffc",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setPasswordAction"],
    "6065827656ddd6e61a690ec3e06ece67093af02271",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["verifyRecoveryAction"],
    "6072c85e87484affd6697327b4a47bbfef1d88536e",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["finishEnrolmentAction"],
    "60c6519ed918b4bfc3050e04401f78b8677e6ab7bc",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["stepUpAction"],
    "60ec5557dce7964a978903508c3341c6f0527ae568",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signInAction"],
    "60fb1bdcd493453df7278592e9b95c8933d2fe7b1c",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["forgotPasswordAction"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f2e$next$2d$internal$2f$server$2f$app$2f28$auth$292f$invite$2f5b$token$5d2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/apps/backoffice/.next-internal/server/app/(auth)/invite/[token]/page/actions.js { ACTIONS_MODULE0 => "[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f2e$next$2d$internal$2f$server$2f$app$2f28$auth$292f$invite$2f5b$token$5d2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f2e$next$2d$internal$2f$server$2f$app$2f28$auth$292f$invite$2f5b$token$5d2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/.next-internal/server/app/(auth)/invite/[token]/page/actions.js { ACTIONS_MODULE0 => \"[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/* __next_internal_action_entry_do_not_use__ [{"0038146242a2a66bf7c477c7c23e568515be43834d":{"name":"signOutEverywhereAction"},"009efec6b6e4487ba91e920771efdc1f6ef551d2d2":{"name":"keepAliveAction"},"009f9d518b914c0cb0c584f734d409da128ba38fdc":{"name":"changePasswordLinkAction"},"00a3402299ed88336283ecb8d5ccbde214a7543590":{"name":"signOutAction"},"600237115f0bb73545f74bdeefbe3fef27969a9a22":{"name":"verifyCodeAction"},"60054bd66e7d74ac0a305ddc4c9f64d3f7ff0884a1":{"name":"savePreferencesAction"},"6032c50f3b3d41d73fcd525cf08c64376814235d29":{"name":"confirmEnrolmentAction"},"6057c36e942ce1424cea76cb06172ef852d9e2a6b5":{"name":"newRecoveryCodesAction"},"605f691642d5cfe0bbf95eef60250b5c3e800f9ffc":{"name":"setPasswordAction"},"6065827656ddd6e61a690ec3e06ece67093af02271":{"name":"verifyRecoveryAction"},"6072c85e87484affd6697327b4a47bbfef1d88536e":{"name":"finishEnrolmentAction"},"60c6519ed918b4bfc3050e04401f78b8677e6ab7bc":{"name":"stepUpAction"},"60ec5557dce7964a978903508c3341c6f0527ae568":{"name":"signInAction"},"60fb1bdcd493453df7278592e9b95c8933d2fe7b1c":{"name":"forgotPasswordAction"}},"apps/backoffice/app/(auth)/actions.ts",""] */ __turbopack_context__.s([
    "changePasswordLinkAction",
    ()=>changePasswordLinkAction,
    "confirmEnrolmentAction",
    ()=>confirmEnrolmentAction,
    "finishEnrolmentAction",
    ()=>finishEnrolmentAction,
    "forgotPasswordAction",
    ()=>forgotPasswordAction,
    "keepAliveAction",
    ()=>keepAliveAction,
    "newRecoveryCodesAction",
    ()=>newRecoveryCodesAction,
    "savePreferencesAction",
    ()=>savePreferencesAction,
    "setPasswordAction",
    ()=>setPasswordAction,
    "signInAction",
    ()=>signInAction,
    "signOutAction",
    ()=>signOutAction,
    "signOutEverywhereAction",
    ()=>signOutEverywhereAction,
    "stepUpAction",
    ()=>stepUpAction,
    "verifyCodeAction",
    ()=>verifyCodeAction,
    "verifyRecoveryAction",
    ()=>verifyRecoveryAction
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
/**
 * Sign-in, enrolment and recovery. Every password and code check is done by the sign-in library
 * (`auth.api.*`); this file only orders the steps and maps the library's errors to our messages.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/headers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$api__$5b$external$5d$__$28$better$2d$auth$2f$api$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth/api [external] (better-auth/api, esm_import, [project]/node_modules/.pnpm/better-auth@1.7.29_drizzle-kit@0.31.11_drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29._4110bd962a076dfe005e5356891bddd9/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/lockout.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/session.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$mail$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/staff-mail.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/staff-admin.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/messages/en.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$api__$5b$external$5d$__$28$better$2d$auth$2f$api$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$mail$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$api__$5b$external$5d$__$28$better$2d$auth$2f$api$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$mail$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
const text = (data, name)=>String(data.get(name) ?? '').trim();
const fail = (error, extra = {})=>({
        error,
        at: Date.now(),
        ...extra
    });
const codeOf = (e)=>e instanceof __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$api__$5b$external$5d$__$28$better$2d$auth$2f$api$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__["APIError"] ? String(e.body?.code ?? e.status) : '';
/** A pasted code may carry spaces: "123 456". */ const digits = (s)=>s.replace(/\s+/g, '');
async function signInAction(_prev, data) {
    const email = text(data, 'email').toLowerCase();
    const password = String(data.get('password') ?? '');
    const next = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["safeNext"])(text(data, 'next'));
    if (!email || !password) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('signIn.error'));
    if (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isLocked"])(email)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('signIn.locked'));
    let response;
    let setCookies;
    try {
        const r = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.signInEmail({
            body: {
                email,
                password,
                rememberMe: true
            },
            headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])(),
            returnHeaders: true
        });
        response = r.response;
        setCookies = r.headers.getSetCookie();
    } catch  {
        // Wrong password and unknown email give the same message.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["recordFailure"])(email);
        return fail(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isLocked"])(email) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('signIn.locked') : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('signIn.error'));
    }
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$lockout$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["clearFailures"])(email);
    if (response.twoFactorRedirect) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/sign-in/code${next !== '/applications' ? `?next=${encodeURIComponent(next)}` : ''}`);
    // First sign-in: no authenticator yet. The session exists but opens nothing except /enrol.
    // The password was just checked, so the library can prepare the authenticator secret now.
    const cookie = setCookies.map((c)=>c.split(';')[0]).filter((c)=>c && !/=\s*$/.test(c)).join('; ');
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.enableTwoFactor({
            body: {
                password
            },
            headers: new Headers({
                cookie
            })
        });
    } catch (e) {
        if (codeOf(e) !== 'TOTP_ALREADY_ENABLED') return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/enrol');
}
async function verifyCodeAction(_prev, data) {
    const code = digits(text(data, 'code'));
    const next = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["safeNext"])(text(data, 'next'));
    if (!/^\d{6}$/.test(code)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.error'));
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.verifyTOTP({
            body: {
                code
            },
            headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
        });
    } catch (e) {
        return twoFactorFailure(e, (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.error'));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(next);
}
async function verifyRecoveryAction(_prev, data) {
    const code = text(data, 'code');
    const next = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["safeNext"])(text(data, 'next'));
    if (!code) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('recovery.error'));
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.verifyBackupCode({
            body: {
                code
            },
            headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
        });
    } catch (e) {
        return twoFactorFailure(e, (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('recovery.error'));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(next);
}
function twoFactorFailure(e, wrong) {
    const code = codeOf(e);
    if (code === 'ACCOUNT_TEMPORARILY_LOCKED' || code === 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE') return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.locked'));
    if (code === 'INVALID_TWO_FACTOR_COOKIE') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in?expired=1');
    return fail(wrong);
}
async function confirmEnrolmentAction(_prev, data) {
    const code = digits(text(data, 'code'));
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSessionState"])();
    if (s.state === 'none' || s.state === 'no_staff') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
    if (!/^\d{6}$/.test(code)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.error'));
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.verifyTOTP({
            body: {
                code
            },
            headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
        });
    } catch  {
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.error'));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/enrol');
}
async function finishEnrolmentAction(_prev, data) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSessionState"])();
    if (s.state === 'ok') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/applications');
    if (s.state !== 'enrol' || !s.twoFactorEnabled) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/enrol');
    if (data.get('saved') !== 'on') return {
        fieldErrors: {
            saved: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.mustConfirm')
        },
        at: Date.now()
    };
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('UPDATE "user" SET "enrolledAt" = now() WHERE "id" = $1 AND "twoFactorEnabled" = true', [
        s.userId
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/applications');
}
async function signOutAction() {
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.signOut({
        headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
    }).catch(()=>undefined);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
}
function passwordErrors(data) {
    const password = String(data.get('password') ?? '');
    const again = String(data.get('passwordAgain') ?? '');
    if (password.length < __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PASSWORD_MIN"]) return {
        password,
        errors: {
            password: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('password.tooShort')
        }
    };
    if (password !== again) return {
        password,
        errors: {
            passwordAgain: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('password.mismatch')
        }
    };
    return {
        password
    };
}
async function setPasswordAction(_prev, data) {
    const token = text(data, 'token');
    const kind = text(data, 'kind') === 'invite' ? 'invite' : 'reset';
    const { password, errors } = passwordErrors(data);
    if (errors) return {
        fieldErrors: errors,
        at: Date.now()
    };
    if (!(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["tokenState"])(token)).valid) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(kind === 'invite' ? 'invite.expired' : 'reset.expired'));
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.resetPassword({
            body: {
                newPassword: password,
                token
            }
        });
    } catch (e) {
        if (codeOf(e) === 'PASSWORD_TOO_SHORT') return {
            fieldErrors: {
                password: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('password.tooShort')
            },
            at: Date.now()
        };
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(kind === 'invite' ? 'invite.expired' : 'reset.expired'));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/sign-in?${kind === 'invite' ? 'invited' : 'reset'}=1`);
}
async function forgotPasswordAction(_prev, data) {
    const email = text(data, 'email').toLowerCase();
    if (email) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$mail$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["installResetSender"])();
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.requestPasswordReset({
            body: {
                email
            }
        }).catch(()=>undefined);
    }
    return {
        ok: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('forgot.sent'),
        at: Date.now(),
        data: {
            sent: true
        }
    };
}
async function stepUpAction(_prev, data) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSessionState"])();
    if (s.state !== 'ok') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
    const code = digits(text(data, 'code'));
    if (!/^\d{6}$/.test(code)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.error'));
    try {
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.verifyTOTP({
            body: {
                code
            },
            headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
        });
    } catch  {
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('code.error'));
    }
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["markSessionVerified"])(s.sessionId);
    return {
        ok: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('stepUp.done'),
        at: Date.now(),
        data: {
            verified: true
        }
    };
}
async function keepAliveAction() {
    const session = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.getSession({
        headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])(),
        query: {
            disableRefresh: false
        }
    }).catch(()=>null);
    return {
        signedIn: !!session
    };
}
async function savePreferencesAction(_prev, data) {
    const theme = text(data, 'theme');
    const jar = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cookies"])();
    const opts = {
        path: '/',
        sameSite: 'strict',
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 365
    };
    jar.set('bo_theme', theme === 'dark' || theme === 'system' ? theme : 'light', opts);
    jar.set('bo_shortcuts', data.get('shortcuts') === 'on' ? 'on' : 'off', opts);
    return {
        ok: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('account.saved'),
        at: Date.now()
    };
}
async function newRecoveryCodesAction(_prev, data) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSessionState"])();
    if (s.state !== 'ok') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
    const password = String(data.get('password') ?? '');
    if (!password) return {
        fieldErrors: {
            password: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required')
        },
        at: Date.now()
    };
    try {
        const r = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.generateBackupCodes({
            body: {
                password
            },
            headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
        });
        return {
            ok: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('account.codes.shown'),
            at: Date.now(),
            data: {
                codes: r.backupCodes
            }
        };
    } catch  {
        return {
            fieldErrors: {
                password: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('signIn.error')
            },
            at: Date.now()
        };
    }
}
async function changePasswordLinkAction() {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSessionState"])();
    if (s.state !== 'ok') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$staff$2d$mail$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["installResetSender"])();
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.requestPasswordReset({
        body: {
            email: s.email
        }
    }).catch(()=>undefined);
    return {
        ok: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('forgot.sent'),
        at: Date.now(),
        data: {
            sent: true
        }
    };
}
async function signOutEverywhereAction() {
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.revokeSessions({
        headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
    }).catch(()=>undefined);
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.signOut({
        headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
    }).catch(()=>undefined);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    signInAction,
    verifyCodeAction,
    verifyRecoveryAction,
    confirmEnrolmentAction,
    finishEnrolmentAction,
    signOutAction,
    setPasswordAction,
    forgotPasswordAction,
    stepUpAction,
    keepAliveAction,
    savePreferencesAction,
    newRecoveryCodesAction,
    changePasswordLinkAction,
    signOutEverywhereAction
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(signInAction, "60ec5557dce7964a978903508c3341c6f0527ae568", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(verifyCodeAction, "600237115f0bb73545f74bdeefbe3fef27969a9a22", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(verifyRecoveryAction, "6065827656ddd6e61a690ec3e06ece67093af02271", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(confirmEnrolmentAction, "6032c50f3b3d41d73fcd525cf08c64376814235d29", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(finishEnrolmentAction, "6072c85e87484affd6697327b4a47bbfef1d88536e", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(signOutAction, "00a3402299ed88336283ecb8d5ccbde214a7543590", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(setPasswordAction, "605f691642d5cfe0bbf95eef60250b5c3e800f9ffc", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(forgotPasswordAction, "60fb1bdcd493453df7278592e9b95c8933d2fe7b1c", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(stepUpAction, "60c6519ed918b4bfc3050e04401f78b8677e6ab7bc", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(keepAliveAction, "009efec6b6e4487ba91e920771efdc1f6ef551d2d2", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(savePreferencesAction, "60054bd66e7d74ac0a305ddc4c9f64d3f7ff0884a1", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(newRecoveryCodesAction, "6057c36e942ce1424cea76cb06172ef852d9e2a6b5", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(changePasswordLinkAction, "009f9d518b914c0cb0c584f734d409da128ba38fdc", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(signOutEverywhereAction, "0038146242a2a66bf7c477c7c23e568515be43834d", null);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * Staff sign-in: better-auth with email + password and its two-factor plugin (authenticator codes and
 * recovery codes). This app owns no password or code logic.
 *
 * - The library's HTTP handler is NOT mounted. Every call goes through `auth.api.*` from this app's own
 *   server actions, so there is no public sign-up, no "trust this device" and no endpoint a browser can
 *   call with its own parameters.
 * - Tables live in the Postgres schema `bo_auth` (migration 0200_backoffice_auth.sql).
 * - Sessions: 30 minutes idle (sliding), 8 hours absolute (checked in `lib/session.ts`).
 * - `session.mfaVerifiedAt` is set only when a session is created by a second-factor verification
 *   (sign-in code, recovery code, or the enrolment check), and by the step-up action.
 */ __turbopack_context__.s([
    "AUTH_SCHEMA",
    ()=>AUTH_SCHEMA,
    "INVITE_SECONDS",
    ()=>INVITE_SECONDS,
    "ISSUER",
    ()=>ISSUER,
    "PASSWORD_MIN",
    ()=>PASSWORD_MIN,
    "RESET_SECONDS",
    ()=>RESET_SECONDS,
    "SESSION_ABSOLUTE_SECONDS",
    ()=>SESSION_ABSOLUTE_SECONDS,
    "SESSION_IDLE_SECONDS",
    ()=>SESSION_IDLE_SECONDS,
    "auth",
    ()=>auth,
    "authPool",
    ()=>authPool,
    "setResetSender",
    ()=>setResetSender
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth [external] (better-auth, esm_import, [project]/node_modules/.pnpm/better-auth@1.7.29_drizzle-kit@0.31.11_drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29._4110bd962a076dfe005e5356891bddd9/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth/next-js [external] (better-auth/next-js, esm_import, [project]/node_modules/.pnpm/better-auth@1.7.29_drizzle-kit@0.31.11_drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29._4110bd962a076dfe005e5356891bddd9/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins$2f$two$2d$factor__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2f$two$2d$factor$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth/plugins/two-factor [external] (better-auth/plugins/two-factor, esm_import, [project]/node_modules/.pnpm/better-auth@1.7.29_drizzle-kit@0.31.11_drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29._4110bd962a076dfe005e5356891bddd9/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/node_modules/.pnpm/pg@8.23.1/node_modules/pg)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins$2f$two$2d$factor__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2f$two$2d$factor$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins$2f$two$2d$factor__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2f$two$2d$factor$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const AUTH_SCHEMA = 'bo_auth';
const ISSUER = 'Discovery Visas Back office';
const SESSION_IDLE_SECONDS = 30 * 60;
const SESSION_ABSOLUTE_SECONDS = 8 * 60 * 60;
const INVITE_SECONDS = 72 * 60 * 60;
const RESET_SECONDS = 30 * 60;
const PASSWORD_MIN = 12;
function secret() {
    if (__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].authSecret.length >= 32) return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].authSecret;
    // `next build` evaluates modules with NODE_ENV=production but serves nothing; refuse only at run time.
    if (__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].isProduction && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('BO_AUTH_SECRET (32 characters or more) is required in production.');
    return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEV_AUTH_SECRET"];
}
const g = globalThis;
const authPool = g.__boAuthPool ??= new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__["default"].Pool({
    connectionString: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].databaseUrl,
    max: 5,
    options: `-c search_path=${AUTH_SCHEMA}`
});
const hooks = {
    sendReset: null
};
const setResetSender = (fn)=>{
    hooks.sendReset = fn;
};
const secure = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].backofficeUrl.startsWith('https://');
const cookie = (name)=>({
        name
    });
const auth = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth__$5b$external$5d$__$28$better$2d$auth$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__["betterAuth"])({
    appName: ISSUER,
    baseURL: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].backofficeUrl,
    basePath: '/api/auth',
    secret: secret(),
    database: authPool,
    trustedOrigins: [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].backofficeUrl
    ],
    telemetry: {
        enabled: false
    },
    emailAndPassword: {
        enabled: true,
        minPasswordLength: PASSWORD_MIN,
        maxPasswordLength: 200,
        autoSignIn: false,
        resetPasswordTokenExpiresIn: RESET_SECONDS,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ user, token })=>{
            await hooks.sendReset?.({
                email: user.email,
                url: `${__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].backofficeUrl}/reset-password/${token}`
            });
        }
    },
    user: {
        additionalFields: {
            /** Set when the staff member confirmed they saved the recovery codes (last step of enrolment). */ enrolledAt: {
                type: 'date',
                required: false,
                input: false
            }
        }
    },
    session: {
        expiresIn: SESSION_IDLE_SECONDS,
        updateAge: 60,
        additionalFields: {
            mfaVerifiedAt: {
                type: 'date',
                required: false,
                input: false
            }
        }
    },
    databaseHooks: {
        session: {
            create: {
                before: async (session, ctx)=>{
                    // Only a second-factor verification may mark a session as verified.
                    const path = ctx?.path ?? '';
                    const verified = path.startsWith('/two-factor/verify-');
                    return {
                        data: {
                            ...session,
                            mfaVerifiedAt: verified ? new Date() : null
                        }
                    };
                }
            }
        }
    },
    advanced: {
        useSecureCookies: secure,
        database: {
            generateId: 'uuid'
        },
        defaultCookieAttributes: {
            sameSite: 'strict',
            httpOnly: true,
            secure,
            path: '/'
        },
        cookies: {
            session_token: cookie('bo_session'),
            session_data: cookie('bo_session_data'),
            account_data: cookie('bo_account_data'),
            dont_remember: cookie('bo_dont_remember'),
            two_factor: cookie('bo_two_factor'),
            trust_device: cookie('bo_trust_device')
        }
    },
    plugins: [
        (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$plugins$2f$two$2d$factor__$5b$external$5d$__$28$better$2d$auth$2f$plugins$2f$two$2d$factor$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__["twoFactor"])({
            issuer: ISSUER,
            totpOptions: {
                digits: 6,
                period: 30
            },
            backupCodeOptions: {
                amount: 10,
                length: 10
            },
            twoFactorCookieMaxAge: 10 * 60,
            accountLockout: {
                enabled: true,
                maxFailedAttempts: 5,
                durationSeconds: 15 * 60
            }
        }),
        (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$next$2d$js__$5b$external$5d$__$28$better$2d$auth$2f$next$2d$js$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__["nextCookies"])()
    ]
});
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/countries.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * Country configs for the back office. One resolver for the service layer and the pages.
 *
 * - production: the real registry, unchanged (`canGoLive` blocks configs no real filing has confirmed).
 * - development: the real registry through `devCountries` (every offered config counts as verified, as the
 *   seed does; `devCountries` itself refuses to run in production).
 */ __turbopack_context__.s([
    "allCountries",
    ()=>allCountries,
    "countryName",
    ()=>countryName,
    "offered",
    ()=>offered,
    "offeredCountries",
    ()=>offeredCountries,
    "orderConfig",
    ()=>orderConfig,
    "resolveCountry",
    ()=>resolveCountry
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/registry.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$devCountries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/devCountries.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
/** A paid order keeps the config version it was paid under; the service asks for it by number (README of @evisa/db, B3). */ const versioned = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["versionedCountries"];
/**
 * `BO_COUNTRIES_AS_IS=1` (tests) serves the configs unchanged outside production too, so the Live switch
 * is refused for configs no real filing has confirmed, exactly as in production.
 */ const registry = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].isProduction || process.env.BO_COUNTRIES_AS_IS === '1' ? versioned : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$devCountries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["devCountries"])(versioned);
function resolveCountry(code, version) {
    return registry(code.toUpperCase(), version);
}
function orderConfig(code, version) {
    const c = (version ? resolveCountry(code, version) : undefined) ?? resolveCountry(code);
    return c && c.availability === 'offered' ? c : undefined;
}
function allCountries() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["listCountries"])().map((c)=>resolveCountry(c.code) ?? c);
}
function offeredCountries() {
    return allCountries().filter((c)=>c.availability === 'offered');
}
function offered(code) {
    const c = resolveCountry(code);
    return c && c.availability === 'offered' ? c : undefined;
}
const countryName = (code)=>resolveCountry(code)?.content.name.en ?? code;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Environment of the back office, read in one place. Server only.
 * Values come from the repo-root `.env` (the package scripts load it); nothing here is sent to a browser.
 */ __turbopack_context__.s([
    "DEV_AUTH_SECRET",
    ()=>DEV_AUTH_SECRET,
    "ENV",
    ()=>ENV
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
;
;
const env = process.env;
/** Repo root, from the app's working directory (`apps/backoffice`). */ const repoRoot = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["resolve"])(process.cwd(), '..', '..');
/** Relative data directories are resolved against `packages/db`, where the migrate and seed scripts run. */ const dataDir = (value, fallback)=>{
    const v = value || fallback;
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["isAbsolute"])(v) ? v : (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["resolve"])(repoRoot, 'packages', 'db', v);
};
const ENV = {
    isProduction: ("TURBOPACK compile-time value", "development") === 'production',
    databaseUrl: env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev',
    backofficeUrl: (env.BACKOFFICE_URL ?? 'http://localhost:3001').replace(/\/+$/, ''),
    siteUrl: (env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, ''),
    fileStoreDir: dataDir(env.FILE_STORE_DIR, '.data/files'),
    mailOutboxDir: dataDir(env.MAIL_OUTBOX_DIR, '.data/outbox'),
    mailFrom: env.MAIL_FROM ?? 'Back office <support@example.test>',
    /**
   * Secret of the staff sign-in library. Required in production; the development fallback is derived from
   * nothing secret and is refused when NODE_ENV is production.
   */ authSecret: env.BO_AUTH_SECRET ?? '',
    /**
   * PENDING plan decision 3 (which mailbox goes on government applications). Until Tal decides, one
   * agency mailbox for every order, from the environment. Empty = "No mailbox is set for this order".
   */ agencyMailbox: (env.BO_AGENCY_MAILBOX ?? '').trim(),
    /** Labels of the company cards used for government fees (open question 8). Labels only, never numbers. */ govFeeCardLabels: (env.GOV_FEE_CARD_LABELS ?? 'Company card').split('|').map((s)=>s.trim()).filter(Boolean),
    /** Development and tests only: replaces the official portal link (for example by a local mock on 127.0.0.1). */ portalUrlOverride: ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : env.BO_PORTAL_URL_OVERRIDE ?? ''
};
const DEV_AUTH_SECRET = 'dev-only-back-office-secret-not-for-production-0000';
}),
"[project]/apps/backoffice/lib/format.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Formatting only. All times are Israel time, 24-hour clock, whatever the browser or server zone is.
 * Pure functions: safe to import from tests and from client components.
 */ __turbopack_context__.s([
    "TIME_ZONE",
    ()=>TIME_ZONE,
    "displayName",
    ()=>displayName,
    "extensionOf",
    ()=>extensionOf,
    "formatBytes",
    ()=>formatBytes,
    "formatDate",
    ()=>formatDate,
    "formatInstant",
    ()=>formatInstant,
    "formatIsoDate",
    ()=>formatIsoDate,
    "formatMime",
    ()=>formatMime,
    "formatMoney",
    ()=>formatMoney,
    "formatTime",
    ()=>formatTime,
    "isoDaysBetween",
    ()=>isoDaysBetween,
    "israelDate",
    ()=>israelDate,
    "listName",
    ()=>listName,
    "minorDigits",
    ()=>minorDigits,
    "parseAmount",
    ()=>parseAmount,
    "weekdayOfIsoDate",
    ()=>weekdayOfIsoDate
]);
const TIME_ZONE = 'Asia/Jerusalem';
const part = (d, opts)=>new Intl.DateTimeFormat('en-GB', {
        timeZone: TIME_ZONE,
        ...opts
    }).format(d);
function israelDate(at) {
    const p = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(at);
    const get = (t)=>p.find((x)=>x.type === t)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
}
const MONTHS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
];
const WEEKDAYS = [
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat'
];
function formatIsoDate(iso, opts = {}) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
    if (!m) return '';
    const text = `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ''}`;
    return opts.year === false ? text : `${text} ${m[1]}`;
}
function weekdayOfIsoDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (!m) return '';
    return WEEKDAYS[new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay()] ?? '';
}
const formatDate = (at, opts = {})=>formatIsoDate(israelDate(at), opts);
const formatTime = (at)=>part(at, {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    });
const formatInstant = (at, opts = {})=>`${formatDate(at, opts)}, ${formatTime(at)}`;
function isoDaysBetween(a, b) {
    const ms = (s)=>Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
    return Math.round((ms(b) - ms(a)) / 86_400_000);
}
const ZERO_DECIMAL = new Set([
    'JPY',
    'KRW',
    'VND'
]);
const minorDigits = (currency)=>ZERO_DECIMAL.has(currency) ? 0 : 2;
function formatMoney(amountMinor, currency) {
    if (!Number.isInteger(amountMinor)) throw new Error('Money must be integer minor units');
    const digits = minorDigits(currency);
    const sign = amountMinor < 0 ? '-' : '';
    const abs = Math.abs(amountMinor).toString().padStart(digits + 1, '0');
    const whole = digits ? abs.slice(0, -digits) : abs;
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${currency} ${sign}${grouped}${digits ? `.${abs.slice(-digits)}` : ''}`;
}
function parseAmount(text, currency) {
    const digits = minorDigits(currency);
    const m = /^(\d{1,9})(?:[.](\d{1,2}))?$/.exec(text.trim().replace(/,/g, ''));
    if (!m) return null;
    if (!digits && m[2]) return null;
    return Number(m[1]) * 10 ** digits + (digits ? Number((m[2] ?? '').padEnd(digits, '0')) : 0);
}
function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
const MIME_NAMES = {
    'image/jpeg': 'JPEG',
    'image/png': 'PNG',
    'image/heic': 'HEIC',
    'application/pdf': 'PDF'
};
const formatMime = (mime)=>MIME_NAMES[mime] ?? mime;
const extensionOf = (mime)=>({
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/heic': 'heic',
        'application/pdf': 'pdf'
    })[mime] ?? 'bin';
function listName(surname, givenNames) {
    return [
        surname,
        givenNames
    ].filter(Boolean).join(', ');
}
function displayName(surname, givenNames) {
    const cap = (s)=>s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a, b)=>a + b.toUpperCase());
    return [
        givenNames,
        surname
    ].filter((x)=>!!x).map(cap).join(' ');
}
}),
"[project]/apps/backoffice/lib/lockout.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * Five wrong passwords for one email within fifteen minutes lock the password step for that email for
 * fifteen minutes (DESIGN.md section 2, rule 4). Only a counter lives here: the password itself is checked
 * by the sign-in library. Stored in `bo_auth."rateLimit"`; the key is a hash, so no email is stored twice.
 */ __turbopack_context__.s([
    "clearFailures",
    ()=>clearFailures,
    "isLocked",
    ()=>isLocked,
    "recordFailure",
    ()=>recordFailure
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const keyOf = (email)=>`pw:${(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(email.trim().toLowerCase()).digest('hex')}`;
async function isLocked(email) {
    const r = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('SELECT "count", "lastRequest" FROM "rateLimit" WHERE "key" = $1', [
        keyOf(email)
    ]);
    const row = r.rows[0];
    return !!row && row.count >= MAX_FAILURES && Date.now() - Number(row.lastRequest) < WINDOW_MS;
}
async function recordFailure(email) {
    const now = Date.now();
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query(`INSERT INTO "rateLimit" ("key", "count", "lastRequest") VALUES ($1, 1, $2)
     ON CONFLICT ("key") DO UPDATE SET
       "count" = CASE WHEN $2 - "rateLimit"."lastRequest" > $3 THEN 1 ELSE "rateLimit"."count" + 1 END,
       "lastRequest" = $2`, [
        keyOf(email),
        now,
        WINDOW_MS
    ]);
}
async function clearFailures(email) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('DELETE FROM "rateLimit" WHERE "key" = $1', [
        keyOf(email)
    ]);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/mapping.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Pure mapping between the design's vocabulary (DESIGN.md) and the real service layer of @evisa/db.
 * No I/O and no imports of server code, so it is unit-tested directly. `lib/services.ts` uses it.
 */ __turbopack_context__.s([
    "FEE_LINES",
    ()=>FEE_LINES,
    "NEUTRAL_FILE_NAME",
    ()=>NEUTRAL_FILE_NAME,
    "REFUND_REASONS",
    ()=>REFUND_REASONS,
    "REPORT_KINDS",
    ()=>REPORT_KINDS,
    "STATUSES",
    ()=>STATUSES,
    "assistRows",
    ()=>assistRows,
    "groupByOrder",
    ()=>groupByOrder,
    "hasAnyFilter",
    ()=>hasAnyFilter,
    "isRefundReason",
    ()=>isRefundReason,
    "isReportKind",
    ()=>isReportKind,
    "isUuid",
    ()=>isUuid,
    "neutralFileName",
    ()=>neutralFileName,
    "nextCopyRow",
    ()=>nextCopyRow,
    "parseQueueFilters",
    ()=>parseQueueFilters,
    "queueQueryString",
    ()=>queueQueryString,
    "refundReasonKeyOf",
    ()=>refundReasonKeyOf,
    "reportKindKeyOf",
    ()=>reportKindKeyOf,
    "toFilingData",
    ()=>toFilingData
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/format.ts [app-rsc] (ecmascript)");
;
const STATUSES = [
    'draft',
    'needs_info',
    'ready_to_submit',
    'submitted',
    'approved',
    'rejected'
];
const one = (v)=>Array.isArray(v) ? v[0] : v;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (s)=>!!s && UUID.test(s);
function parseQueueFilters(raw, offeredCodes) {
    const status = one(raw.status);
    const country = one(raw.country)?.toUpperCase();
    const agent = one(raw.agent);
    const arrival = one(raw.arrival);
    const due = one(raw.due);
    const page = Number.parseInt(one(raw.page) ?? '1', 10);
    return {
        status: STATUSES.includes(status) ? status : undefined,
        country: country && offeredCodes.includes(country) ? country : undefined,
        agent: agent === 'me' || agent === 'unassigned' || isUuid(agent) ? agent : undefined,
        arrival: arrival === '7d' || arrival === '30d' ? arrival : undefined,
        due: due === 'overdue' || due === 'today' ? due : undefined,
        q: one(raw.q)?.trim() || undefined,
        sort: one(raw.sort) === 'arrival' ? 'arrival' : 'fileBy',
        dir: one(raw.dir) === 'desc' ? 'desc' : 'asc',
        page: Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1
    };
}
function queueQueryString(f, opts = {}) {
    const p = new URLSearchParams();
    if (f.status) p.set('status', f.status);
    if (f.country) p.set('country', f.country);
    if (f.agent) p.set('agent', f.agent);
    if (f.arrival) p.set('arrival', f.arrival);
    if (f.due) p.set('due', f.due);
    if (f.q && opts.includeQ !== false) p.set('q', f.q);
    if (f.sort && f.sort !== 'fileBy') p.set('sort', f.sort);
    if (f.dir && f.dir !== 'asc') p.set('dir', f.dir);
    if (f.page && f.page > 1) p.set('page', String(f.page));
    const s = p.toString();
    return s ? `?${s}` : '';
}
const hasAnyFilter = (f)=>!!(f.status || f.country || f.agent || f.arrival || f.due || f.q);
function groupByOrder(rows) {
    const groups = new Map();
    for (const r of rows){
        const g = groups.get(r.orderId) ?? {
            orderId: r.orderId,
            orderNo: r.orderNo,
            rows: []
        };
        g.rows.push(r);
        groups.set(r.orderId, g);
    }
    for (const g of groups.values())g.rows.sort((a, b)=>Number(b.isLead) - Number(a.isLead) || (a.surname ?? '').localeCompare(b.surname ?? '') || a.position - b.position);
    return [
        ...groups.values()
    ];
}
const REFUND_REASONS = {
    refused: 'gov_refusal',
    ourError: 'our_error',
    cancelled: 'cancel_before_filing',
    duplicate: 'duplicate',
    feeChanged: 'gov_fee_change',
    other: 'goodwill'
};
const isRefundReason = (s)=>s in REFUND_REASONS;
const refundReasonKeyOf = (code)=>Object.entries(REFUND_REASONS).find(([, v])=>v === code)?.[0] ?? 'other';
const REPORT_KINDS = {
    new: 'new_field',
    gone: 'field_gone',
    renamed: 'field_renamed',
    format: 'options_or_format',
    step: 'new_step',
    other: 'other'
};
const isReportKind = (s)=>s in REPORT_KINDS;
const reportKindKeyOf = (code)=>Object.entries(REPORT_KINDS).find(([, v])=>v === code)?.[0] ?? 'other';
const FEE_LINES = {
    gov: 'government_fee',
    service: 'service_fee'
};
function toFilingData(input) {
    const sent = input.config.documents.filter((d)=>d.sentToGovernment).map((d)=>d.kind);
    const documents = [];
    input.travelers.forEach((tr, index)=>{
        for (const kind of sent){
            // The prepared (derived) version when there is one, otherwise the traveler's upload.
            const live = tr.documents.filter((d)=>d.kind === kind && !d.superseded && !d.deleted);
            const doc = live.find((d)=>d.source === 'derived') ?? live.find((d)=>d.source === 'traveler');
            if (doc) documents.push({
                travelerRef: tr.applicationId,
                kind,
                fileName: neutralFileName(input.orderNo, kind, index + 1, doc.mime),
                documentId: doc.documentId
            });
        }
    });
    return {
        trip: input.tripAnswers,
        travelers: input.travelers.map((tr, index)=>({
                ref: tr.applicationId,
                role: input.unit === 'group' ? 'member' : input.unit === 'family' && index > 0 ? 'beneficiary' : 'applicant',
                answers: tr.answers
            })),
        documents,
        agencyMailbox: input.agencyMailbox || null
    };
}
function neutralFileName(orderNo, kind, n, mime) {
    return `${orderNo}-${kind.replace(/[^A-Za-z]/g, '')}-${n}.${(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["extensionOf"])(mime)}`;
}
const NEUTRAL_FILE_NAME = /^DV-\d{5,}-[A-Za-z]{1,30}-\d{1,3}\.[a-z0-9]{2,5}$/;
function assistRows(sheet) {
    const rows = [];
    sheet.pages.forEach((page, pageIndex)=>{
        page.sections.forEach((section, sectionIndex)=>{
            section.entries.forEach((e, entryIndex)=>{
                const state = e.problem ? 'problem' : e.empty ? e.required ? 'missing' : 'blank' : 'value';
                rows.push({
                    id: `p${pageIndex}s${sectionIndex}e${entryIndex}`,
                    pageIndex,
                    officialName: e.officialName,
                    value: state === 'value' ? e.value : '',
                    state,
                    transform: e.transform,
                    again: !!e.again,
                    optionText: e.optionText && e.optionText !== e.value ? e.optionText : null
                });
            });
        });
    });
    return rows;
}
function nextCopyRow(rows, currentId) {
    const i = rows.findIndex((r)=>r.id === currentId);
    for(let j = i + 1; j < rows.length; j++)if (rows[j].state === 'value') return rows[j];
    return null;
}
}),
"[project]/apps/backoffice/lib/services.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * The ONLY file in this app that imports `@evisa/db` (DESIGN.md section 12). Server only.
 *
 * It binds the one `Db` of the process, turns thrown `ServiceError`s into typed results, and adapts the
 * names the design expected to the real service layer:
 *
 *   design                         real (@evisa/db)
 *   queueQuery                     queryQueue (25 orders per page are cut here: the service pages by row)
 *   transition(markReady)          markReady            transition(markSubmitted)   markSubmitted
 *   resolveFormReport, listOpen…   resolveFormReport, listFormReports
 *   registerDocument(bytes, name)  registerDocument({ content, mime, kind })  (no file-name column)
 *   recordRefund(gatewayRef)       recordRefund({ providerRef })
 *
 * Gaps are listed in docs/squads/back-office/ASSUMPTIONS.md.
 */ __turbopack_context__.s([
    "QUEUE_ORDERS_PER_PAGE",
    ()=>QUEUE_ORDERS_PER_PAGE,
    "activity",
    ()=>activity,
    "applicationDetail",
    ()=>applicationDetail,
    "assignToStaff",
    ()=>assignToStaff,
    "closeDb",
    ()=>closeDb,
    "closeFormReport",
    ()=>closeFormReport,
    "countryStates",
    ()=>countryStates,
    "createStaffRow",
    ()=>createStaffRow,
    "db",
    ()=>db,
    "documentLink",
    ()=>documentLink,
    "filingView",
    ()=>filingView,
    "findStaffByEmail",
    ()=>findStaffByEmail,
    "infoRequestPreview",
    ()=>infoRequestPreview,
    "logStaffAdminEvent",
    ()=>logStaffAdminEvent,
    "markApplicationReady",
    ()=>markApplicationReady,
    "openFormReports",
    ()=>openFormReports,
    "orderMoney",
    ()=>orderMoney,
    "orderOverview",
    ()=>orderOverview,
    "overrideFailedCheck",
    ()=>overrideFailedCheck,
    "queueEverything",
    ()=>queueEverything,
    "queuePage",
    ()=>queuePage,
    "readSignedFile",
    ()=>readSignedFile,
    "rerunChecks",
    ()=>rerunChecks,
    "saveDecision",
    ()=>saveDecision,
    "saveGovFeePayment",
    ()=>saveGovFeePayment,
    "saveReference",
    ()=>saveReference,
    "saveRefund",
    ()=>saveRefund,
    "sendFormReport",
    ()=>sendFormReport,
    "sendInfoRequest",
    ()=>sendInfoRequest,
    "staffList",
    ()=>staffList,
    "storeStaffFile",
    ()=>storeStaffFile,
    "submitFiling",
    ()=>submitFiling,
    "switchCountry",
    ()=>switchCountry,
    "tickStep",
    ()=>tickStep
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/backoffice.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/orders.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/admin.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$payments$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/payments.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/documents.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__schema__$2e$staff$3e$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript) <export * as schema .staff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__schema__$2e$activityLog$3e$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript) <export * as schema .activityLog>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/countries.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/mapping.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const g = globalThis;
function db() {
    return g.__boDb ??= (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createDbFromEnv"])({
        countries: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveCountry"],
        fileBaseUrl: `${__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].backofficeUrl}/files`,
        env: {
            ...process.env,
            DATABASE_URL: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].databaseUrl,
            FILE_STORE_DIR: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].fileStoreDir
        }
    });
}
const run = (call)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["attempt"])(()=>call(db()));
/** For reads whose refusal is a page-level state: throws the `ServiceError` (pages map `not_found` to the 404 page). */ const must = (call)=>call(db());
;
async function findStaffByEmail(email) {
    const rows = await db().orm.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__schema__$2e$staff$3e$__["schema"].staff);
    const row = rows.find((s)=>s.email.toLowerCase() === email.trim().toLowerCase());
    return row ? {
        id: row.id,
        email: row.email,
        displayName: row.displayName,
        role: row.role,
        active: row.active
    } : null;
}
function createStaffRow(input) {
    return run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createStaff"])(d, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SYSTEM_ACTOR"])('backoffice-invite'), input));
}
const closeDb = async ()=>{
    await g.__boDb?.close();
    g.__boDb = undefined;
};
const QUEUE_ORDERS_PER_PAGE = 25;
/** The service pages by application row. Rows are fetched up to this cap and cut into pages of orders here. */ const QUEUE_ROW_CAP = 200;
async function queuePage(actor, f, term) {
    const result = await must((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryQueue"])(d, actor, {
            status: f.status,
            country: f.country,
            agent: f.agent,
            arrival: f.arrival,
            due: f.due,
            term: term || undefined,
            sort: f.sort,
            dir: f.dir,
            page: 1,
            pageSize: QUEUE_ROW_CAP
        }));
    const orderIds = [];
    for (const r of result.rows)if (!orderIds.includes(r.orderId)) orderIds.push(r.orderId);
    const start = (f.page - 1) * QUEUE_ORDERS_PER_PAGE;
    const pageIds = new Set(orderIds.slice(start, start + QUEUE_ORDERS_PER_PAGE));
    return {
        result,
        rows: result.rows.filter((r)=>pageIds.has(r.orderId)),
        totalOrders: result.totalOrders,
        from: pageIds.size ? start + 1 : 0,
        to: start + pageIds.size,
        hasNext: start + QUEUE_ORDERS_PER_PAGE < Math.max(orderIds.length, result.totalOrders),
        capped: result.total > result.rows.length
    };
}
const queueEverything = (actor)=>must((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryQueue"])(d, actor, {
            page: 1,
            pageSize: QUEUE_ROW_CAP
        }));
const staffList = (actor)=>must((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["listStaff"])(d, actor));
const orderOverview = (actor, orderNo)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getOrderOverview"])(d, actor, {
            orderNo
        }));
const applicationDetail = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getApplicationDetail"])(d, actor, {
            ...input,
            purpose: 'detail_view'
        }));
const filingView = (actor, filingId)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getFiling"])(d, actor, {
            filingId,
            purpose: 'assist_view'
        }));
const activity = (actor, input)=>must((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["listActivity"])(d, actor, input));
const orderMoney = (actor, orderNo)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$payments$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getOrderMoney"])(d, actor, {
            orderNo
        }));
const openFormReports = (actor, countryCode)=>must((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["listFormReports"])(d, actor, {
            countryCode
        }));
const countryStates = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["getCountryStates"])(db());
const assignToStaff = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assignOrder"])(d, actor, input));
const rerunChecks = (actor, applicationId)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecks"])(d, actor, {
            applicationId,
            trigger: 'staff'
        }));
const overrideFailedCheck = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["overrideCheck"])(d, actor, input));
const markApplicationReady = (actor, applicationId)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["markReady"])(d, actor, {
            applicationId
        }));
const documentLink = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["issueDocumentLink"])(d, actor, input));
const infoRequestPreview = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["previewInfoRequest"])(d, actor, input));
const sendInfoRequest = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requestInfo"])(d, actor, input));
const tickStep = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["tickFilingStep"])(d, actor, input));
const saveReference = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setGovernmentReference"])(d, actor, input));
const saveGovFeePayment = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["recordGovFeePayment"])(d, actor, input));
const submitFiling = (actor, filingId)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["markSubmitted"])(d, actor, {
            filingId
        }));
const storeStaffFile = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerDocument"])(d, actor, {
            ...input,
            source: 'government'
        }));
const saveDecision = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["recordDecision"])(d, actor, {
            applicationId: input.applicationId,
            outcome: input.outcome,
            govReference: input.reference,
            decisionDate: input.decisionDate,
            documentId: input.documentId
        }));
const sendFormReport = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["reportFormChanged"])(d, actor, {
            filingId: input.filingId,
            countryCode: input.countryCode,
            portalPage: input.portalPage,
            changeKind: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["REPORT_KINDS"][input.kind],
            description: input.description,
            canFinishByHand: input.canFinishByHand
        }));
const closeFormReport = (actor, formReportId)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveFormReport"])(d, actor, {
            formReportId
        }));
const switchCountry = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setCountryState"])(d, actor, input));
const saveRefund = (actor, input)=>run((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$payments$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["recordRefund"])(d, actor, {
            orderId: input.orderId,
            travelerRef: input.travelerRef,
            line: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["FEE_LINES"][input.line],
            amountMinor: input.amountMinor,
            reasonCode: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["REFUND_REASONS"][input.reason],
            note: input.note,
            providerRef: input.gatewayRef,
            refundedOn: input.refundedOn
        }));
const readSignedFile = (token)=>db().fileStore.readSigned(token);
async function logStaffAdminEvent(action, staffId) {
    await db().orm.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__schema__$2e$activityLog$3e$__["schema"].activityLog).values({
        actorKind: 'system',
        actorId: 'backoffice-cli',
        action,
        meta: {
            staffId
        }
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/session.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * Who is asking. `requireStaff()` is the one helper that builds the service-layer actor
 * `{ kind: 'staff', id, role, mfaVerifiedAt }` (DESIGN.md 1.2). A session without a verified authenticator
 * code, or without finished enrolment, never reaches an app route.
 */ __turbopack_context__.s([
    "STEP_UP_SECONDS",
    ()=>STEP_UP_SECONDS,
    "getSessionState",
    ()=>getSessionState,
    "markSessionVerified",
    ()=>markSessionVerified,
    "requireAdmin",
    ()=>requireAdmin,
    "requireStaff",
    ()=>requireStaff,
    "safeNext",
    ()=>safeNext
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/headers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/services.ts [app-rsc] (ecmascript) <locals>");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const STEP_UP_SECONDS = 15 * 60;
const getSessionState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cache"])(async ()=>{
    const session = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.getSession({
        headers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["headers"])()
    }).catch(()=>null);
    if (!session) return {
        state: 'none'
    };
    const { user, session: s } = session;
    const created = new Date(s.createdAt).getTime();
    if (Date.now() - created > __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SESSION_ABSOLUTE_SECONDS"] * 1000) {
        // 8 hours absolute: the row is removed so the cookie is worthless everywhere.
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('DELETE FROM "session" WHERE "id" = $1', [
            s.id
        ]).catch(()=>undefined);
        return {
            state: 'none'
        };
    }
    const mfaVerifiedAt = s.mfaVerifiedAt ? new Date(s.mfaVerifiedAt) : null;
    if (!user.twoFactorEnabled || !mfaVerifiedAt || !user.enrolledAt) return {
        state: 'enrol',
        userId: user.id,
        email: user.email,
        twoFactorEnabled: !!user.twoFactorEnabled && !!mfaVerifiedAt
    };
    const staff = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["findStaffByEmail"])(user.email);
    if (!staff || !staff.active) return {
        state: 'no_staff'
    };
    const actor = {
        kind: 'staff',
        id: staff.id,
        role: staff.role,
        mfaVerifiedAt
    };
    return {
        state: 'ok',
        staff,
        actor,
        sessionId: s.id,
        userId: user.id,
        email: user.email,
        mfaFresh: Date.now() - mfaVerifiedAt.getTime() <= STEP_UP_SECONDS * 1000
    };
});
const safeNext = (path)=>{
    if (!path || !/^\/[A-Za-z0-9/_\-[\]]*$/.test(path) || path.startsWith('//')) return '/applications';
    return path;
};
async function requireStaff(nextPath) {
    const s = await getSessionState();
    if (s.state === 'ok') return s;
    if (s.state === 'enrol') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/enrol');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(nextPath ? `/sign-in?next=${encodeURIComponent(safeNext(nextPath))}` : '/sign-in');
}
async function requireAdmin(nextPath) {
    const s = await requireStaff(nextPath);
    if (s.staff.role !== 'admin') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["forbidden"])();
    return s;
}
async function markSessionVerified(sessionId) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('UPDATE "session" SET "mfaVerifiedAt" = now() WHERE "id" = $1', [
        sessionId
    ]);
}
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/staff-admin.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * Staff administration without a staff screen (release 1): used by the CLI commands in `scripts/`.
 * Accounts are created by invite only. There is no public sign-up route in this app.
 */ __turbopack_context__.s([
    "inviteStaff",
    ()=>inviteStaff,
    "resetSecondFactor",
    ()=>resetSecondFactor,
    "tokenState",
    ()=>tokenState
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/services.ts [app-rsc] (ecmascript) <locals>");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
async function inviteStaff(input) {
    const email = input.email.trim().toLowerCase();
    if (!EMAIL.test(email)) throw new Error('That is not an email address.');
    if (input.role !== 'agent' && input.role !== 'admin') throw new Error('Role must be agent or admin.');
    const ctx = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].$context;
    let found = await ctx.internalAdapter.findUserByEmail(email);
    if (!found) {
        // The account starts with a random password nobody knows; the invite link sets the real one.
        await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.signUpEmail({
            body: {
                email,
                password: (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(36).toString('base64url'),
                name: input.name?.trim() || email.split('@')[0] || 'Staff'
            }
        });
        found = await ctx.internalAdapter.findUserByEmail(email);
    }
    if (!found) throw new Error('The sign-in account could not be created.');
    let staff = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["findStaffByEmail"])(email);
    let createdStaff = false;
    let note;
    if (!staff) {
        const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createStaffRow"])({
            email,
            displayName: input.name?.trim() || found.user.name,
            role: input.role,
            id: found.user.id
        });
        if (!r.ok) throw new Error(`The staff row could not be created (${r.code}).`);
        createdStaff = true;
        staff = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["findStaffByEmail"])(email);
    } else if (staff.role !== input.role) {
        note = `A staff row for this email already exists with the role "${staff.role}". The invite does not change it.`;
    }
    if (!staff) throw new Error('The staff row could not be read back.');
    const token = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(24).toString('base64url');
    const expiresAt = new Date(Date.now() + __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["INVITE_SECONDS"] * 1000);
    // Same record the library's own password-reset link uses, with the invite's longer life. Single use.
    await ctx.internalAdapter.createVerificationValue({
        value: found.user.id,
        identifier: `reset-password:${token}`,
        expiresAt
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logStaffAdminEvent"])('staff.invited', staff.id);
    return {
        url: `${__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].backofficeUrl}/invite/${token}`,
        email,
        role: staff.role,
        staffId: staff.id,
        createdStaff,
        note,
        expiresAt
    };
}
async function resetSecondFactor(emailRaw) {
    const email = emailRaw.trim().toLowerCase();
    const ctx = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].$context;
    const found = await ctx.internalAdapter.findUserByEmail(email);
    if (!found) return {
        email,
        found: false
    };
    const id = found.user.id;
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('DELETE FROM "twoFactor" WHERE "userId" = $1', [
        id
    ]);
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('UPDATE "user" SET "twoFactorEnabled" = false, "enrolledAt" = NULL WHERE "id" = $1', [
        id
    ]);
    await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('DELETE FROM "session" WHERE "userId" = $1', [
        id
    ]);
    const staff = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["findStaffByEmail"])(email);
    if (staff) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logStaffAdminEvent"])('staff.mfa_reset', staff.id);
    return {
        email,
        found: true
    };
}
async function tokenState(token) {
    if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return {
        valid: false
    };
    const r = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('SELECT "value", "expiresAt" FROM "verification" WHERE "identifier" = $1', [
        `reset-password:${token}`
    ]);
    const row = r.rows[0];
    if (!row || new Date(row.expiresAt).getTime() < Date.now()) return {
        valid: false
    };
    const u = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('SELECT "email" FROM "user" WHERE "id" = $1', [
        row.value
    ]);
    const email = u.rows[0]?.email;
    if (!email) return {
        valid: false
    };
    const staff = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["findStaffByEmail"])(email);
    return {
        valid: true,
        email,
        role: staff?.role ?? null
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/staff-mail.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * The one staff email: the password-reset link. Plain text, sent through the `Mailer` interface of
 * @evisa/emails from this app (it is not one of the traveler emails). No traveler data is involved.
 */ __turbopack_context__.s([
    "installResetSender",
    ()=>installResetSender
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/emails/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$mailer$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/mailer.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
let mailer = null;
const esc = (s)=>s.replace(/[&<>"]/g, (c)=>({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;'
        })[c] ?? c);
function installResetSender() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setResetSender"])(async ({ email, url })=>{
        // The dev transports refuse to run outside development and tests; a provider transport does not exist yet.
        mailer ??= (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$mailer$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createMailer"])({
            ...process.env,
            MAIL_OUTBOX_DIR: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].mailOutboxDir
        });
        const text = [
            'Someone asked to reset the password of your back office account.',
            '',
            `Choose a new password here (the link works for 30 minutes, once): ${url}`,
            '',
            'If this was not you, ignore this email. Your password stays as it is.',
            'You still need your authenticator code to sign in.'
        ].join('\n');
        await mailer.send({
            to: email,
            from: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].mailFrom,
            subject: 'Reset your back office password',
            text,
            html: `<pre>${esc(text)}</pre>`
        });
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/packages/core/src/checks.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Check functions. Shared by the browser preview and the server run stored in check_runs / check_results.
 * Every function returns `CheckResult[]`; `detail` holds codes and dates derived from rules, never an answer value.
 */ __turbopack_context__.s([
    "checkDocuments",
    ()=>checkDocuments,
    "checkMrzAgainstAnswers",
    ()=>checkMrzAgainstAnswers,
    "failures",
    ()=>failures,
    "runApplicationChecks",
    ()=>runApplicationChecks
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$mrz$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/mrz.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/rules.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/types.ts [app-rsc] (ecmascript)");
;
;
;
;
const norm = (s)=>String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/** Fields a passport MRZ can confirm, with how to read them from the MRZ. */ const MRZ_FIELDS = [
    {
        key: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].surname,
        from: (m)=>m.surname,
        compare: 'name'
    },
    {
        key: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].givenNames,
        from: (m)=>m.givenNames,
        compare: 'name'
    },
    {
        key: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportNumber,
        from: (m)=>m.passportNumber
    },
    {
        key: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].dateOfBirth,
        from: (m)=>m.dateOfBirth
    },
    {
        key: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportExpiry,
        from: (m)=>m.expiryDate
    },
    {
        key: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].nationality,
        from: (m)=>m.nationality
    }
];
function checkMrzAgainstAnswers(answers, mrzLines, opts = {}) {
    const present = MRZ_FIELDS.filter((f)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isEmpty"])(answers[f.key]));
    const parsed = mrzLines ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$mrz$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseMrzTd3"])(mrzLines, opts) : null;
    if (!parsed || !parsed.ok || !parsed.mrz.valid) {
        const detail = !mrzLines ? 'typed_by_traveler' : 'mrz_unreadable';
        return present.map((f)=>({
                fieldKey: f.key,
                rule: 'mrzMatch',
                result: 'unverified',
                detail
            }));
    }
    const mrz = parsed.mrz;
    return present.map((f)=>{
        const expected = f.from(mrz);
        const typed = answers[f.key];
        // The MRZ truncates long names, so a typed name may be longer than the MRZ's.
        const same = expected !== null && (f.compare === 'name' ? norm(typed) === norm(expected) || norm(expected).length >= 20 && norm(typed).startsWith(norm(expected)) : norm(typed) === norm(expected));
        return {
            fieldKey: f.key,
            rule: 'mrzMatch',
            result: same ? 'pass' : 'fail',
            detail: same ? 'matches_passport' : 'differs_from_passport'
        };
    });
}
function checkDocuments(config, documents) {
    const out = [];
    for (const spec of config.documents){
        const have = documents.filter((d)=>d.kind === spec.kind);
        if (have.length === 0) {
            if (spec.required) out.push({
                fieldKey: `document.${spec.kind}`,
                rule: 'documentRequired',
                result: 'fail',
                detail: 'missing'
            });
            continue;
        }
        // Content (photo quality, legibility) is confirmed by the agent; presence is all code can assert.
        for (const d of have)out.push({
            documentId: d.id,
            rule: 'documentPresent',
            result: 'unverified',
            detail: 'uploaded_not_reviewed'
        });
    }
    return out;
}
function runApplicationChecks(input) {
    const { config, travelerAnswers, today } = input;
    const tripAnswers = input.tripAnswers ?? {};
    const ctx = {
        today,
        arrivalDate: input.arrivalDate,
        exitDate: input.exitDate,
        answers: travelerAnswers,
        tripAnswers
    };
    const validator = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["compileValidator"])(config.fields);
    const out = [];
    for (const field of config.fields){
        const fieldCtx = field.level === 'trip' ? {
            ...ctx,
            answers: tripAnswers,
            tripAnswers
        } : ctx;
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isFieldActive"])(field, fieldCtx)) continue;
        const value = field.level === 'trip' ? tripAnswers[field.key] : travelerAnswers[field.key];
        const issues = validator.validateField(field.key, value, fieldCtx);
        if (issues.length === 0) {
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isEmpty"])(value)) out.push({
                fieldKey: field.key,
                rule: 'fieldRules',
                result: 'pass',
                detail: 'ok'
            });
            continue;
        }
        for (const i of issues)out.push({
            fieldKey: field.key,
            rule: i.rule,
            result: i.rule === 'unknownRule' ? 'unverified' : 'fail',
            detail: i.code
        });
    }
    const expiry = travelerAnswers[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportExpiry];
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(expiry) && input.arrivalDate) {
        const v = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkPassportValidity"])(config.timing, {
            passportExpiry: expiry,
            arrivalDate: input.arrivalDate,
            exitDate: input.exitDate
        });
        out.push({
            fieldKey: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportExpiry,
            rule: 'passportValidity',
            result: v.ok ? 'pass' : v.reason === 'exit_date_missing' ? 'unverified' : 'fail',
            detail: v.ok ? `valid_until_required:${v.requiredUntil}` : `${v.reason}:required_until:${v.requiredUntil}`
        });
    }
    if (input.arrivalDate) {
        const w = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkApplyWindow"])(config.timing, input.arrivalDate, today);
        out.push({
            fieldKey: 'arrivalDate',
            rule: 'applyWindow',
            // Too early is not the traveler's mistake: the agent waits for the window to open.
            result: w.state === 'open' ? 'pass' : w.state === 'too_early' ? 'unverified' : 'fail',
            detail: `${w.state}:earliest:${w.earliestApplyDate}:last_safe:${w.lastSafeApplyDate}`
        });
    }
    const mrz = travelerAnswers[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportMrz];
    out.push(...checkMrzAgainstAnswers(travelerAnswers, typeof mrz === 'string' ? mrz : null, {
        currentYear: Number(today.slice(0, 4))
    }));
    out.push(...checkDocuments(config, input.documents ?? []));
    return out;
}
const failures = (results)=>results.filter((r)=>r.result === 'fail');
}),
"[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CryptoError",
    ()=>CryptoError,
    "LocalKeyWrapper",
    ()=>LocalKeyWrapper,
    "blindIndex",
    ()=>blindIndex,
    "decryptBytes",
    ()=>decryptBytes,
    "decryptJson",
    ()=>decryptJson,
    "encryptBytes",
    ()=>encryptBytes,
    "encryptJson",
    ()=>encryptJson,
    "generateDataKey",
    ()=>generateDataKey,
    "hmacSha256",
    ()=>hmacSha256,
    "keyFromBase64",
    ()=>keyFromBase64,
    "normalizePassportNumber",
    ()=>normalizePassportNumber,
    "safeEqual",
    ()=>safeEqual,
    "sha256Hex",
    ()=>sha256Hex
]);
/**
 * Server-only crypto helpers (node:crypto). Import from `@evisa/core/server`, never from client code.
 *
 * Envelope encryption for answers: each order has its own 32-byte data key; the data key is stored wrapped
 * by a master key. `KeyWrapper` is the seam where a managed KMS replaces the local master key.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
const VERSION = 1;
const IV_LEN = 12;
const TAG_LEN = 16;
class CryptoError extends Error {
    code;
    constructor(code){
        super(code), this.code = code;
        this.name = 'CryptoError';
    }
}
function keyFromBase64(b64) {
    const key = Buffer.from(b64 ?? '', 'base64');
    if (key.length !== 32) throw new CryptoError('bad_key');
    return key;
}
const generateDataKey = ()=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(32);
function encryptBytes(key, plaintext, aad) {
    if (key.length !== 32) throw new CryptoError('bad_key');
    const iv = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(IV_LEN);
    const cipher = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createCipheriv"])('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from(aad, 'utf8'));
    const ct = Buffer.concat([
        cipher.update(plaintext),
        cipher.final()
    ]);
    return Buffer.concat([
        Buffer.from([
            VERSION
        ]),
        iv,
        cipher.getAuthTag(),
        ct
    ]);
}
function decryptBytes(key, blob, aad) {
    if (key.length !== 32) throw new CryptoError('bad_key');
    const buf = Buffer.from(blob);
    if (buf.length < 1 + IV_LEN + TAG_LEN || buf[0] !== VERSION) throw new CryptoError('bad_format');
    const iv = buf.subarray(1, 1 + IV_LEN);
    const tag = buf.subarray(1 + IV_LEN, 1 + IV_LEN + TAG_LEN);
    const decipher = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createDecipheriv"])('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.from(aad, 'utf8'));
    decipher.setAuthTag(tag);
    try {
        return Buffer.concat([
            decipher.update(buf.subarray(1 + IV_LEN + TAG_LEN)),
            decipher.final()
        ]);
    } catch  {
        throw new CryptoError('decrypt_failed');
    }
}
const encryptJson = (key, value, aad)=>encryptBytes(key, Buffer.from(JSON.stringify(value), 'utf8'), aad);
function decryptJson(key, blob, aad) {
    return JSON.parse(decryptBytes(key, blob, aad).toString('utf8'));
}
class LocalKeyWrapper {
    #master;
    constructor(masterKey){
        if (masterKey.length !== 32) throw new CryptoError('bad_key');
        this.#master = Buffer.from(masterKey);
    }
    static fromBase64(b64) {
        return new LocalKeyWrapper(keyFromBase64(b64));
    }
    async wrap(dataKey, context) {
        return encryptBytes(this.#master, dataKey, `dek:${context}`);
    }
    async unwrap(wrapped, context) {
        return decryptBytes(this.#master, wrapped, `dek:${context}`);
    }
}
const normalizePassportNumber = (s)=>s.toUpperCase().replace(/[^A-Z0-9]/g, '');
function blindIndex(hmacKey, passportNumber) {
    if (hmacKey.length < 32) throw new CryptoError('bad_key');
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHmac"])('sha256', hmacKey).update('passport:v1:').update(normalizePassportNumber(passportNumber)).digest('hex');
}
const sha256Hex = (bytes)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(bytes).digest('hex');
function hmacSha256(key, data) {
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHmac"])('sha256', key).update(data).digest();
}
function safeEqual(a, b) {
    return a.length === b.length && (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["timingSafeEqual"])(a, b);
}
}),
"[project]/packages/core/src/deadline.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Filing deadline: the earlier of
 *  - our promise: `filingPromiseHours` working hours after payment (Sunday to Thursday, start to cutoff,
 *    Asia/Jerusalem by default from POLICY.workWeek); this clock pauses while an application is in needs_info;
 *  - the country's last safe apply date (cutoff hour on that date, moved back to a working day); never pauses.
 */ __turbopack_context__.s([
    "DEFAULT_WORK_WEEK",
    ()=>DEFAULT_WORK_WEEK,
    "computeFilingDeadline",
    ()=>computeFilingDeadline,
    "hardDeadline",
    ()=>hardDeadline,
    "pausePromise",
    ()=>pausePromise,
    "promiseDeadline",
    ()=>promiseDeadline,
    "promiseDeadlineWithPauses",
    ()=>promiseDeadlineWithPauses,
    "resumePromise",
    ()=>resumePromise
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/worktime.ts [app-rsc] (ecmascript)");
;
;
;
const DEFAULT_WORK_WEEK = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].workWeek;
const HOUR = 3_600_000;
const earlier = (promise, hard)=>promise.getTime() <= hard.getTime() ? {
        filingDeadlineAt: promise,
        binding: 'promise'
    } : {
        filingDeadlineAt: hard,
        binding: 'country'
    };
function promiseDeadline(paidAt, filingPromiseHours, week = DEFAULT_WORK_WEEK) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addWorkingMs"])(paidAt, filingPromiseHours * HOUR, week);
}
function hardDeadline(timing, arrivalDate, week = DEFAULT_WORK_WEEK) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cutoffOnOrBefore"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lastSafeApplyDate"])(timing, arrivalDate), week);
}
function computeFilingDeadline(input) {
    const week = input.workWeek ?? DEFAULT_WORK_WEEK;
    const promiseDeadlineAt = promiseDeadline(input.paidAt, input.timing.filingPromiseHours, week);
    const hardDeadlineAt = hardDeadline(input.timing, input.arrivalDate, week);
    return {
        promiseDeadlineAt,
        hardDeadlineAt,
        ...earlier(promiseDeadlineAt, hardDeadlineAt)
    };
}
function pausePromise(input) {
    const week = input.workWeek ?? DEFAULT_WORK_WEEK;
    return {
        remainingMs: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["workingMsBetween"])(input.now, input.promiseDeadlineAt, week),
        filingDeadlineAt: input.hardDeadlineAt
    };
}
function resumePromise(input) {
    const week = input.workWeek ?? DEFAULT_WORK_WEEK;
    const promiseDeadlineAt = input.remainingMs > 0 ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addWorkingMs"])(input.now, input.remainingMs, week) : input.previousPromiseDeadlineAt;
    return {
        promiseDeadlineAt,
        hardDeadlineAt: input.hardDeadlineAt,
        ...earlier(promiseDeadlineAt, input.hardDeadlineAt)
    };
}
function promiseDeadlineWithPauses(paidAt, filingPromiseHours, pauses, week = DEFAULT_WORK_WEEK) {
    let deadline = promiseDeadline(paidAt, filingPromiseHours, week);
    for (const p of [
        ...pauses
    ].sort((a, b)=>a.from.getTime() - b.from.getTime())){
        const remaining = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["workingMsBetween"])(p.from, deadline, week);
        if (p.to === null) return null;
        if (remaining > 0) deadline = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addWorkingMs"])(p.to, remaining, week);
    }
    return deadline;
}
}),
"[project]/packages/core/src/fees.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Fee quote. Produces one line per traveler per fee type; the two fee types are never merged into one line.
 * The government fee is priced in the government's own currency and converted to ILS with a supplied
 * exchange-rate snapshot (no margin). All amounts are integer minor units.
 */ __turbopack_context__.s([
    "QuoteError",
    ()=>QuoteError,
    "convertToIls",
    ()=>convertToIls,
    "currencyExponent",
    ()=>currencyExponent,
    "quoteOrder",
    ()=>quoteOrder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/filing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
;
;
class QuoteError extends Error {
    code;
    constructor(code, detail){
        super(detail ? `${code}: ${detail}` : code), this.code = code;
        this.name = 'QuoteError';
    }
}
const ZERO_DECIMALS = new Set([
    'BIF',
    'CLP',
    'DJF',
    'GNF',
    'ISK',
    'JPY',
    'KMF',
    'KRW',
    'PYG',
    'RWF',
    'UGX',
    'VND',
    'VUV',
    'XAF',
    'XOF',
    'XPF'
]);
const THREE_DECIMALS = new Set([
    'BHD',
    'IQD',
    'JOD',
    'KWD',
    'LYD',
    'OMR',
    'TND'
]);
function currencyExponent(currency) {
    return ZERO_DECIMALS.has(currency) ? 0 : THREE_DECIMALS.has(currency) ? 3 : 2;
}
function convertToIls(amountMinor, currency, rates) {
    if (!Number.isInteger(amountMinor) || amountMinor < 0) throw new RangeError('amountMinor must be a non-negative integer');
    if (currency === 'ILS') return {
        amountMinor,
        rate: null
    };
    if (amountMinor === 0) return {
        amountMinor: 0,
        rate: null
    };
    const rate = rates.find((r)=>r.from === currency && r.to === 'ILS');
    if (!rate) throw new QuoteError('fx_rate_missing', currency);
    const m = /^(\d+)(?:\.(\d+))?$/.exec(rate.rate);
    if (!m) throw new QuoteError('fx_rate_invalid', currency);
    const frac = m[2] ?? '';
    const rateInt = BigInt(m[1] + frac);
    if (rateInt === 0n) throw new QuoteError('fx_rate_invalid', currency);
    // ILS minor = amountMinor / 10^exp(from) * rate * 100
    const num = BigInt(amountMinor) * rateInt * 100n;
    const den = 10n ** BigInt(frac.length) * 10n ** BigInt(currencyExponent(currency));
    const ils = (num * 2n + den) / (den * 2n);
    if (ils > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('converted amount is too large');
    return {
        amountMinor: Number(ils),
        rate
    };
}
function quoteOrder(config, input) {
    const product = config.products.find((p)=>p.code === input.productCode);
    if (!product) throw new QuoteError('unknown_product');
    if (input.travelers.length === 0) throw new QuoteError('no_travelers');
    const refs = input.travelers.map((t)=>t.ref);
    if (new Set(refs).size !== refs.length) throw new QuoteError('duplicate_traveler');
    const govFor = (nationality)=>{
        const g = config.fees.government.find((f)=>f.product === product.code && f.nationality === nationality);
        if (!g || !product.nationalities.includes(nationality)) throw new QuoteError('nationality_not_served', nationality);
        return g;
    };
    const byRef = new Map(input.travelers.map((t)=>[
            t.ref,
            t
        ]));
    const used = new Map();
    const lines = [];
    const govLine = (travelerRef, amount, currency, basis, carriesFee, child)=>{
        const c = convertToIls(amount, currency, input.fx);
        if (c.rate) used.set(currency, c.rate);
        lines.push({
            travelerRef,
            kind: 'government_fee',
            amountMinor: c.amountMinor,
            currency: 'ILS',
            original: {
                amountMinor: amount,
                currency
            },
            basis,
            carriesFee,
            child
        });
    };
    // Government fee lines.
    for (const filing of (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["planFilings"])(config, refs)){
        const lead = byRef.get(filing.travelerRefs[0]);
        const leadFee = govFor(lead.nationality);
        for (const ref of filing.travelerRefs){
            const t = byRef.get(ref);
            const fee = govFor(t.nationality);
            if (fee.per === 'filing') {
                // One fee for the filing, carried by the filing's lead; everyone else gets a zero line.
                const isLead = ref === lead.ref;
                govLine(ref, isLead ? leadFee.amount : 0, leadFee.currency, 'filing', isLead, false);
            } else {
                const child = !!fee.child && !!t.dateOfBirth && !!input.arrivalDate && (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ageOn"])(t.dateOfBirth, input.arrivalDate) < fee.child.underAge;
                govLine(ref, child ? fee.child.amount : fee.amount, fee.currency, 'traveler', true, child);
            }
        }
    }
    // Service fee lines (always ILS).
    const service = config.fees.service;
    input.travelers.forEach((t, i)=>{
        const perOrder = service.per === 'order';
        const carries = !perOrder || i === 0;
        const amount = carries ? service.amount : 0;
        lines.push({
            travelerRef: t.ref,
            kind: 'service_fee',
            amountMinor: amount,
            currency: 'ILS',
            original: {
                amountMinor: amount,
                currency: 'ILS'
            },
            basis: perOrder ? 'order' : 'traveler',
            carriesFee: carries,
            child: false
        });
    });
    const sum = (kind)=>lines.filter((l)=>l.kind === kind).reduce((a, l)=>a + l.amountMinor, 0);
    const governmentFeeMinor = sum('government_fee');
    const serviceFeeMinor = sum('service_fee');
    const orig = new Map();
    for (const l of lines)if (l.kind === 'government_fee') orig.set(l.original.currency, (orig.get(l.original.currency) ?? 0) + l.original.amountMinor);
    return {
        countryCode: config.code,
        configVersion: config.version,
        productCode: product.code,
        currency: 'ILS',
        lines,
        totals: {
            governmentFeeMinor,
            serviceFeeMinor,
            totalMinor: governmentFeeMinor + serviceFeeMinor
        },
        governmentOriginal: [
            ...orig
        ].map(([currency, amountMinor])=>({
                currency,
                amountMinor
            })),
        fx: [
            ...used.values()
        ],
        servicePlaceholder: service.placeholder
    };
}
}),
"[project]/packages/core/src/filelinks.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "signFileLink",
    ()=>signFileLink,
    "verifyFileLink",
    ()=>verifyFileLink
]);
/**
 * HMAC-signed short-lived file links (server only). A token carries the storage key and an expiry and is
 * useless after it expires or if any character changes. Used by the local-disk file store; an S3 store
 * uses the bucket's own presigned URLs instead.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
;
const b64u = (b)=>Buffer.from(b).toString('base64url');
function signFileLink(signingKey, input) {
    if (signingKey.length < 32) throw new Error('bad_key');
    const nowMs = (input.now ?? new Date()).getTime();
    const exp = Math.floor(nowMs / 1000) + input.expiresInSeconds;
    const claims = {
        key: input.key,
        exp,
        ...input.contentType ? {
            contentType: input.contentType
        } : {}
    };
    const body = b64u(JSON.stringify(claims));
    return {
        token: `${body}.${b64u((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["hmacSha256"])(signingKey, `filelink:v1:${body}`))}`,
        expiresAt: new Date(exp * 1000)
    };
}
function verifyFileLink(signingKey, token, now = new Date()) {
    const parts = token.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return {
        ok: false,
        reason: 'malformed'
    };
    const [body, sig] = parts;
    const expected = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["hmacSha256"])(signingKey, `filelink:v1:${body}`);
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["safeEqual"])(expected, Buffer.from(sig, 'base64url'))) return {
        ok: false,
        reason: 'bad_signature'
    };
    let claims;
    try {
        claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    } catch  {
        return {
            ok: false,
            reason: 'malformed'
        };
    }
    if (typeof claims.key !== 'string' || typeof claims.exp !== 'number') return {
        ok: false,
        reason: 'malformed'
    };
    if (now.getTime() >= claims.exp * 1000) return {
        ok: false,
        reason: 'expired'
    };
    return {
        ok: true,
        claims
    };
}
}),
"[project]/packages/core/src/files.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Private file storage contract. Implementations: local disk for development (@evisa/db),
 * an S3-compatible private bucket with storage-side encryption in production.
 * Keys are opaque paths made of ids (never names or passport numbers).
 */ __turbopack_context__.s([
    "FileNotFoundError",
    ()=>FileNotFoundError
]);
class FileNotFoundError extends Error {
    constructor(){
        super('file_not_found');
        this.name = 'FileNotFoundError';
    }
}
}),
"[project]/packages/core/src/filing.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Filing planner. The government-side unit comes from the config:
 *  family (Morocco): one filing for the whole order;
 *  group (Sri Lanka): one filing per group of up to `maxGroup` travelers;
 *  person (Vietnam): one filing per traveler.
 * Each filing gets its own copy of the portal step checklist.
 */ __turbopack_context__.s([
    "planFilings",
    ()=>planFilings,
    "planSteps",
    ()=>planSteps
]);
function planSteps(config) {
    return config.portal.steps.map((s, position)=>({
            position,
            key: s.key,
            label: s.label.en,
            kind: s.kind,
            byHand: s.byHand
        }));
}
function planFilings(config, travelerRefs) {
    if (travelerRefs.length === 0) return [];
    const unit = config.portal.filingUnit;
    let groups;
    if (unit === 'person') groups = travelerRefs.map((r)=>[
            r
        ]);
    else if (unit === 'group') {
        const max = config.portal.maxGroup ?? travelerRefs.length;
        groups = [];
        for(let i = 0; i < travelerRefs.length; i += max)groups.push(travelerRefs.slice(i, i + max));
    } else groups = [
        [
            ...travelerRefs
        ]
    ];
    return groups.map((refs, position)=>({
            position,
            unit,
            travelerRefs: refs,
            steps: planSteps(config)
        }));
}
}),
"[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

/**
 * @evisa/core: pure domain rules. This entry point is browser-safe (no Node built-ins).
 * Crypto and signed file links live in `@evisa/core/server`.
 */ __turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/deadline.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$fees$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/fees.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/rules.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/redaction.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
;
;
;
;
}),
"[project]/packages/core/src/mrz.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Machine-readable zone parser for TD3 passports (two lines of 44 characters), with ICAO 9303 check digits.
 * Pure string work; reading the image is somebody else's job.
 */ __turbopack_context__.s([
    "mrzCheckDigit",
    ()=>mrzCheckDigit,
    "parseMrzTd3",
    ()=>parseMrzTd3
]);
const WEIGHTS = [
    7,
    3,
    1
];
function charValue(c) {
    if (c === '<') return 0;
    if (c >= '0' && c <= '9') return c.charCodeAt(0) - 48;
    if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 55;
    return NaN;
}
function mrzCheckDigit(field) {
    let sum = 0;
    for(let i = 0; i < field.length; i++){
        const v = charValue(field[i]);
        if (Number.isNaN(v)) throw new RangeError('invalid MRZ character');
        sum += v * WEIGHTS[i % 3];
    }
    return sum % 10;
}
const digitOk = (field, digit)=>/^\d$/.test(digit) && mrzCheckDigit(field) === Number(digit);
function yymmdd(s, kind, currentYear) {
    if (!/^\d{6}$/.test(s)) return null;
    const yy = Number(s.slice(0, 2)), mm = Number(s.slice(2, 4)), dd = Number(s.slice(4, 6));
    const century = Math.floor(currentYear / 100) * 100;
    let year = century + yy;
    // A birth date cannot be in the future; an expiry date is read within 50 years either side of today.
    if (kind === 'birth' && year > currentYear) year -= 100;
    if (kind === 'expiry' && year < currentYear - 50) year += 100;
    const d = new Date(Date.UTC(year, mm - 1, dd));
    if (d.getUTCMonth() !== mm - 1 || d.getUTCDate() !== dd) return null;
    return `${String(year).padStart(4, '0')}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
}
function parseMrzTd3(input, opts = {}) {
    const lines = (typeof input === 'string' ? input.split(/\r?\n/) : [
        ...input
    ]).map((l)=>l.replace(/\s+/g, '').toUpperCase()).filter((l)=>l.length > 0);
    if (lines.length !== 2) return {
        ok: false,
        reason: 'wrong_line_count'
    };
    const [l1, l2] = lines;
    if (l1.length !== 44 || l2.length !== 44) return {
        ok: false,
        reason: 'wrong_length'
    };
    if (!/^[A-Z0-9<]+$/.test(l1) || !/^[A-Z0-9<]+$/.test(l2)) return {
        ok: false,
        reason: 'invalid_characters'
    };
    if (l1[0] !== 'P') return {
        ok: false,
        reason: 'not_a_passport'
    };
    const currentYear = opts.currentYear ?? new Date().getUTCFullYear();
    const names = l1.slice(5);
    const sep = names.indexOf('<<');
    const clean = (s)=>s.replace(/</g, ' ').trim().replace(/\s+/g, ' ');
    const surname = clean(sep === -1 ? names : names.slice(0, sep));
    const givenNames = sep === -1 ? '' : clean(names.slice(sep + 2));
    const number = l2.slice(0, 9), dob = l2.slice(13, 19), exp = l2.slice(21, 27), personal = l2.slice(28, 42);
    const personalDigit = l2[42];
    const checks = {
        passportNumber: digitOk(number, l2[9]),
        dateOfBirth: digitOk(dob, l2[19]),
        expiryDate: digitOk(exp, l2[27]),
        // An empty optional field may carry "<" instead of a digit.
        personalNumber: /^<+$/.test(personal) && personalDigit === '<' ? true : digitOk(personal, personalDigit),
        composite: digitOk(l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, 43), l2[43])
    };
    const sexChar = l2[20];
    const dateOfBirth = yymmdd(dob, 'birth', currentYear);
    const expiryDate = yymmdd(exp, 'expiry', currentYear);
    const mrz = {
        valid: Object.values(checks).every(Boolean) && dateOfBirth !== null && expiryDate !== null,
        checks,
        documentType: l1.slice(0, 2).replace(/</g, ''),
        issuingState: l1.slice(2, 5).replace(/</g, ''),
        surname,
        givenNames,
        passportNumber: number.replace(/</g, ''),
        nationality: l2.slice(10, 13).replace(/</g, ''),
        dateOfBirth,
        sex: sexChar === 'M' || sexChar === 'F' ? sexChar : 'X',
        expiryDate,
        personalNumber: personal.replace(/</g, '')
    };
    return {
        ok: true,
        mrz
    };
}
}),
"[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Business policy constants. Every value marked PENDING is a plan default waiting on a decision from Tal
 * (see docs/ASSUMPTIONS.md). Change them here only; nothing else may hard-code these numbers.
 */ __turbopack_context__.s([
    "POLICY",
    ()=>POLICY
]);
const POLICY = {
    /** PENDING decision 7: brand, domain and company details. */ brand: {
        name: 'Discovery Visas',
        placeholder: true,
        legalName: '[COMPANY LEGAL NAME]',
        companyNumber: '[COMPANY NUMBER]',
        address: '[REGISTERED ADDRESS]',
        supportEmail: 'support@example.test',
        domain: 'example.test'
    },
    /** PENDING decision 5: retention. */ retention: {
        afterTripEndDays: 30,
        afterRefusalDays: 90,
        unpaidDraftDays: 30,
        accountingRecordYears: 7
    },
    /** PENDING decision 4: refund rules. */ refunds: {
        onGovernmentRefusal: 'service_fee_kept_one_free_refiling_if_fixable',
        onOurError: 'full_refund',
        absorbGovernmentFeeChangeUpToPct: 10
    },
    /** Charge currency. Israeli gateway, shekels (decision 2 picks the gateway; stubbed until then). */ chargeCurrency: 'ILS',
    /** VAT rate; treatment of the passed-on government fee is PENDING the accountant (decision 1). */ vat: {
        ratePct: 18,
        appliesToServiceFee: true,
        appliesToGovernmentFee: null
    },
    /** Working week for the filing promise clock. */ workWeek: {
        timeZone: 'Asia/Jerusalem',
        days: [
            0,
            1,
            2,
            3,
            4
        ],
        startHour: 9,
        cutoffHour: 17
    },
    /** PENDING decision 6: nationalities served at launch. */ nationalitiesServed: [
        'ISR'
    ],
    /** PENDING decision 8: languages. */ locales: {
        launch: [
            'en'
        ],
        planned: [
            'he'
        ]
    },
    /** Signed file links live this long. */ fileLinkSeconds: 60
};
}),
"[project]/packages/core/src/redaction.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "containsPassportOrDobShape",
    ()=>containsPassportOrDobShape,
    "findSensitiveInText",
    ()=>findSensitiveInText,
    "normalizeForMatching",
    ()=>normalizeForMatching,
    "redactSensitive",
    ()=>redactSensitive
]);
/**
 * Detects passport-grade data inside free text. Used to refuse every free-text field staff can type (and
 * usable by any squad as a guard before text leaves the system). It is a filter for mistakes, not a proof:
 * someone who wants to hide a number in prose can. Results name the kind of match, never the matched text.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
;
const MONTHS = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec'
];
const MONTH_RE = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
// Hebrew month names (the agents write Hebrew), with the usual one-letter prefixes.
const HE_MONTHS = [
    'ינואר',
    'פברואר',
    'מרץ|מרס|מארס',
    'אפריל',
    'מאי',
    'יוני',
    'יולי',
    'אוגוסט',
    'ספטמבר',
    'אוקטובר',
    'נובמבר',
    'דצמבר'
];
const HE_MONTH_RE = `[בלמו]?-?(${HE_MONTHS.join('|')})`;
const heMonth = (name)=>HE_MONTHS.findIndex((m)=>m.split('|').includes(name)) + 1;
/** Separator between the parts of a numeric date: dash, slash, dot, backslash, comma or spaces. */ const SEP = '(?:\\s*[-/.\\\\,]\\s*|\\s+)';
const isDigit = (cp)=>/\p{Nd}/u.test(String.fromCodePoint(cp));
function normalizeForMatching(text) {
    let out = '';
    const map = [];
    for(let i = 0; i < text.length;){
        const cp = text.codePointAt(i);
        const raw = String.fromCodePoint(cp);
        let ch = raw.normalize('NFKC');
        if (/\p{Nd}/u.test(ch) && !/[0-9]/.test(ch)) {
            // Unicode digits come in runs of ten starting at zero.
            const c = ch.codePointAt(0);
            let v = 0;
            while(v < 60 && isDigit(c - v - 1))v++;
            ch = String(v % 10);
        } else if (/[\p{Pd}−]/u.test(ch)) ch = '-';
        for (const c of ch)for(let k = 0; k < c.length; k++){
            out += c[k];
            map.push(i);
        }
        i += raw.length;
    }
    return {
        text: out,
        map
    };
}
const iso = (y, m, d)=>{
    const s = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(s) ? s : null;
};
const fullYear = (yy, refYear)=>{
    const c = Math.floor(refYear / 100) * 100 + yy;
    return c > refYear ? c - 100 : c;
};
const year = (s, refYear)=>s.length === 2 ? fullYear(+s, refYear) : +s;
/**
 * Every date-looking token in the (normalised) text with the calendar dates it could mean. `year` 0 marks a
 * token that is only a date when it equals a known date of birth (bare digit runs, month and year).
 */ function findDates(text, refYear) {
    const out = [];
    const push = (m, y, list)=>{
        const candidates = list.filter((x)=>x !== null);
        if (candidates.length) out.push({
            index: m.index,
            length: m[0].length,
            candidates,
            year: y
        });
    };
    const each = (re, fn)=>{
        let m;
        while(m = re.exec(text))fn(m);
    };
    each(new RegExp(`(?<!\\d)(\\d{4})${SEP}(\\d{1,2})${SEP}(\\d{1,2})(?!\\d)`, 'g'), (m)=>push(m, +m[1], [
            iso(+m[1], +m[2], +m[3])
        ]));
    each(new RegExp(`(?<!\\d)(\\d{1,2})${SEP}(\\d{1,2})${SEP}(\\d{4}|\\d{2})(?!\\d)`, 'g'), (m)=>{
        const y = year(m[3], refYear);
        push(m, y, [
            iso(y, +m[2], +m[1]),
            iso(y, +m[1], +m[2])
        ]);
    });
    // 23 July 1985, 23-Jul-85, 23jul1985
    each(new RegExp(`(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-./,]*(?:of\\s+)?${MONTH_RE}[\\s\\-./,]*(\\d{4}|\\d{2})(?!\\d)`, 'gi'), (m)=>{
        const y = year(m[3], refYear);
        push(m, y, [
            iso(y, MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1])
        ]);
    });
    each(new RegExp(`(?<![a-z])${MONTH_RE}[\\s\\-./]*(\\d{1,2})(?:st|nd|rd|th)?[\\s,\\-./]+(\\d{4})(?!\\d)`, 'gi'), (m)=>push(m, +m[3], [
            iso(+m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2])
        ]));
    // 23 ביולי 1985
    each(new RegExp(`(?<!\\d)(\\d{1,2})[\\s\\-./,]*${HE_MONTH_RE}[\\s\\-./,]*(\\d{4}|\\d{2})(?!\\d)`, 'g'), (m)=>{
        const y = year(m[3], refYear);
        push(m, y, [
            iso(y, heMonth(m[2]), +m[1])
        ]);
    });
    // Month and year only ("born July 1985"): a date only when it is a known date of birth's month.
    const monthYear = (m, month, y)=>push(m, 0, Array.from({
            length: 31
        }, (_, d)=>iso(y, month, d + 1)));
    each(new RegExp(`(?<![a-z])${MONTH_RE}[\\s\\-./,]*(?:of\\s+)?(\\d{4})(?!\\d)`, 'gi'), (m)=>monthYear(m, MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2]));
    each(new RegExp(`${HE_MONTH_RE}[\\s\\-./,]*(\\d{4})(?!\\d)`, 'g'), (m)=>monthYear(m, heMonth(m[1]), +m[2]));
    each(/(?<!\d)(\d{8})(?!\d)/g, (m)=>{
        const s = m[1];
        push(m, 0, [
            iso(+s.slice(0, 4), +s.slice(4, 6), +s.slice(6, 8)),
            iso(+s.slice(4, 8), +s.slice(2, 4), +s.slice(0, 2)),
            iso(+s.slice(4, 8), +s.slice(0, 2), +s.slice(2, 4))
        ]);
    });
    // yymmdd (the passport's machine-readable form), ddmmyy, mmddyy
    each(/(?<!\d)(\d{6})(?!\d)/g, (m)=>{
        const s = m[1];
        const a = +s.slice(0, 2), b = +s.slice(2, 4), c = +s.slice(4, 6);
        push(m, 0, [
            iso(fullYear(a, refYear), b, c),
            iso(fullYear(c, refYear), b, a),
            iso(fullYear(c, refYear), a, b)
        ]);
    });
    return out;
}
/**
 * Shapes of a passport number that is not known to us: one to three letters and 6 to 9 digits (a space or
 * dash may sit between them), or 7 or more digits, alone or in groups split by single spaces or dashes.
 */ const PASSPORT_SHAPES = [
    /(?<![A-Za-z0-9])[A-Za-z]{1,3}[ -]?\d{6,9}(?![A-Za-z0-9])/g,
    /(?<![A-Za-z0-9])\d(?:[ -]?\d){6,}(?![A-Za-z0-9])/g
];
/** How much of a known passport number is enough to refuse ("passport ending 654321"). */ const KNOWN_FRAGMENT = 5;
const normalizeId = (s)=>normalizeForMatching(s).text.toUpperCase().replace(/[^A-Z0-9]/g, '');
function findSensitiveInText(original, known = {}, opts = {}) {
    const refYear = opts.referenceYear ?? new Date().getUTCFullYear();
    const shapes = opts.shapes ?? true;
    const { text, map: pos } = normalizeForMatching(original);
    const found = [];
    const overlaps = (index, length, list)=>list.some((x)=>index < x.index + x.length && x.index < index + length);
    // Known passport numbers: compare on letters and digits only, so "ZZ 123-4567" still matches, and a
    // fragment of five or more characters is enough.
    const map = [];
    let compact = '';
    for(let i = 0; i < text.length; i++){
        const ch = text[i].toUpperCase();
        if (/[A-Z0-9]/.test(ch)) {
            compact += ch;
            map.push(i);
        }
    }
    for (const raw of known.passportNumbers ?? []){
        const n = raw ? normalizeId(raw) : '';
        if (n.length < KNOWN_FRAGMENT) continue;
        const hit = new Array(compact.length).fill(false);
        for(let i = 0; i + KNOWN_FRAGMENT <= n.length; i++){
            const frag = n.slice(i, i + KNOWN_FRAGMENT);
            if (!/\d/.test(frag)) continue;
            let from = 0, at;
            while((at = compact.indexOf(frag, from)) !== -1){
                for(let k = 0; k < KNOWN_FRAGMENT; k++)hit[at + k] = true;
                from = at + 1;
            }
        }
        for(let i = 0; i < hit.length; i++){
            if (!hit[i]) continue;
            let j = i;
            while(j + 1 < hit.length && hit[j + 1])j++;
            found.push({
                kind: 'known_passport_number',
                index: map[i],
                length: map[j] - map[i] + 1
            });
            i = j;
        }
    }
    const dobs = new Set((known.datesOfBirth ?? []).filter((d)=>!!d));
    const dates = findDates(text, refYear);
    for (const d of dates){
        if (overlaps(d.index, d.length, found)) continue;
        if (d.candidates.some((c)=>dobs.has(c))) found.push({
            kind: 'known_date_of_birth',
            index: d.index,
            length: d.length
        });
        else if (shapes && d.year !== 0 && d.year < refYear) found.push({
            kind: 'date_of_birth_shape',
            index: d.index,
            length: d.length
        });
    }
    if (shapes) {
        // A full date (this year or later: an arrival date, a deadline), an order number and a phone number
        // written with its + prefix are not passport numbers.
        const notPassport = [
            ...dates.filter((d)=>d.year !== 0),
            ...[
                ...text.matchAll(/(?<![A-Za-z0-9])DV-\d{5,9}(?![A-Za-z0-9])|\+\d[\d ()-]{6,}\d/gi)
            ].map((m)=>({
                    index: m.index,
                    length: m[0].length
                }))
        ];
        for (const re of PASSPORT_SHAPES){
            re.lastIndex = 0;
            let m;
            while(m = re.exec(text)){
                const index = m.index, length = m[0].length;
                if (!overlaps(index, length, found) && !overlaps(index, length, notPassport)) found.push({
                    kind: 'passport_number_shape',
                    index,
                    length
                });
            }
        }
    }
    // Report against the text as typed.
    return found.map((m)=>{
        const start = pos[m.index], last = pos[m.index + m.length - 1];
        const lastLen = String.fromCodePoint(original.codePointAt(last)).length;
        return {
            kind: m.kind,
            index: start,
            length: last + lastLen - start
        };
    }).sort((a, b)=>a.index - b.index);
}
function containsPassportOrDobShape(text, opts = {}) {
    return findSensitiveInText(text, {}, {
        shapes: true,
        referenceYear: opts.referenceYear
    }).length > 0;
}
function redactSensitive(text, known = {}, opts = {}) {
    let out = text;
    for (const m of findSensitiveInText(text, known, opts).sort((a, b)=>b.index - a.index))out = out.slice(0, m.index) + '[removed]' + out.slice(m.index + m.length);
    return out;
}
}),
"[project]/packages/core/src/rules.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Named validation rules used by country config `fields[].rules`, compiled into one validator that runs
 * the same way in the browser and on the server. No Node imports, no I/O.
 *
 * Parameters are read leniently: the main parameter of a rule may be given under its documented name or
 * as `value`.
 */ __turbopack_context__.s([
    "RULES",
    ()=>RULES,
    "RULE_NAMES",
    ()=>RULE_NAMES,
    "compileValidator",
    ()=>compileValidator,
    "isEmpty",
    ()=>isEmpty,
    "isFieldActive",
    ()=>isFieldActive,
    "unknownRules",
    ()=>unknownRules,
    "validateField",
    ()=>validateField
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
;
const str = (v)=>typeof v === 'string' ? v : v === null ? '' : String(v);
const num = (params, ...names)=>{
    for (const n of [
        ...names,
        'value'
    ]){
        const v = params[n];
        if (typeof v === 'number' && Number.isFinite(v)) return v;
        if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
    }
    return undefined;
};
const refDate = (params, ctx)=>{
    const on = params.on;
    if (on === 'arrival') return ctx.arrivalDate ?? null;
    if (on === 'exit') return ctx.exitDate ?? null;
    return ctx.today;
};
const lookup = (ctx, key)=>{
    if (typeof key !== 'string') return null;
    const v = ctx.answers[key];
    if (v !== undefined && v !== null) return v;
    if (key === 'arrivalDate' && ctx.arrivalDate) return ctx.arrivalDate;
    if (key === 'exitDate' && ctx.exitDate) return ctx.exitDate;
    return ctx.tripAnswers?.[key] ?? null;
};
const LATIN_TEXT = /^[\x20-\x7E]*$/;
const LATIN_NAME = /^[A-Za-z][A-Za-z '\-.]*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9 ()\-]{5,18}[0-9]$/;
const RULES = {
    /** ASCII printable characters only (no Hebrew, no accented letters). */ latinOnly: (v)=>LATIN_TEXT.test(str(v)) ? null : 'not_latin',
    /** Latin letters, space, hyphen, apostrophe and full stop; must start with a letter. As printed in a passport. */ latinName: (v)=>LATIN_NAME.test(str(v)) ? null : 'not_latin_name',
    /** params: { max } */ maxLength: (v, p)=>{
        const n = num(p, 'max', 'length');
        return n === undefined || [
            ...str(v)
        ].length <= n ? null : 'too_long';
    },
    /** params: { min } */ minLength: (v, p)=>{
        const n = num(p, 'min', 'length');
        return n === undefined || [
            ...str(v).trim()
        ].length >= n ? null : 'too_short';
    },
    /** params: { length } */ exactLength: (v, p)=>{
        const n = num(p, 'length');
        return n === undefined || [
            ...str(v)
        ].length === n ? null : 'wrong_length';
    },
    /** params: { regex, flags? } (alias: pattern). The whole value must match. */ pattern: (v, p)=>{
        const src = typeof p.regex === 'string' ? p.regex : typeof p.pattern === 'string' ? p.pattern : typeof p.value === 'string' ? p.value : null;
        if (src === null) return null;
        const re = new RegExp(`^(?:${src.replace(/^\^/, '').replace(/\$$/, '')})$`, typeof p.flags === 'string' ? p.flags : '');
        return re.test(str(v)) ? null : 'pattern_mismatch';
    },
    digitsOnly: (v)=>/^\d+$/.test(str(v)) ? null : 'not_digits',
    noDigits: (v)=>/\d/.test(str(v)) ? 'has_digits' : null,
    upperCase: (v)=>str(v) === str(v).toUpperCase() ? null : 'not_upper_case',
    /** params: { values: string[] } */ oneOf: (v, p)=>Array.isArray(p.values) && !p.values.map(String).includes(str(v)) ? 'not_allowed' : null,
    email: (v)=>EMAIL.test(str(v)) ? null : 'not_email',
    /** International phone number: optional +, 7 to 20 digits with spaces, brackets or hyphens. */ phone: (v)=>PHONE.test(str(v)) ? null : 'not_phone',
    /** Passport number as printed: 6 to 9 Latin letters or digits. */ passportNumber: (v)=>/^[A-Za-z0-9]{6,9}$/.test(str(v)) ? null : 'not_passport_number',
    isoDate: (v)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v)) ? null : 'not_a_date',
    /** Date is today or earlier. */ notFuture: (v, _p, ctx)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v)) ? 'not_a_date' : str(v) <= ctx.today ? null : 'in_future',
    /** Date is today or later. */ notPast: (v, _p, ctx)=>!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v)) ? 'not_a_date' : str(v) >= ctx.today ? null : 'in_past',
    /** params: { years, on?: 'today' | 'arrival' | 'exit' }. The value is a date of birth. */ minAgeYears: (v, p, ctx)=>{
        const years = num(p, 'years', 'min');
        const on = refDate(p, ctx);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v))) return 'not_a_date';
        if (years === undefined || !on) return null;
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ageOn"])(str(v), on) >= years ? null : 'too_young';
    },
    /** params: { years, on? } */ maxAgeYears: (v, p, ctx)=>{
        const years = num(p, 'years', 'max');
        const on = refDate(p, ctx);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v))) return 'not_a_date';
        if (years === undefined || !on) return null;
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ageOn"])(str(v), on) <= years ? null : 'too_old';
    },
    /** params: { field }. This date is strictly after the other field's date. */ afterField: (v, p, ctx)=>{
        const o = lookup(ctx, p.field);
        return !o || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v)) || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(o)) || str(v) > str(o) ? null : 'not_after_field';
    },
    /** params: { field }. This date is the same as or after the other field's date. */ notBeforeField: (v, p, ctx)=>{
        const o = lookup(ctx, p.field);
        return !o || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v)) || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(o)) || str(v) >= str(o) ? null : 'before_field';
    },
    /** params: { field }. This date is strictly before the other field's date. */ beforeField: (v, p, ctx)=>{
        const o = lookup(ctx, p.field);
        return !o || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v)) || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(o)) || str(v) < str(o) ? null : 'not_before_field';
    },
    /** params: { days, on?: 'today' | 'arrival' | 'exit' }. Date is at least `days` days after the reference date. */ minDaysAfter: (v, p, ctx)=>{
        const days = num(p, 'days');
        const on = refDate(p, ctx);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v))) return 'not_a_date';
        if (days === undefined || !on) return null;
        return str(v) >= (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(on, days) ? null : 'too_soon';
    },
    /** params: { days, on? }. Date is at most `days` days after the reference date. */ maxDaysAfter: (v, p, ctx)=>{
        const days = num(p, 'days');
        const on = refDate(p, ctx);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(str(v))) return 'not_a_date';
        if (days === undefined || !on) return null;
        return str(v) <= (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(on, days) ? null : 'too_late';
    },
    /** params: { min } */ min: (v, p)=>{
        const n = num(p, 'min');
        return n === undefined || Number.isFinite(Number(v)) && Number(v) >= n ? null : 'too_small';
    },
    /** params: { max } */ max: (v, p)=>{
        const n = num(p, 'max');
        return n === undefined || Number.isFinite(Number(v)) && Number(v) <= n ? null : 'too_large';
    },
    /** For boolean fields that must be ticked. */ mustBeTrue: (v)=>v === true ? null : 'must_be_true',
    /** params: { field }. Value differs from another field (e.g. emergency contact phone vs own phone). */ differentFrom: (v, p, ctx)=>{
        const o = lookup(ctx, p.field);
        return o !== null && str(o).trim().toLowerCase() === str(v).trim().toLowerCase() ? 'same_as_field' : null;
    }
};
const RULE_NAMES = Object.freeze(Object.keys(RULES));
const isEmpty = (v)=>v === undefined || v === null || typeof v === 'string' && v.trim() === '';
function isFieldActive(field, ctx) {
    if (!field.when) return true;
    const other = ctx.answers[field.when.field] ?? ctx.tripAnswers?.[field.when.field] ?? null;
    return other === field.when.equals;
}
function typeIssue(field, v) {
    switch(field.type){
        case 'boolean':
            return typeof v === 'boolean' ? null : 'not_boolean';
        case 'number':
            return typeof v === 'number' ? Number.isFinite(v) ? null : 'not_number' : /^-?\d+(\.\d+)?$/.test(str(v)) ? null : 'not_number';
        case 'date':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(v) ? null : 'not_a_date';
        case 'email':
            return RULES.email(v, {}, {
                today: '',
                answers: {}
            });
        case 'phone':
            return RULES.phone(v, {}, {
                today: '',
                answers: {}
            });
        case 'latinText':
            return typeof v === 'string' && LATIN_TEXT.test(v) ? null : 'not_latin';
        case 'country':
            return typeof v === 'string' && /^[A-Z]{2,3}$/.test(v) ? null : 'not_country_code';
        case 'select':
            return typeof v === 'string' && (field.options ?? []).some((o)=>o.value === v) ? null : 'not_an_option';
        default:
            return typeof v === 'string' ? null : 'not_text';
    }
}
function validateField(field, value, ctx) {
    if (!isFieldActive(field, ctx)) return [];
    if (isEmpty(value)) return field.required ? [
        {
            fieldKey: field.key,
            rule: 'required',
            code: 'required'
        }
    ] : [];
    const v = value;
    const t = typeIssue(field, v);
    if (t) return [
        {
            fieldKey: field.key,
            rule: 'type',
            code: t
        }
    ];
    const issues = [];
    for (const rule of field.rules ?? []){
        const fn = RULES[rule.name];
        if (!fn) {
            issues.push({
                fieldKey: field.key,
                rule: 'unknownRule',
                code: `unknown_rule:${rule.name}`
            });
            continue;
        }
        const code = fn(v, rule.params ?? {}, ctx);
        if (code) issues.push({
            fieldKey: field.key,
            rule: rule.name,
            code,
            ...rule.message ? {
                message: rule.message
            } : {}
        });
    }
    return issues;
}
function compileValidator(fields, opts = {}) {
    if (opts.strict) {
        const unknown = unknownRules(fields);
        if (unknown.length) throw new Error(`Unknown validation rule(s): ${unknown.join(', ')}`);
    }
    const byKey = new Map(fields.map((f)=>[
            f.key,
            f
        ]));
    return {
        keys: fields.map((f)=>f.key),
        has: (key)=>byKey.has(key),
        field: (key)=>byKey.get(key),
        validateField (key, value, ctx) {
            const f = byKey.get(key);
            return f ? validateField(f, value, ctx) : [
                {
                    fieldKey: key,
                    rule: 'unknownField',
                    code: 'unknown_field'
                }
            ];
        },
        validate (ctx, level = 'traveler') {
            const source = level === 'trip' ? ctx.tripAnswers ?? ctx.answers : ctx.answers;
            return fields.filter((f)=>f.level === level).flatMap((f)=>validateField(f, source[f.key], ctx));
        }
    };
}
function unknownRules(fields) {
    const out = new Set();
    for (const f of fields)for (const r of f.rules ?? [])if (!RULES[r.name]) out.add(r.name);
    return [
        ...out
    ];
}
}),
"[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * @evisa/core/server: helpers that need node:crypto. Never import this from client components.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filelinks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/filelinks.ts [app-rsc] (ecmascript)");
;
;
}),
"[project]/packages/core/src/status.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Application status machine. Pure decision: given the facts and a command, allow (with the target status)
 * or refuse (with a reason code). `transition()` in @evisa/db gathers the facts and is the only writer.
 */ __turbopack_context__.s([
    "FINAL_STATUSES",
    ()=>FINAL_STATUSES,
    "TRANSITIONS",
    ()=>TRANSITIONS,
    "TRAVELER_EDITABLE",
    ()=>TRAVELER_EDITABLE,
    "decideTransition",
    ()=>decideTransition
]);
const TRANSITIONS = {
    requestInfo: {
        from: [
            'draft',
            'ready_to_submit'
        ],
        to: [
            'needs_info'
        ]
    },
    travelerResolved: {
        from: [
            'needs_info'
        ],
        to: [
            'draft'
        ]
    },
    markReady: {
        from: [
            'draft'
        ],
        to: [
            'ready_to_submit'
        ]
    },
    returnToDraft: {
        from: [
            'ready_to_submit'
        ],
        to: [
            'draft'
        ]
    },
    markSubmitted: {
        from: [
            'ready_to_submit'
        ],
        to: [
            'submitted'
        ]
    },
    recordDecision: {
        from: [
            'submitted'
        ],
        to: [
            'approved',
            'rejected'
        ]
    }
};
const refuse = (reason)=>({
        ok: false,
        reason
    });
function staffRefusal(actor) {
    if (actor.kind !== 'staff' || !actor.role) return 'staff_required';
    if (!(actor.mfaVerifiedAt instanceof Date) || Number.isNaN(actor.mfaVerifiedAt.getTime())) return 'mfa_required';
    return null;
}
function decideTransition(facts, command) {
    const t = TRANSITIONS[command];
    if (!t || !t.from.includes(facts.status)) return refuse('illegal_transition');
    const from = facts.status;
    if (!facts.orderPaid) return refuse('order_not_paid');
    switch(command){
        case 'requestInfo':
            {
                const r = staffRefusal(facts.actor);
                if (r) return refuse(r);
                if (!facts.infoRequestCreated) return refuse('info_request_missing');
                return {
                    ok: true,
                    from,
                    to: 'needs_info'
                };
            }
        case 'travelerResolved':
            {
                if (facts.actor.kind !== 'traveler') return refuse('traveler_required');
                if (facts.unreplacedInfoItems === undefined || facts.unreplacedInfoItems > 0) return refuse('info_items_not_replaced');
                if (!facts.checksRerun) return refuse('checks_not_rerun');
                return {
                    ok: true,
                    from,
                    to: 'draft'
                };
            }
        case 'markReady':
            {
                const r = staffRefusal(facts.actor);
                if (r) return refuse(r);
                if (!facts.latestCheckRun) return refuse('no_check_run');
                if (facts.latestCheckRun.current === false) return refuse('checks_stale');
                if (facts.latestCheckRun.failuresWithoutOverride > 0) return refuse('check_failures');
                return {
                    ok: true,
                    from,
                    to: 'ready_to_submit'
                };
            }
        case 'returnToDraft':
            {
                // Not a person's decision: it follows from an edit, so any actor's edit may cause it.
                if (!facts.answersChanged) return refuse('illegal_transition');
                return {
                    ok: true,
                    from,
                    to: 'draft'
                };
            }
        case 'markSubmitted':
            {
                const r = staffRefusal(facts.actor);
                if (r) return refuse(r);
                if (!facts.filing) return refuse('filing_missing');
                for (const s of facts.filing.byHandSteps){
                    if (!s.done) return refuse('by_hand_step_not_ticked');
                    if (s.doneByKind !== 'staff') return refuse('by_hand_step_not_ticked_by_staff');
                }
                if (!facts.filing.governmentReference?.trim()) return refuse('government_reference_missing');
                return {
                    ok: true,
                    from,
                    to: 'submitted'
                };
            }
        case 'recordDecision':
            {
                const r = staffRefusal(facts.actor);
                if (r) return refuse(r);
                const d = facts.decision;
                if (!d) return refuse('decision_missing');
                if (d.outcome !== 'approved' && d.outcome !== 'rejected') return refuse('decision_incomplete');
                if (!d.governmentReference?.trim() || !d.decisionDate || !d.fileSha256) return refuse('decision_incomplete');
                return {
                    ok: true,
                    from,
                    to: d.outcome
                };
            }
        default:
            return refuse('illegal_transition');
    }
}
const TRAVELER_EDITABLE = [
    'draft',
    'needs_info'
];
const FINAL_STATUSES = [
    'approved',
    'rejected'
];
}),
"[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Calendar-date rules from the country config `timing` block. Dates are `YYYY-MM-DD` strings.
 */ __turbopack_context__.s([
    "addDays",
    ()=>addDays,
    "ageOn",
    ()=>ageOn,
    "checkApplyWindow",
    ()=>checkApplyWindow,
    "checkPassportValidity",
    ()=>checkPassportValidity,
    "daysBetween",
    ()=>daysBetween,
    "earliestApplyDate",
    ()=>earliestApplyDate,
    "isIsoDate",
    ()=>isIsoDate,
    "lastSafeApplyDate",
    ()=>lastSafeApplyDate
]);
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
function isIsoDate(s) {
    if (typeof s !== 'string') return false;
    const m = ISO.exec(s);
    if (!m) return false;
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    const dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}
function toUtc(date) {
    if (!isIsoDate(date)) throw new RangeError('not an ISO date');
    const [y, m, d] = date.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
}
function addDays(date, days) {
    return new Date(toUtc(date) + days * 86_400_000).toISOString().slice(0, 10);
}
function daysBetween(a, b) {
    return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}
function ageOn(dateOfBirth, on) {
    const [by, bm, bd] = dateOfBirth.split('-').map(Number);
    const [oy, om, od] = on.split('-').map(Number);
    let age = oy - by;
    if (om < bm || om === bm && od < bd) age -= 1;
    return age;
}
const earliestApplyDate = (timing, arrival)=>addDays(arrival, -timing.earliestDaysBeforeArrival);
const lastSafeApplyDate = (timing, arrival)=>addDays(arrival, -timing.latestDaysBeforeArrival);
function checkApplyWindow(timing, arrival, today) {
    const earliest = earliestApplyDate(timing, arrival);
    const latest = lastSafeApplyDate(timing, arrival);
    const state = today < earliest ? 'too_early' : today > latest ? 'too_late' : 'open';
    return {
        state,
        earliestApplyDate: earliest,
        lastSafeApplyDate: latest
    };
}
function checkPassportValidity(timing, input) {
    const base = timing.passportValidFrom === 'exit' ? input.exitDate : input.arrivalDate;
    if (!base) {
        return {
            ok: false,
            requiredUntil: addDays(input.arrivalDate, timing.passportValidDays),
            reason: 'exit_date_missing'
        };
    }
    const requiredUntil = addDays(base, timing.passportValidDays);
    return input.passportExpiry >= requiredUntil ? {
        ok: true,
        requiredUntil
    } : {
        ok: false,
        requiredUntil,
        reason: 'expires_too_soon'
    };
}
}),
"[project]/packages/core/src/types.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Shared domain types. Browser-safe (no Node imports).
 */ __turbopack_context__.s([
    "APPLICATION_STATUSES",
    ()=>APPLICATION_STATUSES,
    "COMMANDS",
    ()=>COMMANDS,
    "FEE_KINDS",
    ()=>FEE_KINDS,
    "ORDER_NUMBER_RE",
    ()=>ORDER_NUMBER_RE,
    "SYSTEM_ACTOR",
    ()=>SYSTEM_ACTOR,
    "WELL_KNOWN_KEYS",
    ()=>WELL_KNOWN_KEYS,
    "formatOrderNumber",
    ()=>formatOrderNumber,
    "isOrderNumber",
    ()=>isOrderNumber
]);
const SYSTEM_ACTOR = (name)=>({
        kind: 'system',
        id: name
    });
const APPLICATION_STATUSES = [
    'draft',
    'needs_info',
    'ready_to_submit',
    'submitted',
    'approved',
    'rejected'
];
const COMMANDS = [
    'requestInfo',
    'travelerResolved',
    'markReady',
    'returnToDraft',
    'markSubmitted',
    'recordDecision'
];
const FEE_KINDS = [
    'government_fee',
    'service_fee'
];
const WELL_KNOWN_KEYS = {
    surname: 'surname',
    givenNames: 'givenNames',
    dateOfBirth: 'dateOfBirth',
    sex: 'sex',
    nationality: 'nationality',
    passportNumber: 'passport.number',
    passportExpiry: 'passport.expiryDate',
    /** Reserved, not a config field: the two MRZ lines read from the passport page, joined by "\n". */ passportMrz: 'passport.mrz'
};
const ORDER_NUMBER_RE = /^DV-\d{5,}$/;
const isOrderNumber = (s)=>ORDER_NUMBER_RE.test(s);
const formatOrderNumber = (n)=>`DV-${String(n).padStart(5, '0')}`;
}),
"[project]/packages/core/src/worktime.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Working-time maths in a named time zone, with no date library (Intl only), so it runs anywhere.
 * The clock runs only on `days` (0 = Sunday) between `startHour` and `cutoffHour` local time.
 */ __turbopack_context__.s([
    "addWorkingMs",
    ()=>addWorkingMs,
    "cutoffOnOrBefore",
    ()=>cutoffOnOrBefore,
    "isWorkingDay",
    ()=>isWorkingDay,
    "workingMsBetween",
    ()=>workingMsBetween,
    "zonedDate",
    ()=>zonedDate,
    "zonedParts",
    ()=>zonedParts,
    "zonedTimeToUtc",
    ()=>zonedTimeToUtc
]);
const fmtCache = new Map();
function fmt(timeZone) {
    let f = fmtCache.get(timeZone);
    if (!f) {
        f = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hourCycle: 'h23',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        fmtCache.set(timeZone, f);
    }
    return f;
}
function zonedParts(at, timeZone) {
    const p = {};
    for (const part of fmt(timeZone).formatToParts(at)){
        if (part.type !== 'literal') p[part.type] = Number(part.value);
    }
    const year = p.year, month = p.month, day = p.day;
    return {
        year,
        month,
        day,
        hour: p.hour % 24,
        minute: p.minute,
        second: p.second,
        weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay()
    };
}
function offsetMs(at, timeZone) {
    const p = zonedParts(at, timeZone);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}
function zonedTimeToUtc(year, month, day, hour, minute, timeZone) {
    const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
    let t = guess - offsetMs(new Date(guess), timeZone);
    const again = guess - offsetMs(new Date(t), timeZone);
    if (again !== t) t = again;
    return new Date(t);
}
function zonedDate(at, timeZone) {
    const p = zonedParts(at, timeZone);
    return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}
const nextDay = ({ y, m, d }, by = 1)=>{
    const n = new Date(Date.UTC(y, m - 1, d + by));
    return {
        y: n.getUTCFullYear(),
        m: n.getUTCMonth() + 1,
        d: n.getUTCDate()
    };
};
const weekdayOf = ({ y, m, d })=>new Date(Date.UTC(y, m - 1, d)).getUTCDay();
function isWorkingDay(date, week) {
    const [y, m, d] = date.split('-').map(Number);
    return week.days.includes(weekdayOf({
        y,
        m,
        d
    }));
}
function windowOf(day, week) {
    if (!week.days.includes(weekdayOf(day))) return null;
    return {
        start: zonedTimeToUtc(day.y, day.m, day.d, week.startHour, 0, week.timeZone).getTime(),
        end: zonedTimeToUtc(day.y, day.m, day.d, week.cutoffHour, 0, week.timeZone).getTime()
    };
}
function addWorkingMs(from, ms, week) {
    if (!(ms >= 0)) throw new RangeError('ms must be zero or positive');
    let left = ms;
    const p = zonedParts(from, week.timeZone);
    let day = {
        y: p.year,
        m: p.month,
        d: p.day
    };
    const fromMs = from.getTime();
    for(let i = 0; i < 366 * 20; i++){
        const w = windowOf(day, week);
        if (w) {
            const start = Math.max(w.start, fromMs);
            if (start < w.end) {
                const available = w.end - start;
                if (left <= available) return new Date(start + left);
                left -= available;
            }
        }
        day = nextDay(day);
    }
    throw new RangeError('working time out of range');
}
function workingMsBetween(from, to, week) {
    const a = from.getTime(), b = to.getTime();
    if (b <= a) return 0;
    let total = 0;
    const p = zonedParts(from, week.timeZone);
    let day = {
        y: p.year,
        m: p.month,
        d: p.day
    };
    for(let i = 0; i < 366 * 20; i++){
        const w = windowOf(day, week);
        if (w) {
            if (w.start >= b) break;
            const s = Math.max(w.start, a), e = Math.min(w.end, b);
            if (e > s) total += e - s;
        } else if (zonedTimeToUtc(day.y, day.m, day.d, 0, 0, week.timeZone).getTime() >= b) break;
        day = nextDay(day);
    }
    return total;
}
function cutoffOnOrBefore(date, week) {
    const [y, m, d] = date.split('-').map(Number);
    let day = {
        y,
        m,
        d
    };
    for(let i = 0; i < 8; i++){
        if (week.days.includes(weekdayOf(day))) return zonedTimeToUtc(day.y, day.m, day.d, week.cutoffHour, 0, week.timeZone);
        day = nextDay(day, -1);
    }
    throw new RangeError('work week has no working days');
}
}),
"[project]/packages/countries/src/common-content.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Page text every offered country reuses: the three questions from the design's country page and the
 * request-info templates agents pick from in the back office. Brand name is left out on purpose
 * (it is a placeholder in `@evisa/core` policy); the apps add it.
 */ __turbopack_context__.s([
    "commonFaqs",
    ()=>commonFaqs,
    "commonInfoRequestTemplates",
    ()=>commonInfoRequestTemplates,
    "photoRetakeTemplate",
    ()=>photoRetakeTemplate
]);
function commonFaqs(government, document) {
    return [
        {
            q: {
                en: 'Is this the official government site?'
            },
            a: {
                en: `No. We are a private company. We check your details and file the application for you on the official portal. Only ${government} decides and issues ${document}.`
            }
        },
        {
            q: {
                en: 'What happens if the government refuses?'
            },
            a: {
                en: 'We tell you what the government said and what you can do next. The refund policy explains which fees are returned.'
            }
        },
        {
            q: {
                en: 'What do you do with my passport details?'
            },
            a: {
                en: 'We use them only to check and file your application. The privacy page explains how long we keep them and how to ask for a copy or for deletion.'
            }
        }
    ];
}
function commonInfoRequestTemplates() {
    return [
        {
            key: 'passportScanUnclear',
            label: {
                en: 'Passport page unreadable'
            },
            body: {
                en: 'We could not read the passport photo page you uploaded. Please upload a new photo or scan: the whole page, flat, in focus, with no glare and both lines of letters at the bottom visible.'
            }
        },
        {
            key: 'detailsDoNotMatchPassport',
            label: {
                en: 'Details do not match the passport'
            },
            body: {
                en: 'One or more details you typed do not match the passport page you uploaded. Please open the application, check the marked fields against the passport and correct them.'
            }
        },
        {
            key: 'passportValidityTooShort',
            label: {
                en: 'Passport expires too soon'
            },
            body: {
                en: 'The passport on this application does not stay valid long enough for this trip. Please renew it and then update the passport number, dates and photo page.'
            }
        },
        {
            key: 'missingAnswer',
            label: {
                en: 'An answer is missing'
            },
            body: {
                en: 'We need one more detail before we can file. Please open the application and fill in the marked field.'
            }
        }
    ];
}
const photoRetakeTemplate = {
    key: 'photoRetake',
    label: {
        en: 'Photo not acceptable'
    },
    body: {
        en: 'The face photo does not meet the government’s rules. Please upload a recent colour photo: facing the camera, plain white background, no hat or glasses, nobody else in the picture.'
    }
};
}),
"[project]/packages/countries/src/configs/history/index.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Superseded config versions. Orders keep the version they were paid under, so an old version is never
 * deleted: `getCountryVersion(code, version)` serves it from here.
 *
 * To bump a country (say LK from v1 to v2):
 *  1. Copy `configs/lk.ts` to `configs/history/lk.v1.ts`, rename its export to `lkV1`, fix its relative
 *     imports (`../../shared-fields` ...), and add `lkV1` to `HISTORY` below.
 *  2. Edit `configs/lk.ts` and set `version: 2`.
 *  3. Run `pnpm --filter @evisa/countries publish-hashes`.
 *
 * The hash guard covers every file here. If a later change to a shared module (shared fields, service
 * declarations, common content) would alter an old version, the guard fails: write the old value out in
 * full inside the history file so that it stays as it was published.
 *
 * Empty today: no country has been bumped (no order exists yet).
 */ __turbopack_context__.s([
    "HISTORY",
    ()=>HISTORY
]);
const HISTORY = [];
}),
"[project]/packages/countries/src/configs/in.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * India: "coming soon" page only. No form, no price, cannot be ordered.
 *
 * The link is the official host named in the project notes (reference-india-evisa-mock:
 * "Live indianvisaonline.gov.in"). Only the host is recorded there, so the link points at its root;
 * the exact landing page has not been checked.
 */ __turbopack_context__.s([
    "inConfig",
    ()=>inConfig
]);
const inConfig = {
    code: 'IN',
    version: 1,
    availability: 'comingSoon',
    content: {
        name: {
            en: 'India'
        },
        slug: 'india',
        adjective: {
            en: 'Indian'
        },
        summary: {
            en: 'We do not file India e-Visa applications yet. Until we do, apply on the official government site.'
        }
    },
    officialUrl: 'https://indianvisaonline.gov.in/'
};
}),
"[project]/packages/countries/src/configs/lk.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "lk",
    ()=>lk
]);
/**
 * Sri Lanka ETA (Electronic Travel Authorization), eta.gov.lk.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - srilanka-eta-family/targets/live.js: the real application page, read field by field on 2026-11-27
 *    (nothing typed). Field ids in square brackets below come from it.
 *  - srilanka-eta-family/targets/mock.js and srilanka-eta-mock: the local mock (simpler than the live form).
 *  - Memory note reference-srilanka-eta-family: free tourist ETA for Israeli passports since 2026-05-25.
 *
 * NOT verified: the visible labels and their order, the group form, and every page after "Next".
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/common-content.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$service$2d$declarations$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/service-declarations.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/shared-fields.ts [app-rsc] (ecmascript)");
;
;
;
const en = (text)=>({
        en: text
    });
/** The live form is one page; these are its blocks in the order targets/live.js lists the fields. */ const FORM = 'Application form (one page per applicant)';
const COVID = 'COVID-19 vaccination question (pop-up after Next)';
const yesNo = {
    true: 'Yes',
    false: 'No'
};
/**
 * The form ends with an "I confirm ..." tick box. Its exact wording was never recorded, so the text below
 * says so plainly and states the substance. It must be replaced with the portal's own words after a
 * watched filing (a condition for `fieldsVerified`).
 */ const governmentDeclarations = [
    {
        key: 'lkConfirm',
        version: 1,
        source: 'government',
        text: en('The Sri Lankan form ends with a statement that begins "I confirm", which we tick for each traveler. We have not yet recorded its exact words. By accepting, I confirm that the details in this application are true and correct.')
    }
];
const lk = {
    code: 'LK',
    version: 1,
    availability: 'offered',
    content: {
        name: en('Sri Lanka'),
        slug: 'sri-lanka',
        adjective: en('Sri Lankan'),
        summary: en('An electronic travel authorization (ETA) issued by the Sri Lankan government for short tourist visits. We check your application and file it for you.'),
        faqs: [
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commonFaqs"])('the Sri Lankan government', 'the ETA'),
            {
                q: en('Is there a government fee?'),
                a: en('For Israeli passports the government charges nothing for a 30-day tourist ETA (since 25 May 2026). An ETA is still required. You pay only our service fee, shown as a separate line.')
            }
        ],
        infoRequestTemplates: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commonInfoRequestTemplates"])()
    },
    products: [
        {
            code: 'tourist-eta-30',
            name: en('Tourist ETA · 30 days, double entry'),
            entries: 'double',
            /** "The ETA must be used within 3 months of issue" (filler README, read on eta.gov.lk 2026-11-27). */ validityDays: 90,
            stayDays: 30,
            nationalities: [
                'ISR'
            ]
        }
    ],
    fees: {
        service: {
            amount: 9900,
            currency: 'ILS',
            per: 'traveler',
            placeholder: true
        },
        government: [
            {
                product: 'tourist-eta-30',
                nationality: 'ISR',
                amount: 0,
                currency: 'USD',
                per: 'traveler',
                sourceUrl: 'https://eta.gov.lk/etaslvisa/',
                checkedAt: '2026-11-27'
            }
        ]
    },
    timing: {
        earliestDaysBeforeArrival: 90,
        latestDaysBeforeArrival: 7,
        passportValidDays: 183,
        passportValidFrom: 'arrival',
        typicalDecisionDays: 2,
        filingPromiseHours: 16,
        illustrative: [
            'latestDaysBeforeArrival',
            'typicalDecisionDays',
            'filingPromiseHours'
        ]
    },
    fields: [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sharedFields"])({
            surname: {
                page: FORM,
                name: 'Surname [surname]',
                order: 1,
                transform: 'upper'
            },
            givenNames: {
                page: FORM,
                name: 'Other names [othernames]',
                order: 2,
                transform: 'upper'
            },
            dateOfBirth: {
                page: FORM,
                name: 'Date of birth [bdate] (calendar field, mm-dd-yyyy)',
                order: 4,
                transform: 'dateMDY',
                also: [
                    {
                        page: FORM,
                        name: 'Re-enter date of birth [reenteredbdate]',
                        order: 4
                    }
                ]
            },
            sex: {
                page: FORM,
                name: 'Gender [gender]',
                order: 5,
                transform: 'map',
                map: {
                    F: 'Female',
                    M: 'Male'
                }
            },
            nationality: {
                page: FORM,
                name: 'Nationality [national]',
                order: 6,
                transform: 'none'
            },
            'passport.number': {
                page: FORM,
                name: 'Passport number [passportno] (max 12)',
                order: 9,
                transform: 'upper',
                also: [
                    {
                        page: FORM,
                        name: 'Re-enter passport number [reenteredpassportno]',
                        order: 9
                    }
                ]
            },
            'passport.issueDate': {
                page: FORM,
                name: 'Passport issued date [pidate] (mm-dd-yyyy)',
                order: 10,
                transform: 'dateMDY'
            },
            'passport.expiryDate': {
                page: FORM,
                name: 'Passport expiry date [pedate] (mm-dd-yyyy)',
                order: 11,
                transform: 'dateMDY'
            },
            'home.line1': {
                page: FORM,
                name: 'Address line 1 [addone]',
                order: 19,
                transform: 'none'
            },
            'home.line2': {
                page: FORM,
                name: 'Address line 2 [addtwo]',
                order: 20,
                transform: 'none'
            },
            'home.city': {
                page: FORM,
                name: 'City [city]',
                order: 21,
                transform: 'none'
            },
            'home.state': {
                page: FORM,
                name: 'State [state]',
                order: 22,
                transform: 'none'
            },
            'home.zip': {
                page: FORM,
                name: 'Zip code [zipcode]',
                order: 23,
                transform: 'none'
            },
            'home.country': {
                page: FORM,
                name: 'Country [adcountry]',
                order: 24,
                transform: 'none'
            },
            mobile: {
                page: FORM,
                name: 'Mobile number [mobileno]',
                order: 28,
                transform: 'e164'
            }
        }),
        {
            key: 'title',
            label: en('Title'),
            scope: 'country',
            level: 'traveler',
            type: 'select',
            required: true,
            options: [
                {
                    value: 'MR',
                    label: en('Mr')
                },
                {
                    value: 'MRS',
                    label: en('Mrs')
                },
                {
                    value: 'MS',
                    label: en('Ms')
                },
                {
                    value: 'MISS',
                    label: en('Miss')
                },
                {
                    value: 'DR',
                    label: en('Dr')
                },
                {
                    value: 'MASTER',
                    label: en('Master (a boy)')
                }
            ],
            official: {
                page: FORM,
                name: 'Title [title] (visible option text not recorded; option values MR=01 MRS=02 MISS=03 MS=04 MASTER=05 DR=07)',
                order: 3,
                transform: 'map',
                map: {
                    MR: 'MR',
                    MRS: 'MRS',
                    MS: 'MS',
                    MISS: 'MISS',
                    DR: 'DR',
                    MASTER: 'MASTER'
                }
            }
        },
        {
            key: 'countryOfBirth',
            label: en('Country of birth'),
            scope: 'country',
            level: 'traveler',
            type: 'country',
            required: true,
            sensitive: true,
            official: {
                page: FORM,
                name: 'Country of birth [conbirth]',
                order: 7,
                transform: 'none'
            }
        },
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["occupation"])({
            page: FORM,
            name: 'Occupation [occupation]',
            order: 8,
            transform: 'none'
        }),
        {
            key: 'trip.last14DaysCountry',
            label: en('Country you will be in during the 14 days before you arrive'),
            hint: en('Usually the country you live in.'),
            scope: 'country',
            level: 'trip',
            type: 'country',
            required: true,
            official: {
                page: FORM,
                name: 'Country of the last 14 days [fromDeparture]',
                order: 12,
                transform: 'none'
            }
        },
        {
            key: 'trip.arrivalDate',
            label: en('Arrival date'),
            scope: 'country',
            level: 'trip',
            type: 'date',
            required: true,
            rules: [
                {
                    name: 'notPast'
                }
            ],
            official: {
                page: FORM,
                name: 'Intended arrival date [iadate] (mm-dd-yyyy)',
                order: 14,
                transform: 'dateMDY'
            }
        },
        {
            key: 'trip.departureDate',
            label: en('Departure date'),
            hint: en('The government form does not ask for it. We use it to check the stay is 30 days or less.'),
            scope: 'country',
            level: 'trip',
            type: 'date',
            required: true,
            rules: [
                {
                    name: 'notBeforeField',
                    params: {
                        field: 'trip.arrivalDate'
                    }
                },
                {
                    name: 'maxDaysAfter',
                    params: {
                        days: 30,
                        on: 'arrival'
                    }
                }
            ]
        },
        {
            key: 'trip.purpose',
            label: en('Purpose of visit'),
            scope: 'country',
            level: 'trip',
            type: 'select',
            required: true,
            options: [
                {
                    value: 'sightseeing',
                    label: en('Sightseeing or holiday')
                },
                {
                    value: 'visiting_friends_relatives',
                    label: en('Visiting friends and relatives')
                }
            ],
            official: {
                page: FORM,
                name: 'Purpose of visit [puofvisit]',
                order: 15,
                transform: 'map',
                map: {
                    sightseeing: 'Sightseeing or Holidaying',
                    visiting_friends_relatives: 'Visiting friends and relatives'
                }
            }
        },
        {
            key: 'trip.departureCity',
            label: en('City you fly from (optional)'),
            scope: 'country',
            level: 'trip',
            type: 'latinText',
            required: false,
            official: {
                page: FORM,
                name: 'Departure city [depcity]',
                order: 16,
                transform: 'none'
            }
        },
        {
            key: 'trip.airline',
            label: en('Airline (optional)'),
            scope: 'country',
            level: 'trip',
            type: 'latinText',
            required: false,
            official: {
                page: FORM,
                name: 'Airline [airline]',
                order: 17,
                transform: 'none'
            }
        },
        {
            key: 'trip.flightNumber',
            label: en('Flight number (optional)'),
            scope: 'country',
            level: 'trip',
            type: 'text',
            required: false,
            official: {
                page: FORM,
                name: 'Flight number [flightno]',
                order: 18,
                transform: 'upper'
            }
        },
        {
            key: 'trip.addressInSriLanka',
            label: en('Where you will stay in Sri Lanka'),
            hint: en('Hotel name, street and city.'),
            scope: 'country',
            level: 'trip',
            type: 'textarea',
            required: true,
            rules: [
                {
                    name: 'latinOnly'
                },
                {
                    name: 'maxLength',
                    params: {
                        max: 200
                    }
                }
            ],
            official: {
                page: FORM,
                name: 'Address in Sri Lanka [addinsl]',
                order: 25,
                transform: 'none'
            }
        },
        {
            key: 'phone',
            label: en('Contact telephone for the order'),
            hint: en('With the country code. Can be the same as the lead traveler’s mobile.'),
            scope: 'country',
            level: 'trip',
            type: 'phone',
            required: true,
            official: {
                page: FORM,
                name: 'Telephone number [telephon] (required)',
                order: 27,
                transform: 'e164'
            }
        },
        {
            key: 'visaQuestions.hasResidenceVisa',
            sensitive: true,
            label: en('Does this traveler hold a valid Sri Lankan residence visa?'),
            scope: 'country',
            level: 'traveler',
            type: 'boolean',
            required: true,
            rules: [
                {
                    name: 'oneOf',
                    params: {
                        values: [
                            false
                        ]
                    },
                    message: en('We cannot file an ETA online for someone who holds a residence visa.')
                }
            ],
            official: {
                page: FORM,
                name: 'Question 1 (residence visa) [QN1]',
                order: 29,
                transform: 'map',
                map: yesNo
            }
        },
        {
            key: 'visaQuestions.inSriLankaNow',
            sensitive: true,
            label: en('Is this traveler already in Sri Lanka?'),
            scope: 'country',
            level: 'traveler',
            type: 'boolean',
            required: true,
            rules: [
                {
                    name: 'oneOf',
                    params: {
                        values: [
                            false
                        ]
                    },
                    message: en('We cannot file an ETA online for someone who is already in Sri Lanka.')
                }
            ],
            official: {
                page: FORM,
                name: 'Question 2 (already in Sri Lanka) [QN2]',
                order: 30,
                transform: 'map',
                map: yesNo
            }
        },
        {
            key: 'visaQuestions.hasMultipleEntryVisa',
            sensitive: true,
            label: en('Does this traveler hold a multiple-entry visa to Sri Lanka?'),
            scope: 'country',
            level: 'traveler',
            type: 'boolean',
            required: true,
            rules: [
                {
                    name: 'oneOf',
                    params: {
                        values: [
                            false
                        ]
                    },
                    message: en('We cannot file an ETA online for someone who holds a multiple-entry visa.')
                }
            ],
            official: {
                page: FORM,
                name: 'Question 3 (multiple-entry visa) [QN3]',
                order: 31,
                transform: 'map',
                map: yesNo
            }
        },
        {
            key: 'covidVaccinated',
            sensitive: true,
            label: en('Is this traveler vaccinated against COVID-19?'),
            hint: en('The government form asks this after the main page. We pass on your answer as you give it.'),
            scope: 'country',
            level: 'traveler',
            type: 'boolean',
            required: true,
            official: {
                page: COVID,
                name: 'Vaccinated? Yes / No',
                order: 1,
                transform: 'map',
                map: yesNo
            }
        }
    ],
    documents: [
        {
            kind: 'passportPage',
            label: en('Passport photo page'),
            hint: en('The government asks for no upload. We use it only to check your details before filing.'),
            required: true,
            accept: [
                'image/jpeg',
                'image/png',
                'image/heic',
                'application/pdf'
            ],
            maxBytes: 10 * 1024 * 1024,
            sentToGovernment: false
        }
    ],
    declarations: [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$service$2d$declarations$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["serviceDeclarations"])('the government of Sri Lanka'),
        ...governmentDeclarations
    ],
    portal: {
        officialUrl: 'https://eta.gov.lk/etaslvisa/',
        filingUnit: 'group',
        maxGroup: 10,
        steps: [
            {
                key: 'openApply',
                label: en('Open the official ETA site and choose Apply'),
                kind: 'navigate',
                byHand: false
            },
            {
                key: 'acceptTerms',
                label: en('Read the Terms & Conditions and choose "I Agree"'),
                kind: 'terms',
                byHand: true
            },
            {
                key: 'chooseApplication',
                label: en('Under Tourist ETA choose "Apply for an Individual" (1 traveler) or "Apply for a Group" (2 to 10 travelers)'),
                kind: 'navigate',
                byHand: false
            },
            {
                key: 'fillApplicants',
                label: en('Fill the application form for each traveler. Requested visa days: 30. Email (entered twice): this order’s agency mailbox address'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'confirmDetails',
                label: en('Tick "I confirm" under the form and click Next, only after checking the traveler accepted the declarations on our site'),
                kind: 'declaration',
                byHand: true
            },
            {
                key: 'covidQuestion',
                label: en('Answer the COVID-19 vaccination question with the traveler’s own answer'),
                kind: 'declaration',
                byHand: true
            },
            {
                key: 'captcha',
                label: en('Solve the reCAPTCHA'),
                kind: 'captcha',
                byHand: true
            },
            {
                key: 'review',
                label: en('Check every field against the passport, especially passport number, nationality and date of birth'),
                kind: 'review',
                byHand: true
            },
            {
                key: 'finalSubmit',
                label: en('Submit the application'),
                kind: 'finalSubmit',
                byHand: true
            },
            {
                key: 'payment',
                label: en('Government fee: none expected for Israeli passports. If the portal shows a fee, stop and pay it on the company card'),
                kind: 'payment',
                byHand: true
            },
            {
                key: 'recordReference',
                label: en('Copy the reference number from the acknowledgement into the filing'),
                kind: 'navigate',
                byHand: true
            }
        ],
        pages: [
            FORM,
            COVID
        ],
        termsCheckedAt: null,
        /** True while plan decision 3's default stands: the agent types the order's agency mailbox on the form. */ needsMailbox: true
    },
    verification: {
        fieldsVerified: false,
        eligibilityCheckedAt: '2026-11-27',
        notes: [
            'Drafted from the family filler’s live map (application page read on 2026-11-27, nothing typed) and the local mock. No real filing has been watched.',
            'Unverified: the visible labels and field order (ids in [brackets] are from the page source); option texts for title, gender, purpose and the country lists (ISO-3 codes are the option values; the visible text is not recorded); exact wording of questions 1 to 3 and of the "I confirm" statement; the COVID-19 question; the whole group form; every page after Next (CAPTCHA position, review, submit, acknowledgement).',
            'Whether departure city, airline and flight number are all optional is unverified (only the flight number is recorded as optional).',
            'Conditions for fieldsVerified: replace the "lkConfirm" declaration with the portal\u2019s exact "I confirm" wording; record the wording of questions 1 to 3 and of the COVID-19 question; record any declaration box on the review page.',
            'Names and passport numbers are sent in capitals: our choice, as passports print them; the filler sends them as typed.',
            'Timing is illustrative except the passport rule (6 months from arrival) and the 3-month use window: latest apply day, typical decision time and the filing promise are placeholders.',
            'Portal terms of use have not been read and recorded (termsCheckedAt is null).'
        ].join(' ')
    }
};
}),
"[project]/packages/countries/src/configs/ma.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ma",
    ()=>ma
]);
/**
 * Morocco eVisa, acces-maroc.ma.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - morocco-evisa-family/targets/live.js: option texts of the home-page eligibility check, the page
 *    sequence, the field groups and the dd/MM/yyyy date format, seen during one real application on
 *    2026-11-27. Names in [brackets] are the form's own model names from that file.
 *  - morocco-evisa-family/fill.js: the seven travel conditions as recorded there.
 *  - morocco-evisa-mock: the local mock (sex, issuing authority and address in Morocco come from it).
 *  - Memory note reference-morocco-evisa-portal: fees seen on the portal on 2026-11-27.
 *
 * NOT verified: visible labels, field order, where sex and the address in Morocco sit on the live form,
 * how family members are added, the attachments page, review and payment.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/common-content.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$service$2d$declarations$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/service-declarations.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/shared-fields.ts [app-rsc] (ecmascript)");
;
;
;
const en = (text)=>({
        en: text
    });
const CHECK = 'Home page: "Do I need a visa?" check';
const PERSONAL = 'Personal information';
const PASSPORT = 'Personal information: passport';
const TRIP = 'Further information: trip';
const ELIGIBILITY = 'Eligibility (first step of the form)';
/** Every page the portal shows, in its order. Pages without a mapped field are listed too. */ const PAGES = [
    CHECK,
    'Email verification',
    ELIGIBILITY,
    'Travel conditions',
    PERSONAL,
    PASSPORT,
    TRIP,
    'Attachments'
];
const MB = 1024 * 1024;
/**
 * The seven statements the portal makes the applicant tick ("Travel Conditions" page), copied word for
 * word from the family filler's fill.js (not from the live page). They are shown to the traveler, who accepts them for everyone on the
 * order, so the agent never ticks a statement the traveler did not make.
 */ const travelConditions = [
    {
        key: 'maRefusedNotRefundable',
        version: 1,
        source: 'government',
        text: en('Any refused request is non-refundable')
    },
    {
        key: 'maTravelingForTourism',
        version: 1,
        source: 'government',
        text: en('I am traveling for tourism purposes')
    },
    {
        key: 'maInformationAccurate',
        version: 1,
        source: 'government',
        text: en('I certify the accuracy of the information provided; in case of error my request will be refused')
    },
    {
        key: 'maPassportValidOnExit',
        version: 1,
        source: 'government',
        text: en('I have a valid passport when leaving Morocco')
    },
    {
        key: 'maHotelOrInvitation',
        version: 1,
        source: 'government',
        text: en('I have hotel reservation or an invitation')
    },
    {
        key: 'maReturnTicket',
        version: 1,
        source: 'government',
        text: en('I have return ticket')
    },
    {
        key: 'maSufficientFunds',
        version: 1,
        source: 'government',
        text: en('I have sufficient financial means (70 EUR per day minimum)')
    }
];
const ma = {
    code: 'MA',
    version: 1,
    availability: 'offered',
    content: {
        name: en('Morocco'),
        slug: 'morocco',
        adjective: en('Moroccan'),
        summary: en('An electronic visa issued by the Moroccan government for short tourist visits. We check your application and file it for you.'),
        faqs: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commonFaqs"])('the Moroccan government', 'the eVisa'),
        infoRequestTemplates: [
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commonInfoRequestTemplates"])(),
            __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["photoRetakeTemplate"]
        ]
    },
    products: [
        {
            code: 'evisa-standard',
            name: en('eVisa · single entry, standard processing (about 3 business days)'),
            entries: 'single',
            validityDays: 180,
            stayDays: 30,
            nationalities: [
                'ISR'
            ]
        },
        {
            code: 'evisa-express',
            name: en('eVisa · single entry, express processing (about 1 business day)'),
            entries: 'single',
            validityDays: 180,
            stayDays: 30,
            nationalities: [
                'ISR'
            ]
        }
    ],
    fees: {
        service: {
            amount: 9900,
            currency: 'ILS',
            per: 'traveler',
            placeholder: true
        },
        government: [
            {
                product: 'evisa-standard',
                nationality: 'ISR',
                amount: 77000,
                currency: 'MAD',
                per: 'traveler',
                sourceUrl: 'https://www.acces-maroc.ma',
                checkedAt: '2026-11-27'
            },
            {
                product: 'evisa-express',
                nationality: 'ISR',
                amount: 110000,
                currency: 'MAD',
                per: 'traveler',
                sourceUrl: 'https://www.acces-maroc.ma',
                checkedAt: '2026-11-27'
            }
        ]
    },
    timing: {
        earliestDaysBeforeArrival: 150,
        latestDaysBeforeArrival: 7,
        /**
     * Official rule: valid 90 days or more from the application day, and past the departure date. The
     * schema counts from arrival or exit only, so the stored rule is the half it can express (valid on
     * exit). The 90-day half is an agent check in the review step. Marked illustrative.
     */ passportValidDays: 0,
        passportValidFrom: 'exit',
        /** Standard processing. Express is about 1 business day; the schema has one number per country. */ typicalDecisionDays: 3,
        filingPromiseHours: 16,
        illustrative: [
            'earliestDaysBeforeArrival',
            'latestDaysBeforeArrival',
            'passportValidDays',
            'typicalDecisionDays',
            'filingPromiseHours'
        ]
    },
    fields: [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sharedFields"])({
            nationality: {
                page: CHECK,
                name: 'Nationality (first list)',
                order: 1,
                transform: 'map',
                map: {
                    ISR: 'ISRAEL'
                },
                also: [
                    {
                        page: ELIGIBILITY,
                        name: 'Nationality [nationaliteActuel]',
                        order: 1
                    },
                    {
                        page: PERSONAL,
                        name: 'Nationality [nationaliteActuel]',
                        order: 7
                    }
                ]
            },
            'home.country': {
                page: CHECK,
                name: 'Country of residence (second list)',
                order: 2,
                transform: 'map',
                map: {
                    ISR: 'ISRAEL'
                },
                also: [
                    {
                        page: ELIGIBILITY,
                        name: 'Country of residence [refPaysResidence]',
                        order: 2
                    }
                ]
            },
            'passport.type': {
                page: CHECK,
                name: 'Passport type (third list)',
                order: 3,
                transform: 'map',
                map: {
                    ordinary: 'ORDINARY PASSPORT'
                },
                also: [
                    {
                        page: ELIGIBILITY,
                        name: 'Passport type [refTypePasseport]',
                        order: 4
                    },
                    {
                        page: PASSPORT,
                        name: 'Passport type [refTypePasseport]',
                        order: 1
                    }
                ]
            },
            surname: {
                page: PERSONAL,
                name: 'Surname [nom]',
                order: 1,
                transform: 'upper'
            },
            givenNames: {
                page: PERSONAL,
                name: 'Given names [prenom]',
                order: 2,
                transform: 'upper'
            },
            dateOfBirth: {
                page: PERSONAL,
                name: 'Date of birth [dateNaissance] (dd/MM/yyyy)',
                order: 3,
                transform: 'dateDMYSlash',
                // The Eligibility step asks for it first: the emailed link carries no date of birth.
                also: [
                    {
                        page: ELIGIBILITY,
                        name: 'Date of birth [dateNaissance] (dd/MM/yyyy)',
                        order: 3
                    }
                ]
            },
            mobile: {
                page: PERSONAL,
                name: 'Telephone [telephone] (pick the country in the flag list, then the national number)',
                order: 5,
                transform: 'e164'
            },
            sex: {
                page: PERSONAL,
                name: 'Sex (from the mock; not seen on the live form)',
                order: 9,
                transform: 'map',
                map: {
                    F: 'Female',
                    M: 'Male'
                }
            },
            'passport.number': {
                page: PASSPORT,
                name: 'Passport number [numPasseport]',
                order: 2,
                transform: 'upper'
            },
            'passport.issueDate': {
                page: PASSPORT,
                name: 'Date of issue [dateDelivrance] (dd/MM/yyyy)',
                order: 4,
                transform: 'dateDMYSlash'
            },
            'passport.expiryDate': {
                page: PASSPORT,
                name: 'Date of expiry [dateExpiration] (dd/MM/yyyy)',
                order: 5,
                transform: 'dateDMYSlash'
            }
        }),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["placeOfBirth"])({
            page: PERSONAL,
            name: 'Place of birth [lieuNaissance]',
            order: 4,
            transform: 'none'
        }),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["occupation"])({
            page: PERSONAL,
            name: 'Profession [refProfession] (a list of 124 options on the live form: choose the closest; "Employee" exists)',
            order: 8,
            transform: 'none'
        }),
        {
            key: 'passport.issuingCountry',
            label: en('Country that issued the passport'),
            scope: 'country',
            level: 'traveler',
            type: 'country',
            required: true,
            sensitive: true,
            official: {
                page: PASSPORT,
                name: 'Country of issue [refPaysDelivrance]',
                order: 3,
                transform: 'map',
                map: {
                    ISR: 'ISRAEL'
                }
            }
        },
        {
            key: 'trip.purpose',
            label: en('Purpose of the trip'),
            hint: en('We file tourist eVisas only.'),
            scope: 'country',
            level: 'trip',
            type: 'select',
            required: true,
            options: [
                {
                    value: 'tourism',
                    label: en('Tourism')
                }
            ],
            official: {
                page: CHECK,
                name: 'Purpose (fifth list)',
                order: 5,
                transform: 'map',
                map: {
                    tourism: 'TOURIST'
                }
            }
        },
        {
            key: 'trip.arrivalDate',
            label: en('Arrival date'),
            scope: 'country',
            level: 'trip',
            type: 'date',
            required: true,
            rules: [
                {
                    name: 'notPast'
                }
            ],
            official: {
                page: TRIP,
                name: 'Arrival date [dateArrivee] (dd/MM/yyyy)',
                order: 1,
                transform: 'dateDMYSlash'
            }
        },
        {
            key: 'trip.departureDate',
            label: en('Departure date'),
            scope: 'country',
            level: 'trip',
            type: 'date',
            required: true,
            rules: [
                {
                    name: 'notBeforeField',
                    params: {
                        field: 'trip.arrivalDate'
                    }
                },
                {
                    name: 'maxDaysAfter',
                    params: {
                        days: 30,
                        on: 'arrival'
                    }
                }
            ],
            official: {
                page: TRIP,
                name: 'Exit date [dateSortie] (dd/MM/yyyy)',
                order: 2,
                transform: 'dateDMYSlash'
            }
        },
        {
            key: 'trip.addressInMorocco',
            label: en('Where you will stay in Morocco'),
            hint: en('Hotel name, street and city.'),
            scope: 'country',
            level: 'trip',
            type: 'textarea',
            required: true,
            rules: [
                {
                    name: 'latinOnly'
                },
                {
                    name: 'maxLength',
                    params: {
                        max: 200
                    }
                }
            ],
            official: {
                page: TRIP,
                name: 'Address in Morocco (from the mock; not seen on the live form)',
                order: 3,
                transform: 'none'
            }
        },
        {
            key: 'trip.entryPoint',
            label: en('Port of entry (optional)'),
            hint: en('The airport or port where you will enter Morocco. Helps us if the government asks.'),
            scope: 'country',
            level: 'trip',
            type: 'latinText',
            required: false
        },
        {
            key: 'trip.flightNumbers',
            label: en('Flight numbers (optional)'),
            scope: 'country',
            level: 'trip',
            type: 'text',
            required: false
        }
    ],
    documents: [
        {
            kind: 'photo',
            label: en('Face photo'),
            hint: en('A colour photo taken in the last 6 months, on a plain white background. You can take it with your phone.'),
            required: true,
            accept: [
                'image/jpeg',
                'image/png',
                'image/heic'
            ],
            maxBytes: 10 * MB,
            sentToGovernment: true,
            convertTo: 'jpeg',
            maxOutputBytes: 1 * MB,
            /** 35 x 45 mm at 300 dpi, as the filler's crop_photo.py produces. */ photo: {
                widthPx: 413,
                heightPx: 531,
                background: 'plain white'
            }
        },
        {
            kind: 'passportPage',
            label: en('Passport photo page'),
            hint: en('A photo or scan of the whole photo page.'),
            required: true,
            accept: [
                'image/jpeg',
                'image/png',
                'image/heic',
                'application/pdf'
            ],
            maxBytes: 10 * MB,
            sentToGovernment: true,
            convertTo: 'pdf',
            maxOutputBytes: 1 * MB
        }
    ],
    declarations: [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$service$2d$declarations$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["serviceDeclarations"])('the government of Morocco'),
        ...travelConditions
    ],
    portal: {
        officialUrl: 'https://www.acces-maroc.ma',
        filingUnit: 'family',
        // No maxGroup: the live limit on family size is unknown (the mock's 5 companions is its own choice).
        pages: PAGES,
        steps: [
            {
                key: 'eligibilityCheck',
                label: en('On the home page fill "Do I need a visa?": nationality, residence, passport type, event: No, purpose, other visa: NONE. Click CHECK, then "Apply for eVisa"'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'enterEmail',
                label: en('Type this order’s agency mailbox address twice'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'acceptTerms',
                label: en('Read the General Terms and tick the box'),
                kind: 'terms',
                byHand: true
            },
            {
                key: 'captcha',
                label: en('Solve the CAPTCHA if one is shown, then click Enter'),
                kind: 'captcha',
                byHand: true
            },
            {
                key: 'openEmailLink',
                label: en('Open the link the portal emailed to the agency mailbox'),
                kind: 'emailLink',
                byHand: true
            },
            {
                key: 'oneTimeCode',
                label: en('Type the 6-digit code from the second email (valid 10 minutes) and click Verify'),
                kind: 'otp',
                byHand: true
            },
            {
                key: 'confirmEligibility',
                label: en('Eligibility step: check the pre-filled values, type the date of birth (the link does not carry it) and click Next'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'travelConditions',
                label: en('Tick the seven travel conditions, only after checking the traveler accepted all seven on our site'),
                kind: 'declaration',
                byHand: true
            },
            {
                key: 'personalInformation',
                label: en('Fill Personal Information for the lead applicant. Clicking Next creates the request code: copy it into the filing'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'furtherInformation',
                label: en('Fill Further Information: trip dates and address, processing speed as paid (standard or express), and add each family member'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'attachments',
                label: en('Attachments: upload the PHOTO (JPG) and PASSPORT (PDF) for each person, then Save'),
                kind: 'upload',
                byHand: false
            },
            {
                key: 'review',
                label: en('Check every field against the passports, and that each passport is valid at least 90 days from today. Validation is final and the fee is not refunded'),
                kind: 'review',
                byHand: true
            },
            {
                key: 'finalSubmit',
                label: en('Validate the application'),
                kind: 'finalSubmit',
                byHand: true
            },
            {
                key: 'payment',
                label: en('Pay the government fee on the Treasury payment page with the company card, including the bank’s 3-D Secure code'),
                kind: 'payment',
                byHand: true
            },
            {
                key: 'recordReference',
                label: en('Copy the application number from the page or the confirmation email into the filing'),
                kind: 'navigate',
                byHand: true
            }
        ],
        /** "Conditions utilisation eVisa", read on 2026-11-27 (family filler README). */ termsCheckedAt: '2026-11-27',
        needsMailbox: true
    },
    verification: {
        fieldsVerified: false,
        eligibilityCheckedAt: '2026-11-27',
        notes: [
            'Drafted from the family filler’s live notes (one real application on 2026-11-27 reached Personal Information) and the local mock. The field list has not been confirmed by a watched filing.',
            'Unverified: visible labels and field order (names in [brackets] are the form’s model names); whether the live form asks for sex and the address in Morocco (both come from the mock only); the passport block’s page; the profession list (124 options, only "Employee" recorded); country of issue is a country list on the live form (we ask for the issuing country; the free-text issuing authority is used by the mock only); how family members are added; the Attachments page; review, validation and payment; whether a CAPTCHA appears on the email step.',
            'The seven travel conditions are copied word for word from the filler, not from the live page. Conditions for fieldsVerified: compare them with the live page, and record any declaration box on the review page (the mock has one).',
            'The telephone is sent as +972...; the live widget wants the country picked from a flag list and the national number typed. Names and passport numbers are sent in capitals: our choice.',
            'The live limit on family size is unknown, so no limit is set. Timing is illustrative except the 30-day stay and the 180-day validity. The official passport rule is 90 days from the application day and valid past departure; the config stores only "valid on exit" (the schema cannot count from the application day) and the agent checks the 90 days at review. The decision time is the standard one; express is about 1 business day.',
            'Fees were seen on the portal on 2026-11-27. The traveler’s own email is not typed on the portal: the agency mailbox is (plan decision 3, pending).'
        ].join(' ')
    }
};
}),
"[project]/packages/countries/src/configs/tz.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Tanzania: "coming soon" page only. No form, no price, cannot be ordered.
 *
 * PLACEHOLDER LINK: the project notes record no official government link for Tanzania's e-visa, and
 * this package never looks one up on the web. `officialUrl` below is a marked placeholder on the
 * reserved `.invalid` domain, flagged with `officialUrlPlaceholder: true` so that pages show no link
 * (the public projection carries the flag); it must be replaced (by someone who reads the official site in a normal
 * browser) before the page is published.
 */ __turbopack_context__.s([
    "tz",
    ()=>tz
]);
const tz = {
    code: 'TZ',
    version: 1,
    availability: 'comingSoon',
    content: {
        name: {
            en: 'Tanzania'
        },
        slug: 'tanzania',
        adjective: {
            en: 'Tanzanian'
        },
        summary: {
            en: 'We do not file Tanzania visa applications yet. Until we do, apply on the official government site.'
        }
    },
    officialUrl: 'https://placeholder.invalid/tanzania-official-evisa-link-not-recorded',
    officialUrlPlaceholder: true
};
}),
"[project]/packages/countries/src/configs/vn.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "vn",
    ()=>vn
]);
/**
 * Vietnam e-visa, evisa.gov.vn. One application, one record code and one fee per person.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - vietnam-evisa-family/targets/live.js: the live form's sections and label keys, read from public
 *    pages on 2026-11-27 (nothing typed). The form itself has never been seen filled.
 *  - vietnam-evisa-family/fill.js: the six-statement declaration as recorded there.
 *  - vietnam-evisa-mock: the local mock (simpler: no emergency contact, employer or expenses).
 *
 * NOT verified: every label, the field order, the option lists (ports, provinces, wards) and the live
 * questions listed in the assumptions file that this config does not ask yet.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/common-content.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$service$2d$declarations$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/service-declarations.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/shared-fields.ts [app-rsc] (ecmascript)");
;
;
;
const en = (text)=>({
        en: text
    });
const PERSONAL = 'Personal information';
const REQUESTED = 'Requested information';
const PASSPORT = 'Passport';
const CONTACT = 'Contact';
const OCCUPATION = 'Occupation';
const TRIP = 'Trip';
const EXPENSES = 'Trip expenses';
const MB = 1024 * 1024;
/** Designated border gates the mock knows (an illustrative subset; the official list is longer). */ const PORTS = [
    {
        value: 'SGN',
        name: 'Tan Son Nhat International Airport'
    },
    {
        value: 'HAN',
        name: 'Noi Bai International Airport'
    },
    {
        value: 'DAD',
        name: 'Da Nang International Airport'
    },
    {
        value: 'PQC',
        name: 'Phu Quoc International Airport'
    },
    {
        value: 'MOC_BAI',
        name: 'Moc Bai Landport'
    },
    {
        value: 'HAI_PHONG',
        name: 'Hai Phong Seaport'
    }
];
const portOptions = PORTS.map((p)=>({
        value: p.value,
        label: en(p.name)
    }));
const portMap = Object.fromEntries(PORTS.map((p)=>[
        p.value,
        p.name
    ]));
/** Provinces the mock knows (illustrative subset). */ const PROVINCES = [
    'Ha Noi',
    'Ho Chi Minh City',
    'Da Nang',
    'Khanh Hoa',
    'Kien Giang',
    'Quang Ninh',
    'Lam Dong'
];
function text(key, label, required, official, extra = {}) {
    return {
        key,
        label: en(label),
        scope: 'country',
        level: 'traveler',
        type: 'latinText',
        required,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 120
                }
            }
        ],
        official,
        ...extra
    };
}
/**
 * The portal's declaration, copied word for word from the family filler's fill.js (not from the live page),
 * plus the trip section's residence commitment, whose exact wording was never recorded. Shown to the traveler.
 */ const governmentDeclaration = [
    {
        key: 'vnInformationTrue',
        version: 1,
        source: 'government',
        text: en('All information is true, complete and in English (dishonest information = refusal).')
    },
    {
        key: 'vnOutsideVietnam',
        version: 1,
        source: 'government',
        text: en('I am currently outside Viet Nam.')
    },
    {
        key: 'vnDesignatedGates',
        version: 1,
        source: 'government',
        text: en('I will enter and exit only through the designated international border gates.')
    },
    {
        key: 'vnNotArticle8',
        version: 1,
        source: 'government',
        text: en('I am not in Article 8 clauses 1-4 (official delegations, diplomatic missions and their staff/visitors).')
    },
    {
        key: 'vnComplyWithLaw',
        version: 1,
        source: 'government',
        text: en('I will comply with Vietnamese law upon entry.')
    },
    {
        key: 'vnReadInstructions',
        version: 1,
        source: 'government',
        text: en('I have read the instructions carefully.')
    },
    {
        key: 'vnDeclareResidence',
        version: 1,
        source: 'government',
        text: en('The Vietnamese form includes a commitment to declare temporary residence in Viet Nam, which we tick for each traveler. We have not yet recorded its exact words. By accepting, I commit to declare my temporary residence in Viet Nam as Vietnamese law requires.')
    }
];
const vn = {
    code: 'VN',
    version: 1,
    availability: 'offered',
    content: {
        name: en('Vietnam'),
        slug: 'vietnam',
        adjective: en('Vietnamese'),
        summary: en('An electronic visa issued by the Vietnamese government for stays of up to 90 days. Each traveler gets their own application. We check it and file it for you.'),
        faqs: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commonFaqs"])('the Vietnamese government', 'the e-visa'),
        infoRequestTemplates: [
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["commonInfoRequestTemplates"])(),
            __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$common$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["photoRetakeTemplate"]
        ]
    },
    products: [
        {
            code: 'evisa-single',
            name: en('E-visa · single entry, up to 90 days'),
            entries: 'single',
            validityDays: 90,
            stayDays: 90,
            nationalities: [
                'ISR'
            ]
        },
        {
            code: 'evisa-multiple',
            name: en('E-visa · multiple entry, up to 90 days'),
            entries: 'multiple',
            validityDays: 90,
            stayDays: 90,
            nationalities: [
                'ISR'
            ]
        }
    ],
    fees: {
        service: {
            amount: 9900,
            currency: 'ILS',
            per: 'traveler',
            placeholder: true
        },
        government: [
            {
                product: 'evisa-single',
                nationality: 'ISR',
                amount: 2500,
                currency: 'USD',
                per: 'traveler',
                sourceUrl: 'https://evisa.gov.vn/',
                checkedAt: '2026-11-27'
            },
            {
                product: 'evisa-multiple',
                nationality: 'ISR',
                amount: 5000,
                currency: 'USD',
                per: 'traveler',
                sourceUrl: 'https://evisa.gov.vn/',
                checkedAt: '2026-11-27'
            }
        ]
    },
    timing: {
        earliestDaysBeforeArrival: 90,
        latestDaysBeforeArrival: 7,
        passportValidDays: 30,
        passportValidFrom: 'exit',
        typicalDecisionDays: 3,
        filingPromiseHours: 16,
        illustrative: [
            'earliestDaysBeforeArrival',
            'latestDaysBeforeArrival',
            'passportValidDays',
            'filingPromiseHours'
        ]
    },
    fields: [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sharedFields"])({
            surname: {
                page: PERSONAL,
                name: 'Surname',
                order: 1,
                transform: 'upper'
            },
            givenNames: {
                page: PERSONAL,
                name: 'Middle and given name',
                order: 2,
                transform: 'upper'
            },
            sex: {
                page: PERSONAL,
                name: 'Sex',
                order: 3,
                transform: 'map',
                map: {
                    F: 'Female',
                    M: 'Male'
                }
            },
            dateOfBirth: {
                page: PERSONAL,
                name: 'Date of birth (choose "full date"; dd/mm/yyyy)',
                order: 4,
                transform: 'dateDMYSlash'
            },
            nationality: {
                page: PERSONAL,
                name: 'Nationality',
                order: 5,
                transform: 'map',
                map: {
                    ISR: 'Israel'
                }
            },
            'passport.number': {
                page: PASSPORT,
                name: 'Passport number',
                order: 1,
                transform: 'upper'
            },
            'passport.type': {
                page: PASSPORT,
                name: 'Type',
                order: 2,
                transform: 'map',
                map: {
                    ordinary: 'Ordinary passport'
                }
            },
            'passport.issuingAuthority': {
                page: PASSPORT,
                name: 'Place of issue',
                order: 3,
                transform: 'none'
            },
            'passport.issueDate': {
                page: PASSPORT,
                name: 'Date of issue (dd/mm/yyyy)',
                order: 4,
                transform: 'dateDMYSlash'
            },
            'passport.expiryDate': {
                page: PASSPORT,
                name: 'Expiry date (dd/mm/yyyy)',
                order: 5,
                transform: 'dateDMYSlash'
            },
            homeAddress: {
                page: CONTACT,
                name: 'Permanent residential address',
                order: 1,
                transform: 'none',
                also: [
                    {
                        page: CONTACT,
                        name: 'Contact address',
                        order: 2
                    }
                ]
            },
            mobile: {
                page: CONTACT,
                name: 'Phone',
                order: 3,
                transform: 'e164'
            }
        }),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["placeOfBirth"])({
            page: PERSONAL,
            name: 'Place of birth',
            order: 8,
            transform: 'none'
        }),
        text('religion', 'Religion', true, {
            page: PERSONAL,
            name: 'Religion',
            order: 9,
            transform: 'none'
        }, {
            hint: en('Write "None" if you have none. The government form asks this of every applicant.'),
            sensitive: true
        }),
        text('emergencyContact.fullName', 'Emergency contact: full name', true, {
            page: CONTACT,
            name: 'Emergency contact: full name',
            order: 4,
            transform: 'none'
        }, {
            hint: en('Someone who is not traveling with you.'),
            sensitive: true
        }),
        text('emergencyContact.address', 'Emergency contact: address', true, {
            page: CONTACT,
            name: 'Emergency contact: address',
            order: 5,
            transform: 'none'
        }, {
            sensitive: true
        }),
        {
            key: 'emergencyContact.phone',
            sensitive: true,
            label: en('Emergency contact: phone'),
            scope: 'country',
            level: 'traveler',
            type: 'phone',
            required: true,
            official: {
                page: CONTACT,
                name: 'Emergency contact: phone',
                order: 6,
                transform: 'e164'
            }
        },
        text('emergencyContact.relationship', 'Emergency contact: relationship to you', true, {
            page: CONTACT,
            name: 'Emergency contact: relationship',
            order: 7,
            transform: 'none'
        }, {
            hint: en('For example: parent, sibling, friend.'),
            sensitive: true
        }),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["occupation"])({
            page: OCCUPATION,
            name: 'Occupation',
            order: 1,
            transform: 'none'
        }),
        text('company.name', 'Employer or school: name (optional)', false, {
            page: OCCUPATION,
            name: 'Name of company / agency / school',
            order: 2,
            transform: 'none'
        }, {
            hint: en('Leave empty if you do not work or study.'),
            sensitive: true
        }),
        text('company.position', 'Employer: your position (optional)', false, {
            page: OCCUPATION,
            name: 'Position',
            order: 3,
            transform: 'none'
        }, {
            sensitive: true
        }),
        text('company.address', 'Employer or school: address (optional)', false, {
            page: OCCUPATION,
            name: 'Address',
            order: 4,
            transform: 'none'
        }, {
            sensitive: true
        }),
        {
            key: 'company.phone',
            sensitive: true,
            label: en('Employer or school: phone (optional)'),
            scope: 'country',
            level: 'traveler',
            type: 'phone',
            required: false,
            official: {
                page: OCCUPATION,
                name: 'Phone',
                order: 5,
                transform: 'e164'
            }
        },
        {
            key: 'trip.validFrom',
            label: en('Date you will enter Vietnam'),
            hint: en('The e-visa starts on this date.'),
            scope: 'country',
            level: 'trip',
            type: 'date',
            required: true,
            rules: [
                {
                    name: 'notPast'
                }
            ],
            official: {
                page: REQUESTED,
                name: 'Grant e-Visa valid from (dd/mm/yyyy)',
                order: 2,
                transform: 'dateDMYSlash',
                also: [
                    {
                        page: TRIP,
                        name: 'Intended date of entry (dd/mm/yyyy)',
                        order: 3
                    }
                ]
            }
        },
        {
            key: 'trip.validTo',
            label: en('Date you will leave Vietnam'),
            hint: en('The e-visa can cover 90 days at most, counting the day you enter.'),
            scope: 'country',
            level: 'trip',
            type: 'date',
            required: true,
            rules: [
                {
                    name: 'notBeforeField',
                    params: {
                        field: 'trip.validFrom'
                    }
                },
                {
                    name: 'maxDaysAfter',
                    params: {
                        days: 89,
                        on: 'arrival'
                    }
                }
            ],
            official: {
                page: REQUESTED,
                name: 'To (dd/mm/yyyy)',
                order: 3,
                transform: 'dateDMYSlash'
            }
        },
        {
            key: 'trip.purpose',
            label: en('Purpose of the trip'),
            hint: en('We file tourist e-visas only.'),
            scope: 'country',
            level: 'trip',
            type: 'select',
            required: true,
            options: [
                {
                    value: 'tourism',
                    label: en('Tourism')
                }
            ],
            official: {
                page: TRIP,
                name: 'Purpose of entry',
                order: 1,
                transform: 'map',
                map: {
                    tourism: 'Tourist'
                }
            }
        },
        {
            key: 'trip.entryPort',
            label: en('Where you will enter Vietnam'),
            scope: 'country',
            level: 'trip',
            type: 'select',
            required: true,
            options: portOptions,
            official: {
                page: TRIP,
                name: 'Intended border gate of entry',
                order: 4,
                transform: 'map',
                map: portMap
            }
        },
        {
            key: 'trip.exitPort',
            label: en('Where you will leave Vietnam'),
            scope: 'country',
            level: 'trip',
            type: 'select',
            required: true,
            options: portOptions,
            official: {
                page: TRIP,
                name: 'Intended border gate of exit',
                order: 5,
                transform: 'map',
                map: portMap
            }
        },
        {
            key: 'trip.addressInVietnam',
            label: en('Where you will stay in Vietnam'),
            hint: en('Hotel name, street and ward.'),
            scope: 'country',
            level: 'trip',
            type: 'textarea',
            required: true,
            rules: [
                {
                    name: 'latinOnly'
                },
                {
                    name: 'maxLength',
                    params: {
                        max: 200
                    }
                }
            ],
            official: {
                page: TRIP,
                name: 'Intended temporary residential address in Viet Nam',
                order: 6,
                transform: 'none'
            }
        },
        {
            key: 'trip.province',
            label: en('Province or city of that address'),
            scope: 'country',
            level: 'trip',
            type: 'select',
            required: true,
            options: PROVINCES.map((p)=>({
                    value: p,
                    label: en(p)
                })),
            official: {
                page: TRIP,
                name: 'Province / city (then choose the ward)',
                order: 7,
                transform: 'none'
            }
        },
        {
            key: 'trip.intendedExpensesUsd',
            label: en('Money you plan to spend on the trip, in US dollars'),
            hint: en('A rough whole number for one person. We put the same figure on each traveler\u2019s form. The government form asks for it.'),
            scope: 'country',
            level: 'trip',
            type: 'number',
            required: true,
            rules: [
                {
                    name: 'min',
                    params: {
                        min: 1
                    }
                }
            ],
            official: {
                page: EXPENSES,
                name: 'Intended expenses (in USD)',
                order: 1,
                transform: 'digitsOnly'
            }
        }
    ],
    documents: [
        {
            kind: 'photo',
            label: en('Face photo'),
            hint: en('Recent, facing the camera, white background, no hat and no glasses. You can take it with your phone.'),
            required: true,
            accept: [
                'image/jpeg',
                'image/png',
                'image/heic'
            ],
            maxBytes: 10 * MB,
            sentToGovernment: true,
            convertTo: 'jpeg',
            /** The portal wants a file under 2 MB. */ maxOutputBytes: 2 * MB - 1,
            /** 4 x 6 cm at 300 dpi, as the filler's crop_photo.py produces. */ photo: {
                widthPx: 472,
                heightPx: 709,
                background: 'white'
            }
        },
        {
            kind: 'passportPage',
            label: en('Passport photo page'),
            hint: en('A photo of the whole photo page. The government site reads it, so it must be sharp and flat.'),
            required: true,
            accept: [
                'image/jpeg',
                'image/png',
                'image/heic'
            ],
            maxBytes: 10 * MB,
            sentToGovernment: true,
            convertTo: 'jpeg',
            maxOutputBytes: 2 * MB - 1
        }
    ],
    declarations: [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$service$2d$declarations$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["serviceDeclarations"])('the government of Vietnam'),
        ...governmentDeclaration
    ],
    portal: {
        officialUrl: 'https://evisa.gov.vn/',
        filingUnit: 'person',
        steps: [
            {
                key: 'openApply',
                label: en('Open the official site and click "Apply now"'),
                kind: 'navigate',
                byHand: false
            },
            {
                key: 'noticeDeclaration',
                label: en('Read the NOTE and tick both boxes (comply with Vietnamese law; read the instructions), only after checking the traveler accepted the declaration on our site'),
                kind: 'declaration',
                byHand: true
            },
            {
                key: 'uploads',
                label: en('Upload the portrait photo and the passport data page'),
                kind: 'upload',
                byHand: false
            },
            {
                key: 'checkPrefill',
                label: en('The site reads the passport and pre-fills the form: check every pre-filled value against the passport'),
                kind: 'review',
                byHand: true
            },
            {
                key: 'fillForm',
                label: en('Fill the form: personal, requested information (single or multiple entry as paid), passport, contact, occupation, trip and trip expenses. Email (entered twice): this order’s agency mailbox address'),
                kind: 'fill',
                byHand: false
            },
            {
                key: 'review',
                label: en('Check every field on the review page. The fee is not refunded'),
                kind: 'review',
                byHand: true
            },
            {
                key: 'captcha',
                label: en('Type the verification code (CAPTCHA)'),
                kind: 'captcha',
                byHand: true
            },
            {
                key: 'finalSubmit',
                label: en('Submit the application'),
                kind: 'finalSubmit',
                byHand: true
            },
            {
                key: 'recordCode',
                label: en('Copy the electronic record code from the page into the filing'),
                kind: 'navigate',
                byHand: true
            },
            {
                key: 'payment',
                label: en('Pay the government fee: tick "I agree to pay", choose the method, enter the company card and accept the payment terms'),
                kind: 'payment',
                byHand: true
            },
            {
                key: 'paymentCode',
                label: en('Type the bank’s one-time code for the card payment'),
                kind: 'otp',
                byHand: true
            }
        ],
        pages: [
            PERSONAL,
            REQUESTED,
            PASSPORT,
            CONTACT,
            OCCUPATION,
            TRIP,
            EXPENSES
        ],
        termsCheckedAt: null,
        /** True while plan decision 3's default stands: the agent types the order's agency mailbox on the form. */ needsMailbox: true
    },
    verification: {
        fieldsVerified: false,
        eligibilityCheckedAt: '2026-11-27',
        notes: [
            'Drafted from the family filler’s live map (public pages and label keys read on 2026-11-27, nothing typed) and the local mock. No real form page has been seen filled and no filing has been watched.',
            'Unverified: every label and the field order; the page a field sits on; option texts for sex, nationality, passport type and purpose; the border-gate and province lists (the six gates and seven provinces are the mock’s illustrative subset) and the ward list; whether employer fields are optional; the unit and format of intended expenses.',
            'Known live questions this config does not ask yet: ID card number, other passports used to enter Vietnam, multiple nationalities, violations of Vietnamese law, other valid passports, contact in Vietnam, intended length of stay (asked apart from the validity dates), ward, Vietnamese phone, visits in the last year, relatives in Vietnam, children under 14 on the same passport, insurance, who covers the expenses, payment method. They must be added before a watched filing can pass.',
            'The six declaration statements are copied word for word from the filler, not from the live page. The seventh ("vnDeclareResidence") stands for the trip section\u2019s commitment to declare temporary residence, whose wording is not recorded. Conditions for fieldsVerified: replace it with the portal\u2019s exact words, compare the other six with the live page, and record any declaration box on the review page (the mock has one).',
            'The stay is limited to 89 days after the entry date (90 counting both days, as the filler counts; the mock allows one more). The entry date may be today in the field rule, while the filler wants a future date; the 7-day apply window covers it. Names and passport numbers are sent in capitals: our choice.',
            'Fees (US$25 single, US$50 multiple) were read on evisa.gov.vn on 2026-11-27. The passport rule (30 days past the visa end) is the mock’s assumption; airlines often want 6 months at entry. Earliest and latest apply days and the filing promise are illustrative.',
            'Portal terms of use have not been read and recorded (termsCheckedAt is null).'
        ].join(' ')
    }
};
}),
"[project]/packages/countries/src/hash.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "canonicalJson",
    ()=>canonicalJson,
    "configHash",
    ()=>configHash
]);
/**
 * Stable hash of a config: sha256 over canonical JSON (object keys sorted at every depth, arrays in
 * order, `undefined` dropped). Two configs hash the same exactly when they would serialise the same.
 * Server-side only (uses node:crypto).
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
function canonicalJson(value) {
    return JSON.stringify(sortKeys(value));
}
function sortKeys(value) {
    if (Array.isArray(value)) return value.map(sortKeys);
    if (value !== null && typeof value === 'object') {
        const out = {};
        for (const key of Object.keys(value).sort()){
            const v = value[key];
            if (v !== undefined) out[key] = sortKeys(v);
        }
        return out;
    }
    return value;
}
function configHash(config) {
    return (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(canonicalJson(config), 'utf8').digest('hex');
}
}),
"[project]/packages/countries/src/index.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * Server entry point. It loads every config and uses node:crypto, so import it from server code only.
 * Browser code imports types from `@evisa/countries/public` and schema values from `@evisa/countries/schema`.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/registry.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$shared$2d$fields$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/shared-fields.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
}),
"[project]/packages/countries/src/registry.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getCountry",
    ()=>getCountry,
    "getCountryBySlug",
    ()=>getCountryBySlug,
    "getCountryVersion",
    ()=>getCountryVersion,
    "getOffered",
    ()=>getOffered,
    "listCountries",
    ()=>listCountries,
    "listCountryVersions",
    ()=>listCountryVersions,
    "parseCountry",
    ()=>parseCountry,
    "tripDateKeys",
    ()=>tripDateKeys
]);
/**
 * The country registry: every config, parsed against the schema once at module load and deep-frozen.
 * A config that breaks a schema rule (a hand step not by hand, no final submit, ...) makes this module
 * throw on import, so a broken config cannot reach a running app.
 *
 * Server-side module (the hash uses node:crypto). Browser code gets `publicProjection()` output only.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$in$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/configs/in.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$lk$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/configs/lk.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$ma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/configs/ma.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$tz$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/configs/tz.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$vn$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/configs/vn.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$history$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/configs/history/index.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$hash$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/hash.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
/** Launch order (plan decision 6): Sri Lanka and Morocco first, Vietnam third, then the coming-soon pages. */ const SOURCES = [
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$lk$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lk"],
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$ma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ma"],
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$vn$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["vn"],
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$tz$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["tz"],
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$in$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inConfig"]
];
function deepFreeze(value) {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const v of Object.values(value))deepFreeze(v);
    }
    return value;
}
function parseCountry(input) {
    const code = input?.code;
    const availability = input?.availability;
    if (availability !== 'offered' && availability !== 'comingSoon') throw new Error(`Country config ${typeof code === 'string' ? code : '?'} is invalid:\n  availability: must be "offered" or "comingSoon"`);
    const result = availability === 'offered' ? __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["OfferedCountry"].safeParse(input) : __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ComingSoonCountry"].safeParse(input);
    if (!result.success) {
        const lines = result.error.issues.map((i)=>`  ${i.path.join('.') || '(root)'}: ${i.message}`);
        throw new Error(`Country config ${typeof code === 'string' ? code : '?'} is invalid:\n${lines.join('\n')}`);
    }
    return deepFreeze(result.data);
}
const versionKey = (code, version)=>`${code.toUpperCase()}@${version}`;
function build() {
    const list = SOURCES.map(parseCountry);
    const byCode = new Map();
    const bySlug = new Map();
    const byVersion = new Map();
    for (const c of list){
        if (byCode.has(c.code)) throw new Error(`Duplicate country code ${c.code}`);
        if (bySlug.has(c.content.slug)) throw new Error(`Duplicate country slug ${c.content.slug}`);
        byCode.set(c.code, c);
        bySlug.set(c.content.slug, c);
        byVersion.set(versionKey(c.code, c.version), c);
    }
    for (const old of __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$configs$2f$history$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["HISTORY"].map(parseCountry)){
        const latest = byCode.get(old.code);
        if (!latest) throw new Error(`History holds ${old.code} v${old.version} but ${old.code} is not in the registry`);
        if (old.version >= latest.version) throw new Error(`History holds ${old.code} v${old.version}, which is not older than the current v${latest.version}`);
        if (byVersion.has(versionKey(old.code, old.version))) throw new Error(`Duplicate ${old.code} v${old.version} in history`);
        byVersion.set(versionKey(old.code, old.version), old);
    }
    const all = [
        ...byVersion.values()
    ].sort((a, b)=>a.code.localeCompare(b.code) || a.version - b.version);
    return {
        list: Object.freeze(list),
        all: Object.freeze(all),
        byCode,
        bySlug,
        byVersion
    };
}
const REGISTRY = build();
function listCountries() {
    return REGISTRY.list;
}
function getCountry(code) {
    return REGISTRY.byCode.get(code.toUpperCase());
}
function getCountryBySlug(slug) {
    return REGISTRY.bySlug.get(slug.toLowerCase());
}
function getCountryVersion(code, version) {
    return REGISTRY.byVersion.get(versionKey(code, version));
}
function listCountryVersions() {
    return REGISTRY.all;
}
function getOffered(code) {
    const c = getCountry(code);
    if (!c) throw new Error(`Unknown country ${code}`);
    if (c.availability !== 'offered') throw new Error(`Country ${c.code} is coming soon and cannot be ordered`);
    return c;
}
function tripDateKeys(config) {
    const pick = (candidates, what)=>{
        const key = candidates.find((k)=>config.fields.some((f)=>f.key === k && f.type === 'date' && f.level === 'trip'));
        if (!key) throw new Error(`Country ${config.code} has no ${what} date field`);
        return key;
    };
    return {
        arrival: pick([
            'trip.arrivalDate',
            'trip.validFrom'
        ], 'arrival'),
        exit: pick([
            'trip.departureDate',
            'trip.validTo'
        ], 'exit')
    };
}
}),
"[project]/packages/countries/src/schema.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AUTOMATABLE_STEP_KINDS",
    ()=>AUTOMATABLE_STEP_KINDS,
    "ComingSoonCountry",
    ()=>ComingSoonCountry,
    "Content",
    ()=>Content,
    "CountryCode",
    ()=>CountryCode,
    "CountryConfig",
    ()=>CountryConfig,
    "CurrencyCode",
    ()=>CurrencyCode,
    "Declaration",
    ()=>Declaration,
    "DocumentSpec",
    ()=>DocumentSpec,
    "Faq",
    ()=>Faq,
    "Fees",
    ()=>Fees,
    "Field",
    ()=>Field,
    "FieldType",
    ()=>FieldType,
    "GovernmentFee",
    ()=>GovernmentFee,
    "HAND_STEP_KINDS",
    ()=>HAND_STEP_KINDS,
    "LocalizedText",
    ()=>LocalizedText,
    "MinorAmount",
    ()=>MinorAmount,
    "Nationality",
    ()=>Nationality,
    "OfferedCountry",
    ()=>OfferedCountry,
    "OfficialMapping",
    ()=>OfficialMapping,
    "Portal",
    ()=>Portal,
    "PortalStep",
    ()=>PortalStep,
    "Product",
    ()=>Product,
    "Rule",
    ()=>Rule,
    "StepKind",
    ()=>StepKind,
    "Timing",
    ()=>Timing,
    "Verification",
    ()=>Verification,
    "canGoLive",
    ()=>canGoLive
]);
/**
 * Country config contract. One file per country, checked against this schema at build time.
 *
 * Ground rules enforced here (not conventions):
 *  - Every portal step of a "hand" kind (CAPTCHA, terms, declaration, emailed link, one-time code,
 *    review, final submit, payment) must be `byHand: true`. A config without a final-submit step is rejected.
 *  - Government fee and service fee are two separate structures and can never be merged.
 *  - A country cannot be offered as `live`-eligible unless `verification.fieldsVerified` is true
 *    (enforced by `canGoLive`, used by the Live/Draft switch).
 *
 * Content is JSON-serialisable: named rules with parameters, no functions.
 * Changes to this file must be additive; other packages compile against it.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .string>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .number>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .object>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .enum>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$record$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .record>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$unknown$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .unknown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .array>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .boolean>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .union>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .literal>");
;
const CountryCode = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[A-Z]{2}$/);
const Nationality = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[A-Z]{3}$/);
const CurrencyCode = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[A-Z]{3}$/);
const MinorAmount = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().nonnegative();
const IsoDate = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^\d{4}-\d{2}-\d{2}$/);
const LocalizedText = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    en: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1),
    he: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1).optional()
});
const HAND_STEP_KINDS = [
    'captcha',
    'terms',
    'declaration',
    'emailLink',
    'otp',
    'review',
    'finalSubmit',
    'payment'
];
const AUTOMATABLE_STEP_KINDS = [
    'fill',
    'upload',
    'navigate'
];
const StepKind = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
    ...HAND_STEP_KINDS,
    ...AUTOMATABLE_STEP_KINDS
]);
const Rule = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    /** Name of a rule implemented in @evisa/core (e.g. "latinOnly", "maxLength", "notFuture", "minAgeYears"). */ name: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1),
    params: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$record$3e$__["z"].record(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$unknown$3e$__["z"].unknown()).optional(),
    message: LocalizedText.optional()
});
const FieldType = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
    'text',
    'latinText',
    'date',
    'select',
    'country',
    'phone',
    'email',
    'boolean',
    'number',
    'textarea'
]);
const OfficialMapping = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    /** Page or section of the government form, in the portal's own order. */ page: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1),
    /** Field name as the official form labels it (what the agent looks for). */ name: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1),
    /** Order within the page. */ order: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().nonnegative(),
    /** Named transform applied to our value before it is shown in the assist panel / given to the filler. */ transform: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'none',
        'upper',
        'lower',
        'dateDMY',
        'dateMDY',
        'dateYMD',
        'dateDMYSlash',
        'e164',
        'digitsOnly',
        'map'
    ]).default('none'),
    /** Value map for transform "map" (our option value -> the portal's option text or code). */ map: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$record$3e$__["z"].record(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string()).optional(),
    /**
   * Other places on the portal that ask for the same value again (a "re-enter" box, or the same answer on
   * an earlier page). Same transform as the main mapping. Optional, additive.
   */ also: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        page: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1),
        name: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1),
        order: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().nonnegative()
    })).optional()
});
const Field = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    /** Dot-path key. Reuses the existing fillers' names: surname, givenNames, passport.number, home.city ... */ key: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)*$/),
    label: LocalizedText,
    hint: LocalizedText.optional(),
    /** shared = asked for every country (rendered first); country = "Only for this country". */ scope: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'shared',
        'country'
    ]),
    /** traveler = once per traveler; trip = once per order. */ level: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'traveler',
        'trip'
    ]),
    type: FieldType,
    required: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean(),
    /** Simple conditional requirement: required/visible only when another field equals a value. */ when: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        field: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(),
        equals: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(),
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean(),
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number()
        ])
    }).optional(),
    options: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        value: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(),
        label: LocalizedText
    })).optional(),
    rules: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(Rule).default([]),
    /** Passport-grade personal data: stored only inside encrypted answers, never logged or emailed. */ sensitive: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean().default(false),
    /** Where this value goes on the official form. Absent = we collect it but the portal does not ask. */ official: OfficialMapping.optional()
});
const Product = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    code: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[a-z0-9-]+$/),
    name: LocalizedText,
    entries: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'single',
        'double',
        'multiple'
    ]),
    validityDays: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    stayDays: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    /** Nationalities we serve for this product (launch: ISR only). */ nationalities: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(Nationality).min(1)
});
const GovernmentFee = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    product: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(),
    nationality: Nationality,
    /** Government fee in the government's own currency. Can be zero (Sri Lanka for ISR). */ amount: MinorAmount,
    currency: CurrencyCode,
    per: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'traveler',
        'filing'
    ]),
    /** Optional child price: travelers younger than `underAge` on arrival pay `amount`. */ child: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        underAge: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
        amount: MinorAmount
    }).optional(),
    sourceUrl: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().url().optional(),
    checkedAt: IsoDate.optional()
});
const Fees = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    /** Our fee. Always charged in ILS. `placeholder: true` until Tal sets real prices (decision 4). */ service: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        amount: MinorAmount,
        currency: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('ILS'),
        per: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
            'traveler',
            'order'
        ]),
        placeholder: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean()
    }),
    government: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(GovernmentFee).min(1)
});
const Timing = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    /** Earliest we can apply: this many days before arrival. */ earliestDaysBeforeArrival: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    /** Last safe day to apply: this many days before arrival. */ latestDaysBeforeArrival: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().nonnegative(),
    /** Passport must be valid this many days counted from `passportValidFrom`. */ passportValidDays: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().nonnegative(),
    passportValidFrom: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'arrival',
        'exit'
    ]),
    typicalDecisionDays: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().positive(),
    /** Our promise: filed within this many working hours after payment. */ filingPromiseHours: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    /**
   * Names of the values above that are illustrative: not read from an official source and not decided.
   * The site shows these as "typical, unconfirmed" or not at all. Optional, additive.
   */ illustrative: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'earliestDaysBeforeArrival',
        'latestDaysBeforeArrival',
        'passportValidDays',
        'typicalDecisionDays',
        'filingPromiseHours'
    ])).optional()
});
const DocumentSpec = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    kind: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'photo',
        'passportPage',
        'supportingPdf'
    ]),
    label: LocalizedText,
    hint: LocalizedText.optional(),
    required: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean(),
    accept: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string()).min(1),
    maxBytes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    /** Whether the government portal asks for this upload. passportPage is collected for every country so the agent can check details. */ sentToGovernment: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean(),
    convertTo: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'jpeg',
        'png',
        'pdf'
    ]).optional(),
    maxOutputBytes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive().optional(),
    photo: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        widthPx: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
        heightPx: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
        background: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string()
    }).optional()
});
const Declaration = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    key: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
    /** Bump when the text changes; consent records store key + version + text hash. */ version: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    text: LocalizedText,
    /** service = our own statements; government = statements the portal makes the applicant swear. */ source: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'service',
        'government'
    ])
});
const PortalStep = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    key: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
    label: LocalizedText,
    kind: StepKind,
    byHand: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean()
});
const Portal = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    officialUrl: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().url(),
    /** family = one file for applicant + beneficiaries (Morocco); group = one group, one reference (Sri Lanka); person = one application per traveler (Vietnam). */ filingUnit: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'family',
        'group',
        'person'
    ]),
    maxGroup: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive().optional(),
    steps: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(PortalStep).min(1),
    /**
   * The portal's pages and sections in the order the portal shows them. When present, every
   * `fields[].official.page` (and `also[].page`) must be one of these, so the assist panel can put pages
   * in portal order. Optional, additive.
   */ pages: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1)).min(1).optional(),
    /** Date the portal's terms of use were read and recorded; null = not yet read (blocks any automation). */ termsCheckedAt: IsoDate.nullable(),
    /** Whether the portal emails a link / one-time code to the applicant address (needs the agency mailbox, decision 3). */ needsMailbox: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean()
});
const Verification = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    /** Set true only after one watched real filing confirmed the field list. Blocks Live while false. */ fieldsVerified: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean(),
    verifiedAt: IsoDate.optional(),
    /** Date Israeli-passport eligibility was confirmed on the official site by normal browsing. */ eligibilityCheckedAt: IsoDate.optional(),
    notes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().optional()
});
const Faq = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    q: LocalizedText,
    a: LocalizedText
});
const Content = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    name: LocalizedText,
    /** URL slug: /visa/<slug> */ slug: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[a-z0-9-]+$/),
    adjective: LocalizedText,
    summary: LocalizedText,
    faqs: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(Faq).default([]),
    /** Request-info templates agents can pick in the back office. */ infoRequestTemplates: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        key: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string(),
        label: LocalizedText,
        body: LocalizedText
    })).default([])
});
const Base = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    code: CountryCode,
    /** Bump on every change to an offered config. Orders store the version they were paid under. */ version: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive(),
    content: Content
});
const OfferedCountry = Base.extend({
    availability: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('offered'),
    products: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(Product).min(1),
    fees: Fees,
    timing: Timing,
    fields: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(Field).min(1),
    documents: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(DocumentSpec),
    declarations: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(Declaration).min(1),
    portal: Portal,
    verification: Verification
}).superRefine((c, ctx)=>{
    const hand = new Set(HAND_STEP_KINDS);
    for (const [i, s] of c.portal.steps.entries()){
        if (hand.has(s.kind) && !s.byHand) {
            ctx.addIssue({
                code: 'custom',
                path: [
                    'portal',
                    'steps',
                    i,
                    'byHand'
                ],
                message: `Step "${s.key}" (${s.kind}) must be done by hand`
            });
        }
    }
    if (!c.portal.steps.some((s)=>s.kind === 'finalSubmit')) {
        ctx.addIssue({
            code: 'custom',
            path: [
                'portal',
                'steps'
            ],
            message: 'A finalSubmit step (by hand) is required'
        });
    }
    const keys = new Set();
    for (const [i, f] of c.fields.entries()){
        if (keys.has(f.key)) ctx.addIssue({
            code: 'custom',
            path: [
                'fields',
                i,
                'key'
            ],
            message: `Duplicate field key ${f.key}`
        });
        keys.add(f.key);
        if (f.type === 'select' && !f.options?.length) ctx.addIssue({
            code: 'custom',
            path: [
                'fields',
                i,
                'options'
            ],
            message: 'select needs options'
        });
        if (f.official?.transform === 'map' && !f.official.map) ctx.addIssue({
            code: 'custom',
            path: [
                'fields',
                i,
                'official',
                'map'
            ],
            message: 'transform "map" needs a map'
        });
        if (f.when && !c.fields.some((o)=>o.key === f.when.field)) ctx.addIssue({
            code: 'custom',
            path: [
                'fields',
                i,
                'when'
            ],
            message: `when.field ${f.when.field} is not a field`
        });
    }
    const productCodes = new Set(c.products.map((p)=>p.code));
    for (const [i, g] of c.fees.government.entries()){
        if (!productCodes.has(g.product)) ctx.addIssue({
            code: 'custom',
            path: [
                'fees',
                'government',
                i,
                'product'
            ],
            message: `Unknown product ${g.product}`
        });
    }
    for (const p of c.products)for (const n of p.nationalities)if (!c.fees.government.some((g)=>g.product === p.code && g.nationality === n)) ctx.addIssue({
        code: 'custom',
        path: [
            'fees',
            'government'
        ],
        message: `No government fee for ${p.code}/${n}`
    });
    if (c.portal.pages) {
        const pages = new Set(c.portal.pages);
        if (pages.size !== c.portal.pages.length) ctx.addIssue({
            code: 'custom',
            path: [
                'portal',
                'pages'
            ],
            message: 'Duplicate page in portal.pages'
        });
        for (const [i, f] of c.fields.entries()){
            if (!f.official) continue;
            if (!pages.has(f.official.page)) ctx.addIssue({
                code: 'custom',
                path: [
                    'fields',
                    i,
                    'official',
                    'page'
                ],
                message: `Page "${f.official.page}" is not in portal.pages`
            });
            for (const [j, a] of (f.official.also ?? []).entries())if (!pages.has(a.page)) ctx.addIssue({
                code: 'custom',
                path: [
                    'fields',
                    i,
                    'official',
                    'also',
                    j,
                    'page'
                ],
                message: `Page "${a.page}" is not in portal.pages`
            });
        }
    }
    if (c.portal.filingUnit === 'group' && !c.portal.maxGroup) ctx.addIssue({
        code: 'custom',
        path: [
            'portal',
            'maxGroup'
        ],
        message: 'group filing needs maxGroup'
    });
});
const ComingSoonCountry = Base.extend({
    availability: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('comingSoon'),
    officialUrl: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().url(),
    /** True while `officialUrl` is a stand-in because no official link is recorded: pages must show no link. Optional, additive. */ officialUrlPlaceholder: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean().optional()
});
const CountryConfig = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
    OfferedCountry,
    ComingSoonCountry
]);
function canGoLive(c) {
    if (c.availability !== 'offered') return {
        ok: false,
        reason: 'Country is coming soon, not offered'
    };
    if (!c.verification.fieldsVerified) return {
        ok: false,
        reason: 'Field list not verified by a watched real filing'
    };
    return {
        ok: true
    };
}
}),
"[project]/packages/countries/src/service-declarations.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Our own declarations: the statements the lead traveler accepts before paying, the same for every
 * country. Only the government's name changes. Declarations a government makes the applicant swear
 * (Morocco's travel conditions, Vietnam's declaration) live in that country's config with
 * `source: 'government'`.
 *
 * Bump `version` on any wording change: consent records store key + version + a hash of the text.
 * The wording is a draft for the lawyer (plan decision 1); it is not legal advice.
 */ __turbopack_context__.s([
    "SERVICE_DECLARATION_KEYS",
    ()=>SERVICE_DECLARATION_KEYS,
    "serviceDeclarations",
    ()=>serviceDeclarations
]);
const SERVICE_DECLARATION_KEYS = [
    'detailsTrue',
    'authorisedByTravelers',
    'submitToGovernment',
    'privateService',
    'agencyMailbox',
    'dataHandling'
];
function serviceDeclarations(government) {
    return [
        {
            key: 'detailsTrue',
            version: 1,
            source: 'service',
            text: {
                en: 'The details and documents I gave for every traveler on this order are true, complete and match their passports.'
            }
        },
        {
            key: 'authorisedByTravelers',
            version: 1,
            source: 'service',
            text: {
                en: 'Every adult on this order, and a parent or legal guardian of every child on it, has authorised me to give their details and to apply on their behalf.'
            }
        },
        {
            key: 'submitToGovernment',
            version: 1,
            source: 'service',
            text: {
                en: `I authorise you to submit these details and documents to ${government} on the official portal, on behalf of every traveler on this order.`
            }
        },
        {
            key: 'privateService',
            version: 1,
            source: 'service',
            text: {
                en: `I understand that you are a private company and not a government site, that you do not issue visas, and that only ${government} decides whether to approve the application. The government fee and your service fee are separate charges.`
            }
        },
        {
            key: 'agencyMailbox',
            version: 1,
            source: 'service',
            text: {
                en: `I understand that the contact email on the application to ${government} is an email address that you manage for this order, not my own, so that you can receive the government\u2019s links, codes and messages and pass the result on to me.`
            }
        },
        {
            key: 'dataHandling',
            version: 1,
            source: 'service',
            text: {
                en: 'I have read the privacy notice. I agree that you store the passport details, photos and answers on this order to check and file the application, and delete them after the retention period in that notice.'
            }
        }
    ];
}
}),
"[project]/packages/countries/src/shared-fields.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Fields asked for every country. Defined once here so that a traveler who applies for two countries is
 * asked the same question, with the same key, the same checks and the same wording.
 *
 * A country config never copies or edits these. It calls `sharedFields({ key: officialMapping })`, which
 * returns every shared field in a fixed order and attaches the country's `official` mapping where one is
 * given. Nothing but `official` can differ between countries; a test compares them.
 *
 * Keys reuse the names in the existing fillers' `people/TEMPLATE.json` and `groups/TEMPLATE.json`.
 */ __turbopack_context__.s([
    "SHARED_FIELDS",
    ()=>SHARED_FIELDS,
    "SHARED_FIELD_KEYS",
    ()=>SHARED_FIELD_KEYS,
    "occupation",
    ()=>occupation,
    "placeOfBirth",
    ()=>placeOfBirth,
    "sharedFields",
    ()=>sharedFields
]);
const en = (text)=>({
        en: text
    });
const asInPassport = en('Exactly as printed in the passport.');
const SHARED = [
    {
        key: 'givenNames',
        label: en('Given names'),
        hint: asInPassport,
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinName'
            },
            {
                name: 'maxLength',
                params: {
                    max: 50
                }
            }
        ]
    },
    {
        key: 'surname',
        label: en('Surname'),
        hint: asInPassport,
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinName'
            },
            {
                name: 'maxLength',
                params: {
                    max: 50
                }
            }
        ]
    },
    {
        key: 'dateOfBirth',
        label: en('Date of birth'),
        scope: 'shared',
        level: 'traveler',
        type: 'date',
        required: true,
        rules: [
            {
                name: 'notFuture'
            }
        ],
        sensitive: true
    },
    {
        key: 'sex',
        label: en('Sex'),
        hint: en('As printed in the passport.'),
        scope: 'shared',
        level: 'traveler',
        type: 'select',
        required: true,
        options: [
            {
                value: 'F',
                label: en('Female')
            },
            {
                value: 'M',
                label: en('Male')
            }
        ]
    },
    {
        key: 'nationality',
        label: en('Nationality'),
        hint: en('The nationality of the passport you will travel on.'),
        scope: 'shared',
        level: 'traveler',
        type: 'country',
        required: true
    },
    {
        key: 'passport.type',
        label: en('Passport type'),
        hint: en('We can file for ordinary passports only, not diplomatic, service or official ones.'),
        scope: 'shared',
        level: 'traveler',
        type: 'select',
        required: true,
        options: [
            {
                value: 'ordinary',
                label: en('Ordinary passport')
            }
        ]
    },
    {
        key: 'passport.number',
        label: en('Passport number'),
        hint: en('Top right corner of the photo page.'),
        scope: 'shared',
        level: 'traveler',
        type: 'text',
        required: true,
        rules: [
            {
                name: 'passportNumber'
            }
        ],
        sensitive: true
    },
    {
        key: 'passport.issueDate',
        label: en('Passport issue date'),
        scope: 'shared',
        level: 'traveler',
        type: 'date',
        required: true,
        rules: [
            {
                name: 'notFuture'
            },
            {
                name: 'afterField',
                params: {
                    field: 'dateOfBirth'
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'passport.expiryDate',
        label: en('Passport expiry date'),
        scope: 'shared',
        level: 'traveler',
        type: 'date',
        required: true,
        rules: [
            {
                name: 'afterField',
                params: {
                    field: 'passport.issueDate'
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'passport.issuingAuthority',
        label: en('Passport issuing authority'),
        hint: en('The "Authority" or "Place of issue" line on the photo page.'),
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 80
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'email',
        label: en('Email'),
        hint: en('We send updates about this order here. One address for the whole order.'),
        scope: 'shared',
        level: 'trip',
        type: 'email',
        required: true
    },
    {
        key: 'mobile',
        label: en('Mobile number'),
        hint: en('With the country code, for example +972. For a child, use a parent’s number.'),
        scope: 'shared',
        level: 'traveler',
        type: 'phone',
        required: true
    },
    {
        key: 'home.line1',
        label: en('Home address: street and house number'),
        hint: en('In English letters.'),
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 80
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'home.line2',
        label: en('Home address: apartment, building (optional)'),
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: false,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 80
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'home.city',
        label: en('City'),
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 60
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'home.state',
        label: en('District or state'),
        hint: en('The district, region or state you live in.'),
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 60
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'home.zip',
        label: en('Postal code (optional)'),
        scope: 'shared',
        level: 'traveler',
        type: 'text',
        required: false,
        rules: [
            {
                name: 'maxLength',
                params: {
                    max: 12
                }
            }
        ],
        sensitive: true
    },
    {
        key: 'home.country',
        label: en('Country you live in'),
        scope: 'shared',
        level: 'traveler',
        type: 'country',
        required: true,
        sensitive: true
    },
    {
        key: 'homeAddress',
        label: en('Address in English letters'),
        hint: en('Your full home address on one line. This is what we send where a form has a single address box. Correct it if needed.'),
        scope: 'shared',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 200
                }
            }
        ],
        sensitive: true
    }
];
const SHARED_FIELDS = SHARED;
const SHARED_FIELD_KEYS = SHARED.map((f)=>f.key);
function sharedFields(official) {
    return SHARED.map((f)=>{
        const o = official[f.key];
        return o ? {
            ...structuredClone(f),
            official: o
        } : structuredClone(f);
    });
}
function placeOfBirth(official) {
    return {
        key: 'placeOfBirth',
        label: en('Place of birth'),
        hint: en('City or town, as printed in the passport.'),
        scope: 'country',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 60
                }
            }
        ],
        sensitive: true,
        ...official ? {
            official
        } : {}
    };
}
function occupation(official) {
    return {
        key: 'occupation',
        label: en('Occupation'),
        hint: en('For a child, write “Student”.'),
        scope: 'country',
        level: 'traveler',
        type: 'latinText',
        required: true,
        rules: [
            {
                name: 'latinOnly'
            },
            {
                name: 'maxLength',
                params: {
                    max: 60
                }
            }
        ],
        ...official ? {
            official
        } : {}
    };
}
}),
"[project]/packages/db/src/client.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "DEFAULT_MFA_MAX_AGE_MS",
    ()=>DEFAULT_MFA_MAX_AGE_MS,
    "createDb",
    ()=>createDb,
    "createDbFromEnv",
    ()=>createDbFromEnv,
    "versionedCountries",
    ()=>versionedCountries
]);
/**
 * The `Db` handle every service function takes as its first argument: connection pool, Drizzle, and the
 * injected dependencies (key wrapper, blind-index key, file store, country configs, clock).
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/node-postgres/driver.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/node_modules/.pnpm/pg@8.23.1/node_modules/pg)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/registry.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$localFileStore$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/localFileStore.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const versionedCountries = (code, version)=>version == null ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getCountry"])(code) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getCountryVersion"])(code, version);
const DEFAULT_MFA_MAX_AGE_MS = 12 * 60 * 60 * 1000;
function createDb(opts) {
    const pool = new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__["default"].Pool({
        connectionString: opts.connectionString,
        max: opts.max ?? 10
    });
    const { connectionString: _c, max: _m, ...deps } = opts;
    return {
        pool,
        orm: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["drizzle"])(pool, {
            schema: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
        }),
        deps: {
            ...deps,
            now: opts.now ?? (()=>new Date()),
            mfaMaxAgeMs: opts.mfaMaxAgeMs ?? DEFAULT_MFA_MAX_AGE_MS
        },
        close: ()=>pool.end()
    };
}
function createDbFromEnv(opts) {
    const env = opts.env ?? process.env;
    const fileStore = new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$localFileStore$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["LocalDiskFileStore"]({
        dir: env.FILE_STORE_DIR ?? '.data/files',
        signingKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["keyFromBase64"])(env.FILE_LINK_SIGNING_KEY),
        baseUrl: opts.fileBaseUrl
    });
    const db = createDb({
        connectionString: env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev',
        keyWrapper: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["LocalKeyWrapper"].fromBase64(env.ANSWERS_MASTER_KEY),
        passportHmacKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["keyFromBase64"])(env.PASSPORT_HMAC_KEY),
        fileStore,
        countries: opts.countries,
        mfaMaxAgeMs: opts.mfaMaxAgeMs
    });
    return {
        ...db,
        fileStore
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/packages/db/src/devCountries.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Development and test helper: treat every offered country config as verified, so it can be switched Live
 * on a developer machine and by the seed script. No real config is verified yet (verification needs one
 * watched real filing), which is correct for production and would otherwise leave nothing orderable locally.
 * Refuses to run when NODE_ENV is "production".
 */ __turbopack_context__.s([
    "devCountries",
    ()=>devCountries
]);
function devCountries(resolver, env = process.env) {
    if (env.NODE_ENV === 'production') throw new Error('devCountries() must never be used in production');
    return (code, version)=>{
        const c = resolver(code, version);
        if (!c || c.availability !== 'offered') return c;
        return {
            ...c,
            verification: {
                ...c.verification,
                fieldsVerified: true,
                notes: `${c.verification.notes ?? ''} [DEV ONLY: marked verified by devCountries()]`.trim()
            }
        };
    };
}
}),
"[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Typed refusals. Every refused service call throws a `ServiceError` whose `code` is one of `RefusalCode`.
 * Messages are the code itself: they never contain personal data, so they are safe to log.
 * Database failures are converted at the service boundary (`toServiceError`): the driver's own error holds
 * the SQL text and every bound value, so it never leaves this package.
 * `details` carries only non-personal facts the UI needs (ids, order numbers, counts, step keys).
 */ __turbopack_context__.s([
    "ServiceError",
    ()=>ServiceError,
    "attempt",
    ()=>attempt,
    "guarded",
    ()=>guarded,
    "isServiceError",
    ()=>isServiceError,
    "refuse",
    ()=>refuse,
    "toServiceError",
    ()=>toServiceError
]);
class ServiceError extends Error {
    code;
    details;
    constructor(code, details = {}){
        super(code);
        this.name = 'ServiceError';
        this.code = code;
        this.details = details;
    }
}
const isServiceError = (e)=>e instanceof ServiceError;
async function attempt(call) {
    try {
        return {
            ok: true,
            value: await call()
        };
    } catch (e) {
        if (isServiceError(e)) return {
            ok: false,
            code: e.code,
            details: e.details
        };
        throw e;
    }
}
const refuse = (code, details)=>{
    throw new ServiceError(code, details);
};
const INVALID_INPUT = new Set([
    '22P02',
    '22021',
    '22003',
    '22007',
    '22008',
    '22001',
    '22P05'
]);
const RETRY = new Set([
    '40001',
    '40P01',
    '55P03'
]);
function toServiceError(e) {
    if (isServiceError(e) || typeof e !== 'object' || e === null) return e;
    const chain = [];
    for(let x = e, i = 0; typeof x === 'object' && x !== null && i < 5; x = x.cause, i++)chain.push(x);
    const fromDriver = chain.some((x)=>'query' in x && 'params' in x) || e.constructor?.name === 'DrizzleQueryError';
    const pgErr = chain.find((x)=>typeof x.code === 'string' && /^[0-9A-Z]{5}$/.test(x.code) && ('severity' in x || 'routine' in x));
    if (!fromDriver && !pgErr) return e;
    const pgCode = pgErr?.code ?? null;
    const details = {
        pgCode
    };
    if (typeof pgErr?.constraint === 'string') details.constraint = pgErr.constraint;
    if (typeof pgErr?.table === 'string') details.table = pgErr.table;
    const code = pgCode === '23505' ? 'conflict' : pgCode && INVALID_INPUT.has(pgCode) ? 'invalid_input' : pgCode && RETRY.has(pgCode) ? 'conflict' : 'database_error';
    if (pgCode && RETRY.has(pgCode)) details.retry = true;
    return new ServiceError(code, details);
}
async function guarded(work) {
    try {
        return await work();
    } catch (e) {
        throw toServiceError(e);
    }
}
}),
"[project]/packages/db/src/index.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([]);
/**
 * @evisa/db: database schema, migrations and the service layer both apps call (server code only).
 *
 * Every service function is `async (db, actor, input)`, runs in one transaction, writes `activity_log`
 * (field names only, never values) in that transaction, and refuses with a typed `ServiceError`.
 * See README.md for the full reference.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/client.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$localFileStore$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/localFileStore.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$migrate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/migrate.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
// Traveler side: accounts, drafts, answers, consents, price.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/orders.ts [app-rsc] (ecmascript)");
// Checks.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
// Money.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$payments$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/payments.ts [app-rsc] (ecmascript)");
// Documents.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/documents.ts [app-rsc] (ecmascript)");
// Back office.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$backoffice$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/backoffice.ts [app-rsc] (ecmascript)");
// Admin and jobs.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$admin$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/admin.ts [app-rsc] (ecmascript)");
// Traveler site read models and pay step.
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$traveler$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/traveler.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$migrate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$client$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$migrate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
;
;
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/packages/db/src/localFileStore.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LocalDiskFileStore",
    ()=>LocalDiskFileStore
]);
/**
 * Local-disk FileStore for development and tests. Files live under `dir` (FILE_STORE_DIR, default .data/files).
 * `signedUrl` returns `<baseUrl>?token=<signed token>`; the app serves that route with `readSigned(token)`.
 * Production uses a private S3-compatible bucket with storage-side encryption instead.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$files$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/files.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filelinks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/filelinks.ts [app-rsc] (ecmascript)");
;
;
;
;
class LocalDiskFileStore {
    opts;
    #root;
    constructor(opts){
        this.opts = opts;
        this.#root = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["resolve"])(opts.dir);
    }
    #path(key) {
        // Every segment starts with a letter or digit: no empty (`a//b`), `.` or `..` segments, so one file has one key.
        if (typeof key !== 'string' || key.length > 512 || !key.split('/').every((s)=>/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s)) || key.includes('..')) throw new Error('invalid_storage_key');
        const p = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["resolve"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["join"])(this.#root, key));
        if (!p.startsWith(this.#root + __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["sep"])) throw new Error('invalid_storage_key');
        return p;
    }
    async put(key, bytes) {
        const p = this.#path(key);
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["mkdir"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["dirname"])(p), {
            recursive: true
        });
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["writeFile"])(p, bytes, {
            mode: 0o600
        });
    }
    async get(key) {
        try {
            return new Uint8Array(await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["readFile"])(this.#path(key)));
        } catch (e) {
            if (e.code === 'ENOENT') throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$files$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["FileNotFoundError"]();
            throw e;
        }
    }
    async delete(key) {
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rm"])(this.#path(key), {
            force: true
        });
    }
    async signedUrl(key, o) {
        this.#path(key);
        const { token } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filelinks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signFileLink"])(this.opts.signingKey, {
            key,
            expiresInSeconds: o.expiresInSeconds,
            contentType: o.contentType,
            now: this.opts.now?.()
        });
        return `${this.opts.baseUrl}?token=${encodeURIComponent(token)}`;
    }
    /** Check a token from a signed link. */ verify(token) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filelinks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["verifyFileLink"])(this.opts.signingKey, token, this.opts.now?.() ?? new Date());
    }
    /** For the app's file route: the bytes behind a signed link, or the reason it is refused. */ async readSigned(token) {
        const v = this.verify(token);
        if (!v.ok) return v;
        try {
            return {
                ok: true,
                bytes: await this.get(v.claims.key),
                contentType: v.claims.contentType
            };
        } catch (e) {
            if (e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$files$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["FileNotFoundError"]) return {
                ok: false,
                reason: 'not_found'
            };
            throw e;
        }
    }
}
}),
"[project]/packages/db/src/migrate.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "MIGRATIONS_DIR",
    ()=>MIGRATIONS_DIR,
    "adminUrlFromEnv",
    ()=>adminUrlFromEnv,
    "credentialsOf",
    ()=>credentialsOf,
    "ensureRuntimeRole",
    ()=>ensureRuntimeRole,
    "migrate",
    ()=>migrate,
    "migrateFromEnv",
    ()=>migrateFromEnv
]);
/**
 * Minimal migration runner: applies migrations/*.sql in name order, each in its own transaction,
 * and records them in schema_migrations. No prompts.
 * CLI: `pnpm --filter @evisa/db migrate` connects as the owner (MIGRATE_DATABASE_URL, else DATABASE_ADMIN_URL,
 * else DATABASE_URL) and, outside production, creates the application login role named in DATABASE_URL.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$url__$5b$external$5d$__$28$node$3a$url$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:url [external] (node:url, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/node_modules/.pnpm/pg@8.23.1/node_modules/pg)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
var __TURBOPACK__import$2e$meta__ = {
    get url () {
        return __turbopack_context__.F("packages/db/src/migrate.ts");
    },
    env: {
        DEV: true,
        PROD: false,
        MODE: "development",
        BASE_URL: "/",
        SSR: true
    },
    get turbopackHot () {
        return __turbopack_context__.m.hot;
    }
};
;
;
;
;
const MIGRATIONS_DIR = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["join"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["dirname"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$url__$5b$external$5d$__$28$node$3a$url$2c$__cjs$29$__["fileURLToPath"])(__TURBOPACK__import$2e$meta__.url)), '..', 'migrations');
async function migrate(connectionString) {
    const client = new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__["default"].Client({
        connectionString
    });
    await client.connect();
    const applied = [];
    try {
        await client.query('SELECT pg_advisory_lock(771001)');
        await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
        const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((r)=>r.name));
        for (const name of (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["readdirSync"])(MIGRATIONS_DIR).filter((f)=>f.endsWith('.sql')).sort()){
            if (done.has(name)) continue;
            const sql = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["readFileSync"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["join"])(MIGRATIONS_DIR, name), 'utf8');
            await client.query('BEGIN');
            try {
                await client.query(sql);
                await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [
                    name
                ]);
                await client.query('COMMIT');
            } catch (e) {
                await client.query('ROLLBACK');
                throw new Error(`Migration ${name} failed: ${e.message}`);
            }
            applied.push(name);
        }
        await client.query('SELECT pg_advisory_unlock(771001)');
    } finally{
        await client.end();
    }
    return {
        applied
    };
}
const ident = (s)=>{
    if (!/^[a-z_][a-z0-9_]{0,62}$/.test(s)) throw new Error('Role names must be lower-case letters, digits and underscores');
    return `"${s}"`;
};
async function ensureRuntimeRole(adminUrl, role, env = process.env) {
    if (env.NODE_ENV === 'production') throw new Error('ensureRuntimeRole() is for development and tests; create the production login role by hand');
    const name = ident(role.name);
    // Roles are shared by every database of the server and advisory locks are per database, so two test
    // databases being set up at once can race on CREATE ROLE / ALTER ROLE: retry a few times.
    for(let attempt = 0;; attempt++){
        const client = new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$pg$40$8$2e$23$2e$1$2f$node_modules$2f$pg$29$__["default"].Client({
            connectionString: adminUrl
        });
        await client.connect();
        try {
            await client.query('SELECT pg_advisory_lock(771002)');
            const { rows } = await client.query('SELECT rolsuper FROM pg_roles WHERE rolname = $1', [
                role.name
            ]);
            if (rows[0]?.rolsuper) throw Object.assign(new Error(`Role ${role.name} is a superuser; the application must not connect as it`), {
                fatal: true
            });
            const password = (await client.query('SELECT quote_literal($1) AS p', [
                role.password
            ])).rows[0].p;
            const attrs = `LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${password}`;
            await client.query(rows[0] ? `ALTER ROLE ${name} ${attrs}` : `CREATE ROLE ${name} ${attrs}`);
            await client.query(`GRANT evisa_app TO ${name}`);
            return;
        } catch (e) {
            if (e.fatal || attempt >= 5) throw e;
            await new Promise((r)=>setTimeout(r, 50 + Math.random() * 200));
        } finally{
            await client.end();
        }
    }
}
function credentialsOf(url) {
    const u = new URL(url);
    return {
        name: decodeURIComponent(u.username),
        password: decodeURIComponent(u.password)
    };
}
function adminUrlFromEnv(env = process.env) {
    return env.MIGRATE_DATABASE_URL ?? env.DATABASE_ADMIN_URL ?? env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev';
}
async function migrateFromEnv(env = process.env) {
    const adminUrl = adminUrlFromEnv(env);
    const runtimeUrl = env.DATABASE_URL;
    const out = [];
    const r = await migrate(adminUrl);
    out.push(r.applied.length ? `Applied: ${r.applied.join(', ')}` : 'Nothing to apply');
    if (runtimeUrl && credentialsOf(runtimeUrl).name !== credentialsOf(adminUrl).name) {
        if (env.NODE_ENV === 'production') out.push('Production: create the login role by hand and GRANT evisa_app TO it.');
        else {
            await ensureRuntimeRole(adminUrl, credentialsOf(runtimeUrl), env);
            out.push(`Application role ${credentialsOf(runtimeUrl).name} is ready (member of evisa_app, not a superuser).`);
        }
    } else out.push('Warning: DATABASE_URL uses the owner role. Set DATABASE_ADMIN_URL to the owner and DATABASE_URL to the application role.');
    return out;
}
if (process.argv[1] && __TURBOPACK__import$2e$meta__.url === (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$url__$5b$external$5d$__$28$node$3a$url$2c$__cjs$29$__["pathToFileURL"])(process.argv[1]).href) {
    migrateFromEnv().then((lines)=>{
        for (const l of lines)console.log(l);
    }, (e)=>{
        console.error(e.message);
        process.exit(1);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "TABLES",
    ()=>TABLES,
    "accessLog",
    ()=>accessLog,
    "activityLog",
    ()=>activityLog,
    "applications",
    ()=>applications,
    "checkResults",
    ()=>checkResults,
    "checkRuns",
    ()=>checkRuns,
    "consents",
    ()=>consents,
    "countryState",
    ()=>countryState,
    "decisions",
    ()=>decisions,
    "documents",
    ()=>documents,
    "emailLog",
    ()=>emailLog,
    "filingSteps",
    ()=>filingSteps,
    "filings",
    ()=>filings,
    "formReports",
    ()=>formReports,
    "govFeePayments",
    ()=>govFeePayments,
    "infoRequests",
    ()=>infoRequests,
    "orderLines",
    ()=>orderLines,
    "orders",
    ()=>orders,
    "outbox",
    ()=>outbox,
    "payments",
    ()=>payments,
    "priceSnapshots",
    ()=>priceSnapshots,
    "refunds",
    ()=>refunds,
    "staff",
    ()=>staff,
    "users",
    ()=>users
]);
/**
 * Drizzle tables. The SQL in migrations/ is the source of truth (constraints and triggers live there);
 * `schema.test.ts` checks that every column here exists in the migrated database and the other way round.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/bigint.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/boolean.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$custom$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/custom.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$date$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/date.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/integer.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/jsonb.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/table.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/text.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/timestamp.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/pg-core/columns/uuid.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
;
;
const bytea = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$custom$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["customType"])({
    dataType: ()=>'bytea'
});
const ts = (name)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["timestamp"])(name, {
        withTimezone: true,
        mode: 'date'
    });
const id = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('id').primaryKey().defaultRandom();
const money = (name)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bigint"])(name, {
        mode: 'number'
    });
const users = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('users', {
    id: id(),
    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('email').notNull(),
    createdAt: ts('created_at').notNull().defaultNow()
});
const staff = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('staff', {
    id: id(),
    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('email').notNull(),
    displayName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('display_name').notNull(),
    role: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('role').$type().notNull(),
    active: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["boolean"])('active').notNull().default(true),
    createdAt: ts('created_at').notNull().defaultNow()
});
const orders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('orders', {
    id: id(),
    publicNo: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('public_no').notNull().default(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`('DV-' || nextval('order_public_no_seq'))`),
    userId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('user_id'),
    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('email').notNull(),
    countryCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('country_code').notNull(),
    productCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('product_code').notNull(),
    nationality: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('nationality').notNull(),
    configVersion: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('config_version').notNull(),
    arrivalDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$date$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["date"])('arrival_date'),
    exitDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$date$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["date"])('exit_date'),
    tripAnswersEnc: bytea('trip_answers_enc'),
    tripAnswersVersion: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('trip_answers_version').notNull().default(0),
    wrappedDek: bytea('wrapped_dek'),
    paidAt: ts('paid_at'),
    assignedTo: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('assigned_to'),
    assignedAt: ts('assigned_at'),
    promiseDeadlineAt: ts('promise_deadline_at'),
    promisePausedAt: ts('promise_paused_at'),
    promiseRemainingMs: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bigint"])('promise_remaining_ms', {
        mode: 'number'
    }),
    hardDeadlineAt: ts('hard_deadline_at'),
    filingDeadlineAt: ts('filing_deadline_at'),
    purgeAfter: ts('purge_after'),
    purgedAt: ts('purged_at'),
    createdAt: ts('created_at').notNull().defaultNow(),
    updatedAt: ts('updated_at').notNull().defaultNow()
});
const filings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('filings', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    position: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('position').notNull(),
    unit: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('unit').$type().notNull(),
    govReference: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('gov_reference'),
    govReferenceHmac: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('gov_reference_hmac'),
    govReferenceSetBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('gov_reference_set_by'),
    govReferenceSetAt: ts('gov_reference_set_at'),
    submittedAt: ts('submitted_at'),
    createdAt: ts('created_at').notNull().defaultNow()
});
const applications = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('applications', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    position: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('position').notNull(),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('status').$type().notNull().default('draft'),
    statusChangedAt: ts('status_changed_at').notNull().defaultNow(),
    answersEnc: bytea('answers_enc'),
    answersVersion: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('answers_version').notNull().default(0),
    surname: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('surname'),
    givenNames: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('given_names'),
    passportHmac: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('passport_hmac'),
    filingId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('filing_id'),
    govReference: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('gov_reference'),
    decisionId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('decision_id'),
    createdAt: ts('created_at').notNull().defaultNow(),
    updatedAt: ts('updated_at').notNull().defaultNow()
});
const filingSteps = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('filing_steps', {
    id: id(),
    filingId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('filing_id').notNull(),
    position: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('position').notNull(),
    stepKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('step_key').notNull(),
    label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('label').notNull(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('kind').notNull(),
    byHand: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["boolean"])('by_hand').notNull(),
    doneAt: ts('done_at'),
    doneByKind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('done_by_kind').$type(),
    doneByStaffId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('done_by_staff_id')
});
const documents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('documents', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id'),
    filingId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('filing_id'),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('kind').notNull(),
    source: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('source').$type().notNull(),
    storageKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('storage_key'),
    sha256: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('sha256').notNull(),
    mime: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('mime').notNull(),
    bytes: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bigint"])('bytes', {
        mode: 'number'
    }).notNull(),
    derivedFrom: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('derived_from'),
    uploadedByKind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('uploaded_by_kind').$type().notNull(),
    uploadedById: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('uploaded_by_id').notNull(),
    supersededAt: ts('superseded_at'),
    deletedAt: ts('deleted_at'),
    createdAt: ts('created_at').notNull().defaultNow()
});
const decisions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('decisions', {
    id: id(),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id').notNull(),
    outcome: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('outcome').$type().notNull(),
    govReference: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('gov_reference').notNull(),
    decisionDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$date$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["date"])('decision_date').notNull(),
    documentId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('document_id').notNull(),
    recordedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('recorded_by').notNull(),
    createdAt: ts('created_at').notNull().defaultNow()
});
const checkRuns = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('check_runs', {
    id: id(),
    seq: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bigint"])('seq', {
        mode: 'number'
    }).generatedAlwaysAsIdentity(),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id').notNull(),
    trigger: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('trigger').$type().notNull(),
    answersVersion: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('answers_version').notNull(),
    tripAnswersVersion: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('trip_answers_version').notNull(),
    createdByKind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('created_by_kind').notNull(),
    createdById: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('created_by_id').notNull(),
    createdAt: ts('created_at').notNull().defaultNow()
});
const checkResults = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('check_results', {
    id: id(),
    runId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('run_id').notNull(),
    fieldKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('field_key'),
    documentId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('document_id'),
    rule: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('rule').notNull(),
    result: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('result').$type().notNull(),
    detail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('detail').notNull().default(''),
    overrideBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('override_by'),
    overrideReason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('override_reason'),
    overrideAt: ts('override_at')
});
const infoRequests = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('info_requests', {
    id: id(),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id').notNull(),
    fromStatus: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('from_status').$type().notNull(),
    items: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsonb"])('items').$type().notNull(),
    templateKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('template_key'),
    message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('message'),
    createdBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('created_by').notNull(),
    createdAt: ts('created_at').notNull().defaultNow(),
    resolvedAt: ts('resolved_at')
});
const priceSnapshots = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('price_snapshots', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    configVersion: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('config_version').notNull(),
    currency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('currency').notNull(),
    governmentTotalMinor: money('government_total_minor').notNull(),
    serviceTotalMinor: money('service_total_minor').notNull(),
    totalMinor: money('total_minor').notNull(),
    fx: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsonb"])('fx').$type().notNull().default([]),
    frozenAt: ts('frozen_at').notNull().defaultNow(),
    supersededAt: ts('superseded_at')
});
const orderLines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('order_lines', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    priceSnapshotId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('price_snapshot_id').notNull(),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id').notNull(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('kind').$type().notNull(),
    amountMinor: money('amount_minor').notNull(),
    currency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('currency').notNull(),
    originalAmountMinor: money('original_amount_minor').notNull(),
    originalCurrency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('original_currency').notNull(),
    createdAt: ts('created_at').notNull().defaultNow()
});
const payments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('payments', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    provider: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('provider').notNull(),
    providerRef: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('provider_ref').notNull(),
    eventId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('event_id').notNull(),
    occurredAt: ts('occurred_at'),
    amountMinor: money('amount_minor').notNull(),
    currency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('currency').notNull(),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('status').$type().notNull(),
    unmatchedReason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('unmatched_reason'),
    receivedAt: ts('received_at').notNull().defaultNow()
});
const refunds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('refunds', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    orderLineId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_line_id').notNull(),
    amountMinor: money('amount_minor').notNull(),
    currency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('currency').notNull(),
    reasonCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('reason_code').notNull(),
    note: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('note'),
    providerRef: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('provider_ref'),
    refundedOn: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$date$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["date"])('refunded_on'),
    recordedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('recorded_by').notNull(),
    createdAt: ts('created_at').notNull().defaultNow()
});
const govFeePayments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('gov_fee_payments', {
    id: id(),
    filingId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('filing_id').notNull(),
    amountMinor: money('amount_minor').notNull(),
    currency: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('currency').notNull(),
    paidAt: ts('paid_at').notNull(),
    cardLabel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('card_label').notNull(),
    reference: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('reference'),
    receiptDocumentId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('receipt_document_id'),
    note: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('note'),
    recordedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('recorded_by').notNull(),
    createdAt: ts('created_at').notNull().defaultNow()
});
const activityLog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('activity_log', {
    id: id(),
    seq: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bigint"])('seq', {
        mode: 'number'
    }).generatedAlwaysAsIdentity(),
    at: ts('at').notNull().defaultNow(),
    actorKind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('actor_kind').$type().notNull(),
    actorId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('actor_id').notNull(),
    action: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('action').notNull(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id'),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id'),
    filingId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('filing_id'),
    fromStatus: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('from_status'),
    toStatus: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('to_status'),
    fields: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('fields').array().notNull().default([]),
    meta: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsonb"])('meta').$type().notNull().default({})
});
const accessLog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('access_log', {
    id: id(),
    at: ts('at').notNull().defaultNow(),
    actorKind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('actor_kind').$type().notNull(),
    actorId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('actor_id').notNull(),
    purpose: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('purpose').$type().notNull(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id'),
    applicationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('application_id'),
    documentId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('document_id')
});
const consents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('consents', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id').notNull(),
    userId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('user_id'),
    countryCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('country_code').notNull(),
    declarationKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('declaration_key').notNull(),
    version: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('version').notNull(),
    textSha256: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('text_sha256').notNull(),
    locale: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('locale').notNull().default('en'),
    acceptedAt: ts('accepted_at').notNull().defaultNow()
});
const countryState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('country_state', {
    countryCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('country_code').primaryKey(),
    state: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('state').$type().notNull(),
    updatedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('updated_by'),
    updatedAt: ts('updated_at').notNull().defaultNow()
});
const outbox = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('outbox', {
    id: id(),
    seq: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigint$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bigint"])('seq', {
        mode: 'number'
    }).generatedAlwaysAsIdentity(),
    topic: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('topic').notNull(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id'),
    payload: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsonb"])('payload').$type().notNull().default({}),
    createdAt: ts('created_at').notNull().defaultNow(),
    processedAt: ts('processed_at'),
    attempts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["integer"])('attempts').notNull().default(0),
    lastError: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('last_error')
});
const emailLog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('email_log', {
    id: id(),
    orderId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('order_id'),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('kind').notNull(),
    toEmail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('to_email').notNull(),
    outboxId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('outbox_id'),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('status').$type().notNull(),
    providerMessageId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('provider_message_id'),
    sentAt: ts('sent_at').notNull().defaultNow()
});
const formReports = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pgTable"])('form_reports', {
    id: id(),
    countryCode: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('country_code').notNull(),
    filingId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('filing_id'),
    portalPage: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('portal_page'),
    changeKind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('change_kind').notNull(),
    description: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('description').notNull(),
    canFinishByHand: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["boolean"])('can_finish_by_hand').notNull(),
    reportedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('reported_by').notNull(),
    createdAt: ts('created_at').notNull().defaultNow(),
    resolvedBy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uuid"])('resolved_by'),
    resolvedAt: ts('resolved_at'),
    resolutionNote: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])('resolution_note')
});
const TABLES = {
    users,
    staff,
    orders,
    applications,
    filings,
    filingSteps,
    documents,
    checkRuns,
    checkResults,
    infoRequests,
    decisions,
    orderLines,
    priceSnapshots,
    payments,
    refunds,
    govFeePayments,
    activityLog,
    accessLog,
    consents,
    countryState,
    outbox,
    emailLog,
    formReports
};
}),
"[project]/packages/db/src/schema.ts [app-rsc] (ecmascript) <export * as schema .activityLog>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "schema",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
}),
"[project]/packages/db/src/schema.ts [app-rsc] (ecmascript) <export * as schema .staff>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "schema",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
}),
"[project]/packages/db/src/services/admin.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "claimOutbox",
    ()=>claimOutbox,
    "completeOutbox",
    ()=>completeOutbox,
    "getCountryStates",
    ()=>getCountryStates,
    "isCountryLive",
    ()=>isCountryLive,
    "logEmail",
    ()=>logEmail,
    "purgeExpired",
    ()=>purgeExpired,
    "setCountryState",
    ()=>setCountryState
]);
/**
 * Country Live/Draft switch, retention purge, outbox.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/select.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/countries/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
;
;
;
;
;
/** What the purge leaves in a text column that may not be empty. */ const REMOVED = '[deleted]';
async function getCountryStates(db, _actor, _input = {}) {
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["guarded"])(()=>db.orm.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"]));
    return Object.fromEntries(rows.map((r)=>[
            r.countryCode,
            r.state
        ]));
}
async function isCountryLive(db, countryCode) {
    const [r] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["guarded"])(()=>db.orm.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"].countryCode, String(countryCode ?? '').toUpperCase())));
    return r?.state === 'live';
}
function setCountryState(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const admin = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        const code = (input.countryCode ?? input.code ?? '').toUpperCase();
        if (input.state !== 'draft' && input.state !== 'live') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'state'
        });
        const config = ctx.deps.countries(code);
        if (!config) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('country_not_offered', {
            countryCode: code
        });
        if (input.state === 'live') {
            const ok = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["canGoLive"])(config);
            if (!ok.ok) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(config.availability === 'offered' ? 'cannot_go_live' : 'country_not_offered', {
                reason: ok.reason
            });
        }
        await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"]).values({
            countryCode: code,
            state: input.state,
            updatedBy: admin.id,
            updatedAt: ctx.now
        }).onConflictDoUpdate({
            target: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"].countryCode,
            set: {
                state: input.state,
                updatedBy: admin.id,
                updatedAt: ctx.now
            }
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'country.state_set',
            fields: [
                'state'
            ],
            meta: {
                countryCode: code,
                state: input.state
            }
        });
        const [n] = (await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`SELECT count(DISTINCT o.id)::int AS n FROM orders o JOIN applications a ON a.order_id = o.id
      WHERE o.country_code = ${code} AND o.paid_at IS NOT NULL AND a.status IN ('draft', 'needs_info', 'ready_to_submit', 'submitted')`)).rows;
        return {
            countryCode: code,
            state: input.state,
            openOrders: n?.n ?? 0
        };
    });
}
function purgeExpired(db, actor, input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (actor.kind === 'staff') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        else (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireSystem"])(actor);
        const now = input.now ?? ctx.now;
        const due = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].purgedAt), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].purgeAfter, now), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`NOT EXISTS (SELECT 1 FROM applications a WHERE a.order_id = ${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id} AND a.status = 'submitted')`)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].purgeAfter)).limit(input.limit ?? 200).for('update', {
            skipLocked: true
        });
        let filesDeleted = 0;
        for (const o of due){
            const docs = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].orderId, o.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].deletedAt)));
            // Files first: if the transaction then fails, rows still say "present" and the next run tries again.
            for (const d of docs)if (d.storageKey) {
                await ctx.deps.fileStore.delete(d.storageKey);
                filesDeleted++;
            }
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).set({
                storageKey: null,
                deletedAt: now
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].orderId, o.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].deletedAt)));
            const apps = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).set({
                answersEnc: null,
                surname: null,
                givenNames: null,
                passportHmac: null,
                updatedAt: now
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId, o.id)).returning({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id
            });
            if (apps.length) {
                const ids = apps.map((a)=>a.id);
                await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).set({
                    message: null
                }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId, ids));
                // Staff free text that may name the traveler goes too (the amounts, codes and who-did-what stay).
                const runs = await ctx.tx.select({
                    id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].id
                }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].applicationId, ids));
                if (runs.length) await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"]).set({
                    overrideReason: REMOVED
                }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].runId, runs.map((r)=>r.id)), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].overrideReason} IS NOT NULL`));
            }
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"]).set({
                note: null
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"].orderId, o.id));
            const fs = await ctx.tx.select({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId, o.id));
            if (fs.length) {
                await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"]).set({
                    note: null
                }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].filingId, fs.map((f)=>f.id)));
                await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"]).set({
                    description: REMOVED,
                    resolutionNote: null,
                    portalPage: null
                }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].filingId, fs.map((f)=>f.id)));
            }
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
                tripAnswersEnc: null,
                wrappedDek: null,
                purgedAt: now
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, o.id));
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
                action: 'order.purged',
                orderId: o.id,
                meta: {
                    documents: docs.length,
                    applications: apps.length,
                    paid: o.paidAt !== null
                }
            });
        }
        return {
            purgedOrderIds: due.map((o)=>o.id),
            filesDeleted
        };
    });
}
function claimOutbox(db, actor, input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireSystem"])(actor);
        const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].processedAt), input.topics?.length ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].topic, input.topics) : undefined)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].seq)).limit(input.limit ?? 20).for('update', {
            skipLocked: true
        });
        if (rows.length) await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"]).set({
            attempts: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].attempts} + 1`
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].id, rows.map((r)=>r.id)));
        return rows.map((r)=>({
                id: r.id,
                topic: r.topic,
                orderId: r.orderId,
                payload: r.payload,
                createdAt: r.createdAt,
                attempts: r.attempts + 1
            }));
    });
}
function completeOutbox(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireSystem"])(actor);
        // The error text comes from a mail or queue library: it is cut short and blanked where it looks like passport data.
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"]).set(input.error ? {
            lastError: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["cleanSystemText"])(ctx, String(input.error), 500)
        } : {
            processedAt: ctx.now,
            lastError: null
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.id, 'id')));
    });
}
function logEmail(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireSystem"])(actor);
        if (![
            'payment_received',
            'action_needed',
            'filed',
            'decision_ready'
        ].includes(input.kind)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'kind'
        });
        if (input.status !== 'sent' && input.status !== 'failed') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'status'
        });
        if (typeof input.toEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.toEmail) || input.toEmail.length > 254) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'toEmail'
        });
        const [r] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["emailLog"]).values({
            orderId: input.orderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.orderId, 'orderId') : null,
            kind: input.kind,
            toEmail: input.toEmail.toLowerCase(),
            outboxId: input.outboxId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.outboxId, 'outboxId') : null,
            status: input.status,
            providerMessageId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["cleanSystemText"])(ctx, input.providerMessageId, 200),
            sentAt: ctx.now
        }).returning();
        return {
            emailLogId: r.id
        };
    });
}
}),
"[project]/packages/db/src/services/backoffice.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "FORM_CHANGE_KINDS",
    ()=>FORM_CHANGE_KINDS,
    "assignOrder",
    ()=>assignOrder,
    "assignToMe",
    ()=>assignToMe,
    "getApplicationDetail",
    ()=>getApplicationDetail,
    "getFiling",
    ()=>getFiling,
    "getOrderOverview",
    ()=>getOrderOverview,
    "listActivity",
    ()=>listActivity,
    "listFormReports",
    ()=>listFormReports,
    "listStaff",
    ()=>listStaff,
    "markReady",
    ()=>markReady,
    "markSubmitted",
    ()=>markSubmitted,
    "previewInfoRequest",
    ()=>previewInfoRequest,
    "queryQueue",
    ()=>queryQueue,
    "recordDecision",
    ()=>recordDecision,
    "recordGovFeePayment",
    ()=>recordGovFeePayment,
    "reportFormChanged",
    ()=>reportFormChanged,
    "requestInfo",
    ()=>requestInfo,
    "resolveFormReport",
    ()=>resolveFormReport,
    "resolveInfo",
    ()=>resolveInfo,
    "setGovernmentReference",
    ()=>setGovernmentReference,
    "tickFilingStep",
    ()=>tickFilingStep,
    "transition",
    ()=>transition
]);
/**
 * Back-office services: queue, assignment, detail, info requests, the filing checklist, submission, decision.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/select.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/redaction.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/deadline.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/worktime.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/documents.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/transition.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
function listStaff(db, actor, input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"]).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].displayName);
        return rows.filter((s)=>input.includeInactive || s.active).map((s)=>({
                staffId: s.id,
                displayName: s.displayName,
                email: s.email,
                role: s.role,
                active: s.active
            }));
    });
}
function queryQueue(db, actor, input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const whole = (v, fallback, field)=>v == null ? fallback : Number.isInteger(v) && v >= 1 ? v : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
                field
            });
        const pageSize = Math.min(whole(input.pageSize, 50, 'pageSize'), 200);
        const page = Math.min(whole(input.page, 1, 'page'), 100_000);
        if (input.term != null && (typeof input.term !== 'string' || input.term.length > 100 || /[\u0000-\u001f\u007f]/.test(input.term))) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'term'
        });
        const term = (input.term ?? '').normalize('NFKC').trim();
        const tz = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].workWeek.timeZone;
        const todayStr = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["zonedDate"])(ctx.now, tz);
        const filters = [
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.paid_at IS NOT NULL`
        ];
        if (input.country && /^[A-Za-z]{2}$/.test(input.country)) filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.country_code = ${input.country.toUpperCase()}`);
        if (input.agent === 'me') filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.assigned_to = ${me.id}`);
        else if (input.agent === 'unassigned') filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.assigned_to IS NULL`);
        else if (input.agent && /^[0-9a-f-]{36}$/i.test(input.agent)) filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.assigned_to = ${input.agent}`);
        if (input.arrival === '7d' || input.arrival === '30d') filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.arrival_date BETWEEN ${todayStr}::date AND ${todayStr}::date + ${input.arrival === '7d' ? 7 : 30}`);
        const open = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`a.status IN ('draft', 'needs_info', 'ready_to_submit')`;
        if (input.due === 'overdue') filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${open} AND o.filing_deadline_at < ${ctx.now}`);
        if (input.due === 'today') filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${open} AND o.filing_deadline_at >= ${ctx.now} AND (o.filing_deadline_at AT TIME ZONE ${tz})::date = ${todayStr}::date`);
        let matchedBy = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`NULL::text`;
        let passportSearched = false;
        if (term) {
            const hasDigit = /\d/.test(term);
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["normalizePassportNumber"])(term);
            // A term that could be a passport number is never sent to the database as text (it would sit in the
            // server's statement log): it is looked up by keyed hash only, against passports and references.
            const passportShaped = hasDigit && !/^DV-/i.test(term) && (/^\d{7,9}$/.test(normalized) || /^[A-Z0-9]{6,9}$/.test(normalized) && /[A-Z]/.test(normalized));
            const digitsOnly = /^\d{5,6}$/.test(term);
            const like = (s)=>s.replace(/[\\%_]/g, (c)=>`\\${c}`);
            const orderMatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isOrderNumber"])(term.toUpperCase()) || /^DV-\d+$/i.test(term) ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.public_no ILIKE ${like(term) + '%'}` : digitsOnly ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.public_no LIKE ${'DV-' + term + '%'}` : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`false`;
            const words = !hasDigit ? term.split(/\s+/).filter((w)=>w.length > 0) : [];
            const nameMatch = words.length && term.length >= 2 ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].join(words.map((w)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`(coalesce(a.surname, '') || ' ' || coalesce(a.given_names, '')) ILIKE ${'%' + like(w) + '%'}`), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]` AND `) : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`false`;
            // A term that holds something shaped like passport data (a number inside other text) is not bound as a
            // pattern either: references are then matched exactly, by keyed hash.
            const holdsSensitive = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findSensitiveInText"])(term, {}, {
                referenceYear: ctx.now.getUTCFullYear()
            }).length > 0;
            const refMatch = passportShaped || holdsSensitive ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`f.gov_reference_hmac = ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["referenceIndex"])(ctx, term)}` : hasDigit ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`(a.gov_reference ILIKE ${like(term) + '%'} OR f.gov_reference ILIKE ${like(term) + '%'})` : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`false`;
            const passportMatch = passportShaped ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`a.passport_hmac = ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["blindIndex"])(ctx.deps.passportHmacKey, normalized)}` : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`false`;
            passportSearched = passportShaped;
            matchedBy = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`CASE WHEN ${orderMatch} THEN 'order' WHEN ${nameMatch} THEN 'name' WHEN ${refMatch} THEN 'reference' WHEN ${passportMatch} THEN 'passport' END`;
            filters.push(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`(${orderMatch} OR (${nameMatch}) OR ${refMatch} OR ${passportMatch})`);
        }
        const base = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`FROM applications a JOIN orders o ON o.id = a.order_id LEFT JOIN filings f ON f.id = a.filing_id
      LEFT JOIN staff s ON s.id = o.assigned_to LEFT JOIN decisions d ON d.id = a.decision_id`;
        const where = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"].join(filters, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]` AND `);
        const statusFilter = input.status && __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["APPLICATION_STATUSES"].includes(input.status) ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]` AND a.status = ${input.status}` : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]``;
        const dir = input.dir === 'desc' ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`DESC` : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`ASC`;
        const done = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`(a.status IN ('submitted', 'approved', 'rejected'))`;
        const order = input.sort === 'arrival' ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`o.arrival_date ${dir} NULLS LAST, o.public_no, a.position` : __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${done} ASC, o.filing_deadline_at ${dir} NULLS LAST, o.public_no, a.position`;
        const rows = await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      SELECT a.id AS application_id, o.id AS order_id, o.public_no, a.position, a.surname, a.given_names, a.status, a.status_changed_at,
             o.country_code, o.product_code, o.arrival_date::text AS arrival_date, o.filing_deadline_at, o.hard_deadline_at, o.promise_paused_at, o.paid_at,
             o.assigned_to, s.display_name AS assigned_to_name, a.filing_id, coalesce(a.gov_reference, f.gov_reference) AS gov_reference,
             f.submitted_at, d.decision_date::text AS decision_date,
             (SELECT count(*) FROM applications x WHERE x.order_id = o.id)::int AS travelers,
             (SELECT count(*) FROM check_results cr WHERE cr.result = 'fail' AND cr.override_at IS NULL AND cr.run_id =
                (SELECT r.id FROM check_runs r WHERE r.application_id = a.id ORDER BY r.seq DESC LIMIT 1))::int AS failed_checks,
             ${matchedBy} AS matched_by
      ${base} WHERE ${where}${statusFilter}
      ORDER BY ${order} LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`);
        const countRows = await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`SELECT a.status, count(*)::int AS n ${base} WHERE ${where} GROUP BY a.status`);
        const [totals] = (await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`
      SELECT count(*)::int AS total, count(DISTINCT o.id)::int AS total_orders,
             count(DISTINCT o.id) FILTER (WHERE ${open} AND o.filing_deadline_at < ${ctx.now})::int AS overdue,
             count(DISTINCT o.id) FILTER (WHERE ${open} AND o.filing_deadline_at >= ${ctx.now} AND (o.filing_deadline_at AT TIME ZONE ${tz})::date = ${todayStr}::date)::int AS due_today,
             count(DISTINCT o.id) FILTER (WHERE o.assigned_to IS NULL AND ${open})::int AS unassigned
      ${base} WHERE ${where}${statusFilter}`)).rows;
        if (passportSearched) {
            // Who searched, when, and whose record came up (never the number). No match is logged too.
            const found = (await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`SELECT a.id, a.order_id FROM applications a WHERE a.passport_hmac = ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["blindIndex"])(ctx.deps.passportHmacKey, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["normalizePassportNumber"])(term))} LIMIT 20`)).rows;
            if (found.length === 0) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logAccess"])(ctx, actor, 'passport_search', {});
            for (const f of found)await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logAccess"])(ctx, actor, 'passport_search', {
                orderId: f.order_id,
                applicationId: f.id
            });
        }
        const counts = Object.fromEntries(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["APPLICATION_STATUSES"].map((s)=>[
                s,
                0
            ]));
        for (const r of countRows.rows)counts[r.status] = r.n;
        const d = (v)=>v == null ? null : v instanceof Date ? v : new Date(String(v));
        return {
            rows: rows.rows.map((r)=>({
                    applicationId: r.application_id,
                    orderId: r.order_id,
                    orderNo: r.public_no,
                    position: r.position,
                    isLead: r.position === 0,
                    surname: r.surname,
                    givenNames: r.given_names,
                    status: r.status,
                    statusChangedAt: d(r.status_changed_at),
                    failedChecks: r.failed_checks,
                    countryCode: r.country_code,
                    productCode: r.product_code,
                    arrivalDate: r.arrival_date,
                    travelers: r.travelers,
                    fileByAt: d(r.filing_deadline_at),
                    lastSafeFilingAt: d(r.hard_deadline_at),
                    lastSafeFilingDate: r.hard_deadline_at ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["zonedDate"])(d(r.hard_deadline_at), tz) : null,
                    promisePaused: r.promise_paused_at != null,
                    paidAt: d(r.paid_at),
                    assignedTo: r.assigned_to,
                    assignedToName: r.assigned_to_name,
                    filingId: r.filing_id,
                    governmentReference: r.gov_reference,
                    filedAt: d(r.submitted_at),
                    decidedOn: r.decision_date,
                    matchedBy: r.matched_by
                })),
            total: totals?.total ?? 0,
            totalOrders: totals?.total_orders ?? 0,
            counts,
            tiles: {
                overdue: totals?.overdue ?? 0,
                dueToday: totals?.due_today ?? 0,
                unassigned: totals?.unassigned ?? 0
            },
            passportSearched,
            page,
            pageSize
        };
    });
}
function assignOrder(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.orderId, 'orderId');
        const to = input.toStaffId == null ? input.toStaffId === null ? null : me.id : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.toStaffId, 'toStaffId');
        const onlyIfUnassigned = input.onlyIfUnassigned ?? me.role !== 'admin';
        if (me.role !== 'admin' && (to !== me.id || !onlyIfUnassigned)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('admin_required');
        let toName = null;
        if (to) {
            const [target] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, to));
            if (!target || !target.active) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'staff'
            });
            toName = target.displayName;
        }
        // One statement decides the race; no read-then-write.
        const updated = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
            assignedTo: to,
            assignedAt: to ? ctx.now : null
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, input.orderId), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].paidAt} IS NOT NULL`, onlyIfUnassigned ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].assignedTo) : undefined)).returning({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id
        });
        if (updated.length === 0) {
            const [o] = await ctx.tx.select({
                paidAt: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].paidAt,
                assignedTo: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].assignedTo,
                name: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].displayName
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).leftJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].assignedTo)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, input.orderId));
            if (!o) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'order'
            });
            if (!o.paidAt) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_not_paid');
            if (o.assignedTo === to) return {
                assignedTo: to,
                assignedToName: toName
            };
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('already_assigned', {
                assignedTo: o.assignedTo,
                assignedToName: o.name
            });
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'order.assigned',
            orderId: input.orderId,
            fields: [
                'assignedTo'
            ],
            meta: {
                assignedTo: to
            }
        });
        return {
            assignedTo: to,
            assignedToName: toName
        };
    });
}
function assignToMe(db, actor, input) {
    return assignOrder(db, actor, {
        orderId: input.orderId,
        toStaffId: actor.id,
        onlyIfUnassigned: true
    });
}
async function overview(ctx, order) {
    const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
    const fs = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId, order.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].position);
    const [agent] = order.assignedTo ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, order.assignedTo)) : [];
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configOrNone"])(ctx, order);
    return {
        orderId: order.id,
        orderNo: order.publicNo,
        countryCode: order.countryCode,
        productCode: order.productCode,
        configVersion: order.configVersion,
        filingUnit: config?.availability === 'offered' ? config.portal.filingUnit : null,
        arrivalDate: order.arrivalDate,
        exitDate: order.exitDate,
        paidAt: order.paidAt,
        purged: order.purgedAt !== null,
        assignedTo: order.assignedTo,
        assignedToName: agent?.displayName ?? null,
        fileByAt: order.filingDeadlineAt,
        lastSafeFilingAt: order.hardDeadlineAt,
        promiseDeadlineAt: order.promiseDeadlineAt,
        promisePaused: order.promisePausedAt !== null,
        travelers: apps.map((a)=>({
                applicationId: a.id,
                position: a.position,
                isLead: a.position === 0,
                surname: a.surname,
                givenNames: a.givenNames,
                status: a.status,
                filingId: a.filingId,
                hasDecision: a.decisionId !== null
            })),
        filings: fs.map((f)=>({
                filingId: f.id,
                position: f.position,
                unit: f.unit,
                governmentReference: f.govReference,
                submittedAt: f.submittedAt,
                applicationIds: apps.filter((a)=>a.filingId === f.id).map((a)=>a.id)
            }))
    };
}
function getOrderOverview(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        return overview(ctx, await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, 'orderNo' in input ? {
            publicNo: input.orderNo
        } : {
            orderId: input.orderId
        }, false));
    });
}
function getApplicationDetail(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        if (input.orderNo && input.orderNo !== order.publicNo) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
            what: 'application'
        });
        const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
        const run = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["latestRun"])(ctx, app.id);
        const docs = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, app.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].createdAt);
        const [req] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId, app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt)));
        const [dec] = app.decisionId ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].id, app.decisionId)) : [];
        const [snap] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt)));
        const opened = await ctx.tx.selectDistinct({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].documentId
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].actorId, actor.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].applicationId, app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].purpose, 'document_open')));
        const ov = await overview(ctx, order);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logAccess"])(ctx, actor, input.purpose ?? 'detail_view', {
            orderId: order.id,
            applicationId: app.id
        });
        return {
            order: ov,
            applicationId: app.id,
            position: app.position,
            isLead: app.position === 0,
            status: app.status,
            statusChangedAt: app.statusChangedAt,
            answersVersion: app.answersVersion,
            answers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, app, key),
            tripAnswers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key),
            checks: run ? {
                runId: run.run.id,
                applicationId: app.id,
                trigger: run.run.trigger,
                answersVersion: run.run.answersVersion,
                createdAt: run.run.createdAt,
                results: run.results.map(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toResultView"]),
                failuresWithoutOverride: run.failuresWithoutOverride
            } : null,
            documents: docs.filter((d)=>!d.supersededAt).map(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toDocumentView"]),
            openInfoRequest: req ? {
                id: req.id,
                message: req.message,
                templateKey: req.templateKey,
                createdAt: req.createdAt,
                createdBy: req.createdBy,
                items: req.items
            } : null,
            filing: ov.filings.find((f)=>f.filingId === app.filingId) ?? null,
            decision: dec ? {
                decisionId: dec.id,
                outcome: dec.outcome,
                governmentReference: dec.govReference,
                decisionDate: dec.decisionDate,
                documentId: dec.documentId,
                recordedBy: dec.recordedBy,
                recordedAt: dec.createdAt
            } : null,
            money: snap ? {
                governmentFeeMinor: snap.governmentTotalMinor,
                serviceFeeMinor: snap.serviceTotalMinor,
                totalMinor: snap.totalMinor,
                currency: 'ILS'
            } : null,
            viewerOpened: opened.map((o)=>o.id).filter((x)=>!!x)
        };
    });
}
async function stepViews(ctx, filingId) {
    const rows = await ctx.tx.select({
        s: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"],
        name: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].displayName
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).leftJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].doneByStaffId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filingId)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].position));
    const firstOpen = rows.find((r)=>!r.s.doneAt)?.s.stepKey;
    return rows.map(({ s, name })=>({
            stepKey: s.stepKey,
            position: s.position,
            label: s.label,
            kind: s.kind,
            byHand: s.byHand,
            done: s.doneAt !== null,
            doneAt: s.doneAt,
            doneByKind: s.doneByKind,
            doneByStaffId: s.doneByStaffId,
            doneByName: name,
            current: s.stepKey === firstOpen
        }));
}
async function submissionGaps(ctx, filingId, apps, filing) {
    const missing = [];
    for (const a of apps){
        if (a.status !== 'ready_to_submit') {
            missing.push({
                code: 'not_ready',
                applicationId: a.id
            });
            continue;
        }
        // Every traveler of the filing must have been checked against the answers stored now.
        const [o] = await ctx.tx.select({
            v: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].tripAnswersVersion
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, a.orderId));
        const run = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["latestRun"])(ctx, a.id);
        if (!run || run.run.answersVersion !== a.answersVersion || run.run.tripAnswersVersion !== o?.v) missing.push({
            code: 'checks_stale',
            applicationId: a.id
        });
    }
    const steps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filingId)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].position));
    for (const s of steps){
        if (!s.doneAt) missing.push({
            code: 'step_not_ticked',
            stepKey: s.stepKey
        });
        else if (s.byHand && s.doneByKind !== 'staff') missing.push({
            code: 'step_not_by_person',
            stepKey: s.stepKey
        });
    }
    if (steps.some((s)=>s.kind === 'payment')) {
        const [p] = await ctx.tx.select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].id
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].filingId, filingId)).limit(1);
        if (!p) missing.push({
            code: 'gov_fee_not_recorded',
            stepKey: steps.find((s)=>s.kind === 'payment').stepKey
        });
    }
    if (!filing.govReference?.trim()) missing.push({
        code: 'reference_missing'
    });
    return missing;
}
async function loadFiling(ctx, filingId) {
    const [peek] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(filingId, 'filingId')));
    if (!peek) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
        what: 'filing'
    });
    const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
        orderId: peek.orderId
    });
    const [filing] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, filingId)).for('update');
    const apps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].filingId, filingId)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].position).for('update');
    return {
        filing: filing,
        order,
        apps
    };
}
function getFiling(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { filing, order, apps } = await loadFiling(ctx, input.filingId);
        const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
        const ids = apps.map((a)=>a.id);
        const docs = ids.length ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, ids), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].supersededAt))).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].createdAt) : [];
        const lines = ids.length ? await ctx.tx.select({
            l: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].priceSnapshotId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].applicationId, ids), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].kind, 'government_fee'), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt))) : [];
        const orig = new Map();
        for (const { l } of lines)orig.set(l.originalCurrency, (orig.get(l.originalCurrency) ?? 0) + l.originalAmountMinor);
        const pays = await ctx.tx.select({
            p: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"],
            name: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].displayName
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"]).leftJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].recordedBy)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].filingId, filing.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].createdAt);
        const cons = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"].orderId, order.id));
        const ready = ids.length ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].applicationId, ids), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].action, 'status.markReady'))).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].seq)) : [];
        const travelers = [];
        for (const a of apps){
            const r = ready.find((x)=>x.applicationId === a.id);
            travelers.push({
                applicationId: a.id,
                position: a.position,
                status: a.status,
                surname: a.surname,
                givenNames: a.givenNames,
                answers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, a, key),
                documents: docs.filter((d)=>d.applicationId === a.id).map(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toDocumentView"]),
                readyBy: r && a.status !== 'draft' && a.status !== 'needs_info' ? {
                    staffId: r.actorId,
                    at: r.at
                } : null
            });
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logAccess"])(ctx, actor, input.purpose ?? 'assist_view', {
                orderId: order.id,
                applicationId: a.id
            });
        }
        return {
            order: await overview(ctx, order),
            filingId: filing.id,
            position: filing.position,
            unit: filing.unit,
            governmentReference: filing.govReference,
            governmentReferenceSetAt: filing.govReferenceSetAt,
            submittedAt: filing.submittedAt,
            steps: await stepViews(ctx, filing.id),
            travelers,
            tripAnswers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key),
            feeDue: {
                original: [
                    ...orig
                ].map(([currency, amountMinor])=>({
                        currency,
                        amountMinor
                    })),
                chargedIlsMinor: lines.reduce((a, { l })=>a + l.amountMinor, 0),
                travelers: apps.length
            },
            feePayments: pays.map(({ p, name })=>({
                    id: p.id,
                    amountMinor: p.amountMinor,
                    currency: p.currency,
                    paidAt: p.paidAt,
                    cardLabel: p.cardLabel,
                    reference: p.reference,
                    receiptDocumentId: p.receiptDocumentId,
                    note: p.note,
                    recordedBy: p.recordedBy,
                    recordedByName: name
                })),
            consents: cons.map((c)=>({
                    key: c.declarationKey,
                    version: c.version,
                    acceptedAt: c.acceptedAt,
                    locale: c.locale
                })),
            missing: filing.submittedAt ? [] : await submissionGaps(ctx, filing.id, apps, filing)
        };
    });
}
function listActivity(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        }, false);
        if (input.limit != null && (!Number.isInteger(input.limit) || input.limit < 1)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'limit'
        });
        if (input.applicationId != null) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.applicationId, 'applicationId');
        if (input.before != null && (!(input.before instanceof Date) || Number.isNaN(input.before.getTime()))) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'before'
        });
        const limit = Math.min(input.limit ?? 100, 500);
        const filter = input.filter ?? 'all';
        const names = new Map((await ctx.tx.select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id,
            n: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].displayName
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"])).map((s)=>[
                s.id,
                s.n
            ]));
        const out = [];
        if (filter !== 'access') {
            const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].orderId, order.id), input.applicationId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].applicationId, input.applicationId) : undefined, input.before ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].at} < ${input.before}` : undefined)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].at), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].seq)).limit(limit);
            for (const r of rows)out.push({
                source: 'activity',
                id: r.id,
                at: r.at,
                actorKind: r.actorKind,
                actorId: r.actorId,
                actorName: names.get(r.actorId) ?? null,
                action: r.action,
                applicationId: r.applicationId,
                filingId: r.filingId,
                documentId: null,
                fromStatus: r.fromStatus,
                toStatus: r.toStatus,
                fields: r.fields,
                meta: r.meta
            });
        }
        if (filter !== 'activity') {
            const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].orderId, order.id), input.applicationId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].applicationId, input.applicationId) : undefined, input.before ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].at} < ${input.before}` : undefined)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"].at)).limit(limit);
            for (const r of rows)out.push({
                source: 'access',
                id: r.id,
                at: r.at,
                actorKind: r.actorKind,
                actorId: r.actorId,
                actorName: names.get(r.actorId) ?? null,
                action: `access.${r.purpose}`,
                applicationId: r.applicationId,
                filingId: null,
                documentId: r.documentId,
                fromStatus: null,
                toStatus: null,
                fields: [],
                meta: {}
            });
        }
        return out.sort((a, b)=>b.at.getTime() - a.at.getTime()).slice(0, limit);
    });
}
async function buildInfoRequest(ctx, order, input) {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
    const message = (input.message ?? '').trim();
    if (message.length > 2000) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'message'
    });
    if (!Array.isArray(input.items) || input.items.length === 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'items'
    });
    const items = input.items.map((i)=>{
        const label = i.type === 'field' ? config.fields.find((f)=>f.key === i.key)?.label.en : i.type === 'document' ? config.documents.find((d)=>d.kind === i.key)?.label.en : undefined;
        if (!label) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(i.type === 'document' ? 'unknown_document_kind' : 'unknown_field', {
            key: i.key
        });
        return {
            type: i.type,
            key: i.key,
            label
        };
    });
    if (new Set(items.map((i)=>`${i.type}:${i.key}`)).size !== items.length) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'items'
    });
    if (input.templateKey && !config.content.infoRequestTemplates.some((t)=>t.key === input.templateKey)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'templateKey'
    });
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, message, await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["knownSensitive"])(ctx, order), 'message');
    return {
        labels: items.map((i)=>i.label),
        items,
        message,
        templateKey: input.templateKey ?? null
    };
}
function previewInfoRequest(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        return buildInfoRequest(ctx, order, input);
    });
}
function requestInfo(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        if (app.status !== 'draft' && app.status !== 'ready_to_submit') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('illegal_transition', {
            status: app.status
        });
        if (!order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_not_paid');
        const built = await buildInfoRequest(ctx, order, input);
        const [req] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).values({
            applicationId: app.id,
            fromStatus: app.status,
            items: built.items.map((i)=>({
                    type: i.type,
                    key: i.key,
                    replacedAt: null
                })),
            templateKey: built.templateKey,
            message: built.message || null,
            createdBy: me.id,
            createdAt: ctx.now
        }).returning();
        const t = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applyTransition"])(ctx, actor, order, app, 'requestInfo', {
            infoRequestId: req.id
        });
        if (!order.promisePausedAt && order.promiseDeadlineAt && order.hardDeadlineAt) {
            const p = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pausePromise"])({
                promiseDeadlineAt: order.promiseDeadlineAt,
                hardDeadlineAt: order.hardDeadlineAt,
                now: ctx.now
            });
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
                promisePausedAt: ctx.now,
                promiseRemainingMs: p.remainingMs,
                filingDeadlineAt: p.filingDeadlineAt
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id));
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'info.requested',
            orderId: order.id,
            applicationId: app.id,
            fields: built.items.map((i)=>i.type === 'document' ? `document.${i.key}` : i.key),
            meta: {
                infoRequestId: req.id,
                templateKey: built.templateKey
            }
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'info.requested', order.id, {
            orderId: order.id,
            publicNo: order.publicNo,
            applicationId: app.id,
            infoRequestId: req.id,
            labels: built.labels
        });
        return {
            infoRequestId: req.id,
            status: t.to,
            labels: built.labels
        };
    });
}
function resolveInfo(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        let applicationId = 'applicationId' in input ? input.applicationId : null;
        if (!applicationId) {
            const [r] = await ctx.tx.select({
                applicationId: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.infoRequestId, 'infoRequestId')));
            if (!r) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'info_request'
            });
            applicationId = r.applicationId;
        }
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, applicationId);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        if (app.status !== 'needs_info') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('illegal_transition', {
            status: app.status
        });
        const [open] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId, app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt))).for('update');
        if (!open) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('no_open_info_request');
        const left = open.items.filter((i)=>!i.replacedAt);
        if (left.length) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('info_items_not_replaced', {
            items: left.map((i)=>({
                    type: i.type,
                    key: i.key
                }))
        });
        const run = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksIn"])(ctx, actor, order, app, 'info_resolved');
        const t = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applyTransition"])(ctx, actor, order, app, 'travelerResolved', {
            checksRerun: true
        });
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).set({
            resolvedAt: ctx.now
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].id, open.id));
        const [waiting] = await ctx.tx.select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].status, 'needs_info'), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ne"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, app.id))).limit(1);
        if (!waiting && order.promisePausedAt && order.promiseDeadlineAt && order.hardDeadlineAt) {
            const r = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resumePromise"])({
                remainingMs: Number(order.promiseRemainingMs ?? 0),
                previousPromiseDeadlineAt: order.promiseDeadlineAt,
                hardDeadlineAt: order.hardDeadlineAt,
                now: ctx.now
            });
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
                promisePausedAt: null,
                promiseRemainingMs: null,
                promiseDeadlineAt: r.promiseDeadlineAt,
                filingDeadlineAt: r.filingDeadlineAt
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id));
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'info.resolved',
            orderId: order.id,
            applicationId: app.id,
            meta: {
                infoRequestId: open.id
            }
        });
        return {
            status: t.to,
            failuresWithoutOverride: run.failuresWithoutOverride
        };
    });
}
function markReady(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        return {
            status: (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applyTransition"])(ctx, actor, order, app, 'markReady')).to
        };
    });
}
// ---------------------------------------------------------------- filing checklist
/** A government reference that is really a traveler's passport number (a paste mistake) would leak into search, logs and emails. */ async function refuseReferenceIsPassport(ctx, order, reference) {
    if (/[\u0000-\u001f\u007f]/.test(reference)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'reference'
    });
    const known = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["knownSensitive"])(ctx, order);
    // Equal to a passport number, or holding one (or a date of birth) inside it.
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findSensitiveInText"])(reference, known, {
        shapes: false,
        referenceYear: ctx.now.getUTCFullYear()
    }).length) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('reference_is_passport_number');
}
/** One at a time per country and reference, so two filings cannot both pass the duplicate check (review N6). */ const lockReference = (ctx, countryCode, reference)=>ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`SELECT pg_advisory_xact_lock(hashtextextended(${`govref:${countryCode}:${(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["referenceIndex"])(ctx, reference)}`}, 0))`);
async function tickStep(ctx, actor, filingId, stepKey, staffId) {
    const steps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filingId)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].position)).for('update');
    const step = steps.find((s)=>s.stepKey === stepKey) ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('step_not_found', {
        stepKey
    });
    if (step.doneAt) return;
    const firstOpen = steps.find((s)=>!s.doneAt);
    if (firstOpen.stepKey !== stepKey) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('step_out_of_order', {
        stepKey,
        currentStepKey: firstOpen.stepKey
    });
    // A by-hand step is ticked by a person in a staff session. Nothing else can tick it (the table has a CHECK too).
    if (step.byHand && (actor.kind !== 'staff' || !staffId)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('staff_required', {
        stepKey
    });
    await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).set({
        doneAt: ctx.now,
        doneByKind: actor.kind === 'staff' ? 'staff' : 'system',
        doneByStaffId: actor.kind === 'staff' ? staffId : null
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].id, step.id));
}
function tickFilingStep(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = actor.kind === 'staff' ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor) : null;
        if (actor.kind === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('staff_required');
        const { filing, order, apps } = await loadFiling(ctx, input.filingId);
        if (!order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_not_paid');
        if (filing.submittedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('filing_submitted');
        const notReady = apps.find((a)=>a.status !== 'ready_to_submit');
        if (notReady) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_ready', {
            applicationId: notReady.id
        });
        const steps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filing.id)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].position)).for('update');
        const step = steps.find((s)=>s.stepKey === input.stepKey) ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('step_not_found', {
            stepKey: input.stepKey
        });
        if (input.undo) {
            if (!me) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('staff_required');
            const lastDone = [
                ...steps
            ].reverse().find((s)=>s.doneAt);
            if (!step.doneAt || lastDone?.stepKey !== step.stepKey) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('step_out_of_order', {
                stepKey: step.stepKey,
                currentStepKey: lastDone?.stepKey ?? null
            });
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).set({
                doneAt: null,
                doneByKind: null,
                doneByStaffId: null
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].id, step.id));
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
                action: 'filing.step_undone',
                orderId: order.id,
                filingId: filing.id,
                meta: {
                    stepKey: step.stepKey,
                    kind: step.kind,
                    byHand: step.byHand
                }
            });
        } else {
            if (step.kind === 'payment' && !step.doneAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('use_record_gov_fee_payment', {
                stepKey: step.stepKey
            });
            const was = step.doneAt;
            await tickStep(ctx, actor, filing.id, step.stepKey, me?.id ?? null);
            if (!was) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
                action: 'filing.step_ticked',
                orderId: order.id,
                filingId: filing.id,
                meta: {
                    stepKey: step.stepKey,
                    kind: step.kind,
                    byHand: step.byHand
                }
            });
        }
        return {
            steps: await stepViews(ctx, filing.id)
        };
    });
}
function setGovernmentReference(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { filing, order } = await loadFiling(ctx, input.filingId);
        if (filing.submittedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('filing_submitted');
        const reference = (input.reference ?? '').trim();
        if (!reference) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('reference_missing');
        if (reference.length > 100) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'reference'
        });
        await refuseReferenceIsPassport(ctx, order, reference);
        await lockReference(ctx, order.countryCode, reference);
        const [dup] = await ctx.tx.select({
            orderNo: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].publicNo
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].govReferenceHmac, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["referenceIndex"])(ctx, reference)), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].countryCode, order.countryCode), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ne"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, filing.id))).limit(1);
        if (dup) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('reference_duplicate', {
            orderNo: dup.orderNo
        });
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).set({
            govReference: reference,
            govReferenceHmac: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["referenceIndex"])(ctx, reference),
            govReferenceSetBy: me.id,
            govReferenceSetAt: ctx.now
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, filing.id));
        // The reference itself is not personal data, but it is kept out of the log all the same.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'filing.reference_set',
            orderId: order.id,
            filingId: filing.id,
            fields: [
                'govReference'
            ],
            meta: {
                changed: filing.govReference !== null
            }
        });
        return {
            reference
        };
    });
}
function recordGovFeePayment(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { filing, order, apps } = await loadFiling(ctx, input.filingId);
        if (!order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_not_paid');
        if (filing.submittedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('filing_submitted');
        if (!Number.isInteger(input.amountMinor) || input.amountMinor < 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'amountMinor'
        });
        if (!/^[A-Z]{3}$/.test(input.currency ?? '')) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'currency'
        });
        const cardLabel = (input.cardLabel ?? '').trim();
        if (!cardLabel || /\d{7,}/.test(cardLabel.replace(/[\s-]/g, ''))) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'cardLabel'
        });
        const paidAt = input.paidAt ?? ctx.now;
        if (!(paidAt instanceof Date) || Number.isNaN(paidAt.getTime()) || paidAt.getTime() > ctx.now.getTime() + 5 * 60_000) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'paidAt'
        });
        if (cardLabel.length > 80 || (input.portalRef ?? '').length > 200 || (input.note ?? '').length > 1000) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'note'
        });
        const known = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["knownSensitive"])(ctx, order);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, input.note, known, 'note');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, cardLabel, known, 'cardLabel', {
            shapes: false
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, input.portalRef, known, 'portalRef', {
            shapes: false
        });
        if (input.receiptDocumentId) {
            const [doc] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.receiptDocumentId, 'receiptDocumentId')), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].orderId, order.id)));
            if (!doc) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'document'
            });
        }
        const steps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filing.id)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].position));
        const payStep = steps.find((s)=>s.kind === 'payment' && !s.doneAt);
        if (payStep) {
            const notReady = apps.find((a)=>a.status !== 'ready_to_submit');
            if (notReady) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_ready', {
                applicationId: notReady.id
            });
        }
        const [p] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"]).values({
            filingId: filing.id,
            amountMinor: input.amountMinor,
            currency: input.currency,
            paidAt,
            cardLabel,
            reference: input.portalRef?.trim() || null,
            receiptDocumentId: input.receiptDocumentId ?? null,
            note: input.note?.trim() || null,
            recordedBy: me.id,
            createdAt: ctx.now
        }).returning();
        if (payStep) await tickStep(ctx, actor, filing.id, payStep.stepKey, me.id);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'filing.gov_fee_recorded',
            orderId: order.id,
            filingId: filing.id,
            meta: {
                govFeePaymentId: p.id,
                amountMinor: input.amountMinor,
                currency: input.currency,
                stepTicked: payStep?.stepKey ?? null
            }
        });
        return {
            govFeePaymentId: p.id,
            steps: await stepViews(ctx, filing.id)
        };
    });
}
function markSubmitted(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { filing, order, apps } = await loadFiling(ctx, input.filingId);
        if (filing.submittedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('filing_submitted');
        if (apps.length === 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('conflict');
        const [gap] = await submissionGaps(ctx, filing.id, apps, filing);
        if (gap) {
            const [s] = gap.stepKey ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filing.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].stepKey, gap.stepKey))) : [];
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(gap.code, {
                ...gap.stepKey ? {
                    stepKey: gap.stepKey,
                    label: s?.label
                } : {},
                ...gap.applicationId ? {
                    applicationId: gap.applicationId
                } : {}
            });
        }
        // What the agent checked is what gets filed: every traveler's latest check run must be for the answers and
        // trip answers stored now (review B2). Edits after "ready" already send a traveler back; this is the backstop.
        for (const a of apps){
            const run = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["latestRun"])(ctx, a.id);
            if (!run || run.run.answersVersion !== a.answersVersion || run.run.tripAnswersVersion !== order.tripAnswersVersion) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('checks_stale', {
                applicationId: a.id
            });
        }
        await lockReference(ctx, order.countryCode, filing.govReference);
        const [dup] = await ctx.tx.select({
            orderNo: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].publicNo
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].govReference, filing.govReference), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].countryCode, order.countryCode), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ne"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, filing.id))).limit(1);
        if (dup) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('reference_duplicate', {
            orderNo: dup.orderNo
        });
        for (const a of apps)await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applyTransition"])(ctx, actor, order, a, 'markSubmitted');
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).set({
            submittedAt: ctx.now
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, filing.id));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'filing.submitted',
            orderId: order.id,
            filingId: filing.id,
            meta: {
                applications: apps.length
            }
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'filing.submitted', order.id, {
            orderId: order.id,
            publicNo: order.publicNo,
            filingId: filing.id,
            applicationIds: apps.map((a)=>a.id)
        });
        return {
            applicationIds: apps.map((a)=>a.id),
            governmentReference: filing.govReference,
            submittedAt: ctx.now
        };
    });
}
function recordDecision(db, actor, input) {
    let storedKey = null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        if (app.status !== 'submitted') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('illegal_transition', {
            status: app.status
        });
        if (input.outcome !== 'approved' && input.outcome !== 'rejected') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'outcome'
        });
        const reference = (input.govReference ?? input.reference ?? '').trim();
        if (!reference) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('decision_incomplete', {
            field: 'govReference'
        });
        await refuseReferenceIsPassport(ctx, order, reference);
        if (reference.length > 100) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'govReference'
        });
        // The decision date: a real date, not after today and not before the order was paid (both in Israel time).
        const tz = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].workWeek.timeZone;
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(input.decisionDate) || input.decisionDate > (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["zonedDate"])(ctx.now, tz) || !order.paidAt || input.decisionDate < (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["zonedDate"])(order.paidAt, tz)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'decisionDate'
        });
        let documentId, sha256;
        if (input.file) {
            if (!(input.file.bytes instanceof Uint8Array) || input.file.bytes.length === 0 || !input.file.mime) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('decision_incomplete', {
                field: 'file'
            });
            // The government's decision is a PDF or an image, judged by its bytes; the stored type is that type.
            const type = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sniffMime"])(input.file.bytes);
            if (!type || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isPdfOrImage"])(input.file.bytes)) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('document_type_not_accepted', {
                field: 'file'
            });
            const stored = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["storeDocument"])(ctx, actor, order, {
                applicationId: app.id,
                filingId: app.filingId ?? undefined,
                kind: 'decision',
                source: 'government',
                mime: type,
                content: input.file.bytes
            });
            storedKey = stored.storageKey;
            documentId = stored.documentId;
            sha256 = stored.sha256;
        } else {
            // A stored file can be the decision only if it was stored as one: kind `decision`, from the government.
            const [doc] = input.documentId ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.documentId, 'documentId')), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].source, 'government'), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].kind, 'decision'))) : [];
            if (!doc) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('decision_incomplete', {
                field: 'file'
            });
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isPdfOrImage"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$documents$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["verifiedBytes"])(ctx, doc))) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('document_type_not_accepted', {
                field: 'file'
            });
            documentId = doc.id;
            sha256 = doc.sha256;
        }
        const [dec] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"]).values({
            applicationId: app.id,
            outcome: input.outcome,
            govReference: reference,
            decisionDate: input.decisionDate,
            documentId,
            recordedBy: me.id,
            createdAt: ctx.now
        }).returning();
        const t = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applyTransition"])(ctx, actor, order, app, 'recordDecision', {
            decisionId: dec.id
        });
        // The deletion date follows the decision: 90 days after a refusal, and never sooner than 30 days after any decision.
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refreshPurgeAfter"])(ctx, order);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'decision.recorded',
            orderId: order.id,
            applicationId: app.id,
            filingId: app.filingId,
            meta: {
                decisionId: dec.id,
                documentId,
                outcome: input.outcome
            }
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'decision.recorded', order.id, {
            orderId: order.id,
            publicNo: order.publicNo,
            applicationId: app.id,
            decisionId: dec.id,
            outcome: input.outcome
        });
        return {
            decisionId: dec.id,
            documentId,
            sha256,
            status: t.to
        };
    }).catch(async (e)=>{
        if (storedKey) await db.deps.fileStore.delete(storedKey).catch(()=>undefined);
        throw e;
    });
}
async function transition(db, actor, input) {
    switch(input.command){
        case 'requestInfo':
            return {
                applicationIds: [
                    input.applicationId
                ],
                status: (await requestInfo(db, actor, input)).status
            };
        case 'travelerResolved':
            return {
                applicationIds: [
                    input.applicationId
                ],
                status: (await resolveInfo(db, actor, input)).status
            };
        case 'markReady':
            return {
                applicationIds: [
                    input.applicationId
                ],
                status: (await markReady(db, actor, input)).status
            };
        case 'markSubmitted':
            return {
                applicationIds: (await markSubmitted(db, actor, input)).applicationIds,
                status: 'submitted'
            };
        case 'recordDecision':
            return {
                applicationIds: [
                    input.applicationId
                ],
                status: (await recordDecision(db, actor, input)).status
            };
        default:
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('illegal_transition');
    }
}
const FORM_CHANGE_KINDS = [
    'new_field',
    'field_gone',
    'field_renamed',
    'options_or_format',
    'new_step',
    'other'
];
function reportFormChanged(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const me = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        let order = null;
        if (input.filingId) order = (await loadFiling(ctx, input.filingId)).order;
        const countryCode = (order?.countryCode ?? input.countryCode ?? '').toUpperCase();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, countryCode);
        if (!FORM_CHANGE_KINDS.includes(input.changeKind)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'changeKind'
        });
        const description = (input.description ?? '').trim();
        if (description.length < 10 || description.length > 1000) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'description'
        });
        if (typeof input.canFinishByHand !== 'boolean') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'canFinishByHand'
        });
        const known = order ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["knownSensitive"])(ctx, order) : __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["NOTHING_KNOWN"];
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, description, known, 'description');
        if ((input.portalPage ?? '').length > 200) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'portalPage'
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, input.portalPage, known, 'portalPage');
        const [r] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"]).values({
            countryCode,
            filingId: input.filingId ?? null,
            portalPage: input.portalPage?.trim() || null,
            changeKind: input.changeKind,
            description,
            canFinishByHand: input.canFinishByHand,
            reportedBy: me.id,
            createdAt: ctx.now
        }).returning();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'form.change_reported',
            orderId: order?.id,
            filingId: input.filingId,
            meta: {
                formReportId: r.id,
                countryCode,
                changeKind: input.changeKind,
                canFinishByHand: input.canFinishByHand
            }
        });
        return {
            formReportId: r.id
        };
    });
}
function listFormReports(db, actor, input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const rows = await ctx.tx.select({
            r: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"],
            name: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].displayName
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"]).leftJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].reportedBy)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])(input.countryCode ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].countryCode, input.countryCode.toUpperCase()) : undefined, input.includeResolved ? undefined : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].resolvedAt))).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].createdAt));
        return rows.map(({ r, name })=>({
                formReportId: r.id,
                countryCode: r.countryCode,
                filingId: r.filingId,
                portalPage: r.portalPage,
                changeKind: r.changeKind,
                description: r.description,
                canFinishByHand: r.canFinishByHand,
                reportedBy: r.reportedBy,
                reportedByName: name,
                createdAt: r.createdAt,
                resolvedAt: r.resolvedAt,
                resolvedBy: r.resolvedBy,
                resolutionNote: r.resolutionNote
            }));
    });
}
function resolveFormReport(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const admin = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.formReportId, 'formReportId');
        if ((input.note ?? '').length > 1000) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'note'
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, input.note, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["NOTHING_KNOWN"], 'note');
        const r = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"]).set({
            resolvedBy: admin.id,
            resolvedAt: ctx.now,
            resolutionNote: input.note?.trim() || null
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].id, input.formReportId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].resolvedAt))).returning();
        if (!r[0]) {
            const [exists] = await ctx.tx.select({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].id
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formReports"].id, input.formReportId));
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(exists ? 'conflict' : 'not_found', {
                what: 'form_report'
            });
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'form.report_resolved',
            filingId: r[0].filingId,
            meta: {
                formReportId: r[0].id,
                countryCode: r[0].countryCode
            }
        });
    });
}
}),
"[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "overrideCheck",
    ()=>overrideCheck,
    "runChecks",
    ()=>runChecks,
    "runChecksIn",
    ()=>runChecksIn,
    "toResultView",
    ()=>toResultView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
;
;
;
;
;
const toResultView = (r)=>({
        id: r.id,
        fieldKey: r.fieldKey,
        documentId: r.documentId,
        rule: r.rule,
        result: r.result,
        detail: r.detail,
        override: r.overrideAt && r.overrideBy ? {
            by: r.overrideBy,
            reason: r.overrideReason ?? '',
            at: r.overrideAt
        } : null
    });
async function runChecksIn(ctx, actor, order, app, trigger) {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
    const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
    const docs = await ctx.tx.select({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id,
        kind: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].kind
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].source, 'traveler'), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].supersededAt), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].deletedAt)));
    const results = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runApplicationChecks"])({
        config,
        travelerAnswers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, app, key),
        tripAnswers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key),
        today: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["today"])(ctx),
        arrivalDate: order.arrivalDate,
        exitDate: order.exitDate,
        documents: docs
    });
    const [run] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"]).values({
        applicationId: app.id,
        trigger,
        answersVersion: app.answersVersion,
        tripAnswersVersion: order.tripAnswersVersion,
        createdByKind: actor.kind,
        createdById: actor.id,
        createdAt: ctx.now
    }).returning();
    const rows = results.length ? await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"]).values(results.map((r)=>({
            runId: run.id,
            fieldKey: r.fieldKey ?? null,
            documentId: r.documentId ?? null,
            rule: r.rule,
            result: r.result,
            detail: r.detail
        }))).returning() : [];
    const failures = rows.filter((r)=>r.result === 'fail').length;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
        action: 'checks.run',
        orderId: order.id,
        applicationId: app.id,
        meta: {
            runId: run.id,
            trigger,
            failures,
            results: rows.length
        }
    });
    return {
        runId: run.id,
        applicationId: app.id,
        trigger,
        answersVersion: app.answersVersion,
        createdAt: run.createdAt,
        results: rows.map(toResultView),
        failuresWithoutOverride: failures
    };
}
function runChecks(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        if (actor.kind === 'staff') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        else if (actor.kind === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        // The trigger says who asked; only the system may name another one (review N4).
        const own = actor.kind === 'staff' ? 'staff' : actor.kind === 'traveler' ? 'traveler_edit' : 'payment';
        return runChecksIn(ctx, actor, order, app, actor.kind === 'system' ? input.trigger ?? own : own);
    });
}
function overrideCheck(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const admin = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        const reason = (input.reason ?? '').trim();
        if (reason.length < 3 || reason.length > 500) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'reason'
        });
        const [row] = await ctx.tx.select({
            r: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"],
            run: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"]
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].runId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.checkResultId, 'checkResultId')));
        if (!row) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
            what: 'check_result'
        });
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, row.run.applicationId);
        const latest = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["latestRun"])(ctx, app.id);
        if (!latest || latest.run.id !== row.run.id || row.r.result !== 'fail') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_overridable');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, reason, await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["knownSensitive"])(ctx, order), 'reason');
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"]).set({
            overrideBy: admin.id,
            overrideReason: reason,
            overrideAt: ctx.now
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].id, row.r.id));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'checks.override',
            orderId: order.id,
            applicationId: app.id,
            fields: row.r.fieldKey ? [
                row.r.fieldKey
            ] : [],
            meta: {
                checkResultId: row.r.id,
                rule: row.r.rule
            }
        });
        const after = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["latestRun"])(ctx, app.id);
        return {
            checkResultId: row.r.id,
            failuresWithoutOverride: after.failuresWithoutOverride
        };
    });
}
}),
"[project]/packages/db/src/services/documents.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "STAFF_DOCUMENT_KINDS",
    ()=>STAFF_DOCUMENT_KINDS,
    "getDecisionFileForTraveler",
    ()=>getDecisionFileForTraveler,
    "isPdfOrImage",
    ()=>isPdfOrImage,
    "issueDecisionLink",
    ()=>issueDecisionLink,
    "issueDocumentLink",
    ()=>issueDocumentLink,
    "listDocuments",
    ()=>listDocuments,
    "listOrderDocuments",
    ()=>listOrderDocuments,
    "registerDocument",
    ()=>registerDocument,
    "sniffMime",
    ()=>sniffMime,
    "storageKeyFor",
    ()=>storageKeyFor,
    "storeDocument",
    ()=>storeDocument,
    "toDocumentView",
    ()=>toDocumentView,
    "verifiedBytes",
    ()=>verifiedBytes
]);
/**
 * Documents: register, list, signed links, traveler download of the decision file.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$files$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/files.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/status.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/orders.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
const STAFF_DOCUMENT_KINDS = [
    'decision',
    'govFeeReceipt',
    'portalConfirmation',
    'other'
];
const STAFF_MAX_BYTES = 20 * 1024 * 1024;
function sniffMime(bytes) {
    const b = Buffer.from(bytes.buffer, bytes.byteOffset, Math.min(bytes.length, 16));
    const ascii = b.toString('latin1');
    if (ascii.startsWith('%PDF-')) return 'application/pdf';
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
    if (ascii.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
    if (ascii.slice(4, 8) === 'ftyp' && /^(heic|heix|hevc|heim|heis|mif1|msf1|heif)$/.test(ascii.slice(8, 12))) return 'image/heic';
    if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP') return 'image/webp';
    return null;
}
/** The decision file and other staff files: a PDF or an image, by content. */ const STAFF_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/heic',
    'image/webp'
];
const isPdfOrImage = (bytes)=>STAFF_TYPES.includes(sniffMime(bytes));
async function verifiedBytes(ctx, doc) {
    if (!doc.storageKey || doc.deletedAt) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_deleted');
    let bytes;
    try {
        bytes = await ctx.deps.fileStore.get(doc.storageKey);
    } catch (e) {
        if (e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$files$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["FileNotFoundError"]) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_deleted');
        throw e;
    }
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sha256Hex"])(bytes) !== doc.sha256) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_integrity_failed', {
        documentId: doc.id
    });
    return bytes;
}
const storageKeyFor = (orderId, documentId)=>`orders/${orderId}/${documentId}`;
async function storeDocument(ctx, actor, order, input) {
    const documentId = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomUUID"])();
    const storageKey = storageKeyFor(order.id, documentId);
    const bytes = Buffer.from(input.content);
    const sha256 = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sha256Hex"])(bytes);
    await ctx.deps.fileStore.put(storageKey, bytes, {
        contentType: input.mime
    });
    try {
        await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).values({
            id: documentId,
            orderId: order.id,
            applicationId: input.applicationId ?? null,
            filingId: input.filingId ?? null,
            kind: input.kind,
            source: input.source,
            storageKey,
            sha256,
            mime: input.mime,
            bytes: bytes.length,
            derivedFrom: input.derivedFrom ?? null,
            uploadedByKind: actor.kind,
            uploadedById: actor.id,
            createdAt: ctx.now
        });
    } catch (e) {
        await ctx.deps.fileStore.delete(storageKey).catch(()=>undefined);
        throw e;
    }
    return {
        documentId,
        sha256,
        bytes: bytes.length,
        storageKey
    };
}
function registerDocument(db, actor, input) {
    let storedKey = null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (!(input.content instanceof Uint8Array) || input.content.length === 0 || !input.mime || !input.kind) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'content'
        });
        const loaded = input.applicationId ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId) : null;
        const order = loaded?.order ?? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        if (input.orderId && input.orderId !== order.id) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'orderId'
        });
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        if (typeof input.mime !== 'string' || !/^[a-z]+\/[a-z0-9.+-]{1,60}$/.test(input.mime) || typeof input.kind !== 'string') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'mime'
        });
        let mime = input.mime;
        const source = input.source ?? (actor.kind === 'traveler' ? 'traveler' : actor.kind === 'staff' ? 'government' : 'derived');
        if (actor.kind === 'traveler') {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
            if (source !== 'traveler' || !loaded) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('forbidden');
            if (!__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["TRAVELER_EDITABLE"].includes(loaded.app.status)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
                status: loaded.app.status
            });
            const spec = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order).documents.find((d)=>d.kind === input.kind) ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_document_kind', {
                kind: input.kind
            });
            // After payment only the info-request path is open: needs_info, and only a document that was asked for.
            if (order.paidAt) {
                if (loaded.app.status !== 'needs_info') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
                    status: loaded.app.status,
                    reason: 'paid'
                });
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireRequested"])(ctx, order.id, loaded.app.id, [
                    input.kind
                ], 'document');
            }
            // The type is what the bytes say, and it must be both what the caller claimed and what the country accepts.
            const actual = sniffMime(input.content);
            if (!spec.accept.includes(input.mime) || actual === null || actual !== (input.mime === 'image/heif' ? 'image/heic' : input.mime)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('document_type_not_accepted', {
                accept: spec.accept
            });
            if (input.content.length > spec.maxBytes) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('document_too_large', {
                maxBytes: spec.maxBytes
            });
            if (input.derivedFrom || input.filingId) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('forbidden');
        } else if (actor.kind === 'staff') {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
            if (source === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('forbidden');
            if (!STAFF_DOCUMENT_KINDS.includes(input.kind)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_document_kind', {
                kinds: STAFF_DOCUMENT_KINDS
            });
            const actual = sniffMime(input.content);
            if (!STAFF_TYPES.includes(actual)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('document_type_not_accepted', {
                accept: STAFF_TYPES
            });
            if (input.content.length > STAFF_MAX_BYTES) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('document_too_large', {
                maxBytes: STAFF_MAX_BYTES
            });
            mime = actual;
        } else {
            if (source !== 'derived') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('forbidden');
            if (!/^[A-Za-z][A-Za-z0-9]{0,39}$/.test(input.kind)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_document_kind');
        }
        // A document can only point at a filing or a source document of the same order (review N5).
        if (input.filingId) {
            const [f] = await ctx.tx.select({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.filingId, 'filingId')), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId, order.id)));
            if (!f) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'filing'
            });
        }
        if (input.derivedFrom) {
            const [d] = await ctx.tx.select({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.derivedFrom, 'derivedFrom')), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].orderId, order.id)));
            if (!d) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'document'
            });
        }
        if (source === 'traveler') {
            await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).set({
                supersededAt: ctx.now
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, loaded.app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].kind, input.kind), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].source, 'traveler'), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].supersededAt)));
        }
        const stored = await storeDocument(ctx, actor, order, {
            ...input,
            mime,
            source
        });
        storedKey = stored.storageKey;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'document.registered',
            orderId: order.id,
            applicationId: input.applicationId,
            filingId: input.filingId,
            fields: [
                `document.${input.kind}`
            ],
            meta: {
                documentId: stored.documentId,
                source,
                bytes: stored.bytes
            }
        });
        if (source === 'traveler' && loaded) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["markInfoItems"])(ctx, loaded.app.id, 'document', [
                input.kind
            ]);
            if (order.paidAt) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksIn"])(ctx, actor, order, loaded.app, 'traveler_edit');
        }
        return {
            documentId: stored.documentId,
            sha256: stored.sha256,
            bytes: stored.bytes,
            state: 'accepted'
        };
    }).catch(async (e)=>{
        if (storedKey) await db.deps.fileStore.delete(storedKey).catch(()=>undefined);
        throw e;
    });
}
const toDocumentView = (d)=>({
        documentId: d.id,
        applicationId: d.applicationId,
        filingId: d.filingId,
        kind: d.kind,
        source: d.source,
        mime: d.mime,
        bytes: d.bytes,
        sha256: d.sha256,
        uploadedAt: d.createdAt,
        uploadedByKind: d.uploadedByKind,
        superseded: d.supersededAt !== null,
        deleted: d.deletedAt !== null,
        derivedFrom: d.derivedFrom
    });
function listDocuments(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        if (actor.kind === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        else await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, app.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].createdAt);
        return rows.filter((d)=>(input.includeSuperseded || !d.supersededAt) && (actor.kind !== 'traveler' || d.source === 'traveler')).map(toDocumentView);
    });
}
function issueDocumentLink(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const [doc] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.documentId, 'documentId')));
        if (!doc) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
            what: 'document'
        });
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: doc.orderId
        }, false);
        if (actor.kind === 'traveler') {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
            // The owner gets links to their own uploads only. Staff-side files (receipts, converted copies) do not
            // exist for them, and the decision file goes through `issueDecisionLink`.
            if (doc.source !== 'traveler') return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
                what: 'document'
            });
        } else await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        if (!doc.storageKey || doc.deletedAt) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_deleted');
        // Never link to bytes that are not the bytes that were uploaded.
        await verifiedBytes(ctx, doc);
        const url = await ctx.deps.fileStore.signedUrl(doc.storageKey, {
            expiresInSeconds: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].fileLinkSeconds,
            contentType: doc.mime
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logAccess"])(ctx, actor, actor.kind === 'traveler' ? 'document_open' : input.purpose ?? 'document_open', {
            orderId: order.id,
            applicationId: doc.applicationId,
            documentId: doc.id
        });
        return {
            url,
            expiresAt: new Date(ctx.now.getTime() + __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].fileLinkSeconds * 1000),
            mime: doc.mime,
            sha256: doc.sha256
        };
    });
}
function getDecisionFileForTraveler(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const v = await verifiedDecisionFile(ctx, actor, input);
        return {
            bytes: v.bytes,
            mime: v.doc.mime,
            sha256: v.doc.sha256,
            outcome: v.d.outcome,
            decisionDate: v.d.decisionDate
        };
    });
}
async function verifiedDecisionFile(ctx, actor, input) {
    if (actor.kind !== 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('traveler_required');
    const [row] = await ctx.tx.select({
        app: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"],
        d: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"],
        doc: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].decisionId)).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].documentId)).where('decisionId' in input ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.decisionId, 'decisionId')) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.applicationId, 'applicationId')));
    if (!row) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
        what: 'decision'
    });
    const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
        orderId: row.app.orderId
    }, false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
    if (!row.doc.storageKey || row.doc.deletedAt) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_deleted');
    let bytes;
    try {
        bytes = await ctx.deps.fileStore.get(row.doc.storageKey);
    } catch (e) {
        if (e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$files$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["FileNotFoundError"]) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_deleted');
        throw e;
    }
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sha256Hex"])(bytes) !== row.doc.sha256 || bytes.length !== row.doc.bytes) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('file_integrity_failed', {
        documentId: row.doc.id
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logAccess"])(ctx, actor, 'decision_download', {
        orderId: order.id,
        applicationId: row.app.id,
        documentId: row.doc.id
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
        action: 'decision.downloaded',
        orderId: order.id,
        applicationId: row.app.id,
        meta: {
            documentId: row.doc.id
        }
    });
    return {
        ...row,
        bytes,
        storageKey: row.doc.storageKey
    };
}
function issueDecisionLink(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const v = await verifiedDecisionFile(ctx, actor, input);
        const url = await ctx.deps.fileStore.signedUrl(v.storageKey, {
            expiresInSeconds: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].fileLinkSeconds,
            contentType: v.doc.mime
        });
        return {
            url,
            expiresAt: new Date(ctx.now.getTime() + __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].fileLinkSeconds * 1000),
            mime: v.doc.mime,
            sha256: v.doc.sha256,
            outcome: v.d.outcome
        };
    });
}
function listOrderDocuments(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        }, false);
        if (actor.kind === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        else await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].supersededAt))).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].createdAt);
        // The owner sees their own uploads; staff-side files are not listed for them.
        return rows.filter((d)=>actor.kind !== 'traveler' || d.source === 'traveler').map(toDocumentView);
    });
}
}),
"[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DECISION_KEEP_DAYS",
    ()=>DECISION_KEEP_DAYS,
    "NOTHING_KNOWN",
    ()=>NOTHING_KNOWN,
    "cleanSystemText",
    ()=>cleanSystemText,
    "configFor",
    ()=>configFor,
    "configOrNone",
    ()=>configOrNone,
    "dataKey",
    ()=>dataKey,
    "enqueue",
    ()=>enqueue,
    "inTx",
    ()=>inTx,
    "isUuid",
    ()=>isUuid,
    "knownSensitive",
    ()=>knownSensitive,
    "latestRun",
    ()=>latestRun,
    "loadApplication",
    ()=>loadApplication,
    "loadOrder",
    ()=>loadOrder,
    "logAccess",
    ()=>logAccess,
    "logActivity",
    ()=>logActivity,
    "needUuid",
    ()=>needUuid,
    "orderApplications",
    ()=>orderApplications,
    "purgeAfter",
    ()=>purgeAfter,
    "readAnswers",
    ()=>readAnswers,
    "readTripAnswers",
    ()=>readTripAnswers,
    "referenceIndex",
    ()=>referenceIndex,
    "refreshPurgeAfter",
    ()=>refreshPurgeAfter,
    "refuseSensitiveText",
    ()=>refuseSensitiveText,
    "requireOwner",
    ()=>requireOwner,
    "requireStaff",
    ()=>requireStaff,
    "requireSystem",
    ()=>requireSystem,
    "sealAnswers",
    ()=>sealAnswers,
    "sealTripAnswers",
    ()=>sealTripAnswers,
    "strOrNull",
    ()=>strOrNull,
    "today",
    ()=>today,
    "tripEnd",
    ()=>tripEnd
]);
/**
 * Shared plumbing for the service layer. Not exported from the package index.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/select.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/redaction.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/rules.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/worktime.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
;
;
;
;
;
function inTx(db, fn) {
    // Every database failure is converted here, so no SQL text or bound value leaves the service layer.
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["guarded"])(()=>db.orm.transaction((tx)=>fn({
                tx,
                deps: db.deps,
                now: db.deps.now()
            })));
}
const today = (ctx)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$worktime$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["zonedDate"])(ctx.now, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].workWeek.timeZone);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (s)=>typeof s === 'string' && UUID.test(s);
const needUuid = (s, what)=>isUuid(s) ? s : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: what
    });
async function requireStaff(ctx, actor, role) {
    if (actor.kind !== 'staff' || !actor.role || !isUuid(actor.id)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('staff_required');
    // A real time, not in the future (five minutes of clock skew allowed), and not older than the maximum age.
    const at = actor.mfaVerifiedAt;
    if (!(at instanceof Date) || Number.isNaN(at.getTime())) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('mfa_required');
    const age = ctx.now.getTime() - at.getTime();
    if (age < -5 * 60_000) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('mfa_required', {
        reason: 'in_future'
    });
    if (age > ctx.deps.mfaMaxAgeMs) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('mfa_required', {
        reason: 'expired',
        maxAgeMs: ctx.deps.mfaMaxAgeMs
    });
    const [row] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, actor.id));
    if (!row) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('staff_required');
    if (!row.active) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('staff_inactive');
    // The database row, not the session, decides the role.
    if (role === 'admin' && row.role !== 'admin') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('admin_required');
    return {
        id: row.id,
        role: row.role,
        displayName: row.displayName
    };
}
function requireSystem(actor) {
    if (actor.kind !== 'system') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('system_required');
}
function requireOwner(actor, order) {
    if (actor.kind !== 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('traveler_required');
    if (!order.userId || order.userId !== actor.id) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found');
}
async function loadOrder(ctx, where, lock = true) {
    const cond = where.orderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, needUuid(where.orderId, 'orderId')) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].publicNo, String(where.publicNo ?? ''));
    const q = ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).where(cond);
    const [row] = lock ? await q.for('update') : await q;
    return row ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
        what: 'order'
    });
}
async function loadApplication(ctx, applicationId) {
    const [peek] = await ctx.tx.select({
        orderId: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, needUuid(applicationId, 'applicationId')));
    if (!peek) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
        what: 'application'
    });
    const order = await loadOrder(ctx, {
        orderId: peek.orderId
    });
    const [app] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, applicationId)).for('update');
    return app ? {
        app,
        order
    } : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
        what: 'application'
    });
}
const orderApplications = (ctx, orderId)=>ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId, orderId)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].position);
function configFor(ctx, target) {
    if (typeof target === 'string') {
        const c = ctx.deps.countries(target);
        if (!c || c.availability !== 'offered') return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('country_not_offered', {
            countryCode: target
        });
        return c;
    }
    if (!target.paidAt) return configFor(ctx, target.countryCode);
    const c = ctx.deps.countries(target.countryCode, target.configVersion);
    // A resolver that ignores the version returns the newest file: never use it for an order paid under another.
    if (!c || c.availability !== 'offered' || c.version !== target.configVersion) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('config_version_unavailable', {
        countryCode: target.countryCode,
        configVersion: target.configVersion
    });
    return c;
}
function configOrNone(ctx, order) {
    const c = order.paidAt ? ctx.deps.countries(order.countryCode, order.configVersion) : ctx.deps.countries(order.countryCode);
    return c && c.availability === 'offered' && (!order.paidAt || c.version === order.configVersion) ? c : undefined;
}
async function dataKey(ctx, order) {
    if (!order.wrappedDek || order.purgedAt) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
    return ctx.deps.keyWrapper.unwrap(order.wrappedDek, order.id);
}
async function readAnswers(ctx, order, app, key) {
    if (!app.answersEnc) return {};
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decryptJson"])(key ?? await dataKey(ctx, order), app.answersEnc, `answers:${app.id}`);
}
async function readTripAnswers(ctx, order, key) {
    if (!order.tripAnswersEnc) return {};
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decryptJson"])(key ?? await dataKey(ctx, order), order.tripAnswersEnc, `trip:${order.id}`);
}
const sealAnswers = (key, applicationId, answers)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["encryptJson"])(key, answers, `answers:${applicationId}`);
const sealTripAnswers = (key, orderId, answers)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["encryptJson"])(key, answers, `trip:${orderId}`);
const strOrNull = (v)=>typeof v === 'string' && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isEmpty"])(v) ? v : null;
const referenceIndex = (ctx, reference)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["hmacSha256"])(ctx.deps.passportHmacKey, `govref:v1:${reference.normalize('NFKC').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '')}`).toString('hex');
async function knownSensitive(ctx, order) {
    const out = {
        passportNumbers: [],
        datesOfBirth: []
    };
    if (!order.wrappedDek) return out;
    const key = await dataKey(ctx, order);
    for (const app of (await orderApplications(ctx, order.id))){
        const a = await readAnswers(ctx, order, app, key);
        const p = strOrNull(a[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportNumber]);
        const d = strOrNull(a[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].dateOfBirth]);
        if (p) out.passportNumbers.push(p);
        if (d) out.datesOfBirth.push(d);
    }
    return out;
}
const NOTHING_KNOWN = {
    passportNumbers: [],
    datesOfBirth: []
};
function cleanSystemText(ctx, text, max = 300) {
    if (!text) return null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redactSensitive"])(text.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max), {}, {
        referenceYear: ctx.now.getUTCFullYear()
    });
}
function refuseSensitiveText(ctx, text, known, field, opts = {}) {
    if (!text) return;
    if (typeof text !== 'string' || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field
    });
    // `shapes: false` is for reference-like fields (a gateway or portal reference is often a long number):
    // there only the travelers' own passport numbers and dates of birth are refused.
    const found = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$redaction$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findSensitiveInText"])(text, known, {
        referenceYear: ctx.now.getUTCFullYear(),
        shapes: opts.shapes ?? true
    });
    if (found.length) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('sensitive_data_in_text', {
        field,
        matches: found
    });
}
async function logActivity(ctx, actor, e) {
    await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"]).values({
        at: ctx.now,
        actorKind: actor.kind,
        actorId: actor.id,
        action: e.action,
        orderId: e.orderId ?? null,
        applicationId: e.applicationId ?? null,
        filingId: e.filingId ?? null,
        fromStatus: e.fromStatus ?? null,
        toStatus: e.toStatus ?? null,
        fields: e.fields ?? [],
        meta: e.meta ?? {}
    });
}
async function logAccess(ctx, actor, purpose, ref) {
    await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["accessLog"]).values({
        at: ctx.now,
        actorKind: actor.kind,
        actorId: actor.id,
        purpose,
        orderId: ref.orderId ?? null,
        applicationId: ref.applicationId ?? null,
        documentId: ref.documentId ?? null
    });
}
async function enqueue(ctx, topic, orderId, payload) {
    await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"]).values({
        topic,
        orderId,
        payload,
        createdAt: ctx.now
    });
}
async function latestRun(ctx, applicationId) {
    const [run] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].applicationId, applicationId)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].seq)).limit(1);
    if (!run) return null;
    const results = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].runId, run.id));
    return {
        run,
        results,
        failuresWithoutOverride: results.filter((r)=>r.result === 'fail' && !r.overrideAt).length
    };
}
const DECISION_KEEP_DAYS = 30;
function purgeAfter(input) {
    const day = 86_400_000;
    if (!input.paidAt) return new Date(input.createdAt.getTime() + __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].retention.unpaidDraftDays * day);
    const times = input.rejectedAt.map((d)=>d.getTime() + __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].retention.afterRefusalDays * day);
    // A decision recorded late (after the trip-end date passed) is still kept long enough to be downloaded.
    for (const d of input.decidedAt ?? [])times.push(d.getTime() + DECISION_KEEP_DAYS * day);
    if (input.tripEnd) times.push(Date.parse(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(input.tripEnd, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].retention.afterTripEndDays + 1)}T00:00:00Z`));
    else times.push(input.paidAt.getTime() + (__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].retention.afterTripEndDays + 365) * day);
    return new Date(Math.max(...times));
}
function tripEnd(order, config) {
    if (order.exitDate) return order.exitDate;
    if (!order.arrivalDate) return null;
    const stay = config?.products.find((p)=>p.code === order.productCode)?.stayDays ?? 90;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(order.arrivalDate, stay);
}
async function refreshPurgeAfter(ctx, order) {
    const rows = await ctx.tx.select({
        at: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].createdAt,
        outcome: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].outcome
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].applicationId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId, order.id));
    const at = purgeAfter({
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        tripEnd: tripEnd(order, configOrNone(ctx, order)),
        rejectedAt: rows.filter((r)=>r.outcome === 'rejected').map((r)=>r.at),
        decidedAt: rows.map((r)=>r.at)
    });
    await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
        purgeAfter: at
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id));
    order.purgeAfter = at;
    return at;
}
;
}),
"[project]/packages/db/src/services/orders.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "activePrice",
    ()=>activePrice,
    "addTraveler",
    ()=>addTraveler,
    "assertPayable",
    ()=>assertPayable,
    "buildQuote",
    ()=>buildQuote,
    "completeness",
    ()=>completeness,
    "createDraftOrder",
    ()=>createDraftOrder,
    "createStaff",
    ()=>createStaff,
    "dropPrice",
    ()=>dropPrice,
    "ensureUser",
    ()=>ensureUser,
    "freezeIn",
    ()=>freezeIn,
    "freezePriceSnapshot",
    ()=>freezePriceSnapshot,
    "listMyOrders",
    ()=>listMyOrders,
    "markInfoItems",
    ()=>markInfoItems,
    "orderView",
    ()=>orderView,
    "quoteOrder",
    ()=>quoteOrder,
    "recordConsents",
    ()=>recordConsents,
    "removeTraveler",
    ()=>removeTraveler,
    "requireRequested",
    ()=>requireRequested,
    "resumeOrder",
    ()=>resumeOrder,
    "saveAnswer",
    ()=>saveAnswer,
    "saveAnswers",
    ()=>saveAnswers,
    "saveTripAnswers",
    ()=>saveTripAnswers,
    "updateStaff",
    ()=>updateStaff,
    "updateTrip",
    ()=>updateTrip
]);
/**
 * Traveler-side services: accounts, draft orders, answers, consents, quote and price freeze.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/select.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/rules.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/deadline.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$fees$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/fees.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/status.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/server.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/crypto.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/countries/src/registry.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/transition.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
;
;
;
;
;
;
;
;
;
;
const MAX_TRAVELERS = 10;
const normEmail = (e)=>{
    const v = (e ?? '').trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'email'
    });
};
function ensureUser(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (actor.kind !== 'system') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('system_required');
        const email = normEmail(input.email);
        const ins = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"]).values({
            email
        }).onConflictDoNothing().returning({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"].id
        });
        if (ins[0]) return {
            userId: ins[0].id,
            created: true
        };
        const [u] = await ctx.tx.select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"].id
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"].email, email));
        return {
            userId: u.id,
            created: false
        };
    });
}
function createStaff(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (actor.kind !== 'system') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        if (input.role !== 'agent' && input.role !== 'admin') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'role'
        });
        if (!input.displayName?.trim()) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'displayName'
        });
        const ins = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"]).values({
            id: input.id ?? (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomUUID"])(),
            email: normEmail(input.email),
            displayName: input.displayName.trim(),
            role: input.role
        }).onConflictDoNothing().returning({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id
        });
        if (!ins[0]) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('conflict', {
            field: 'email'
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'staff.created',
            meta: {
                staffId: ins[0].id,
                role: input.role
            }
        });
        return {
            staffId: ins[0].id
        };
    });
}
function updateStaff(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        const patch = {};
        if (input.role) patch.role = input.role;
        if (input.active !== undefined) patch.active = input.active;
        if (input.displayName?.trim()) patch.displayName = input.displayName.trim();
        if (!Object.keys(patch).length) return;
        const r = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"]).set(patch).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id, input.staffId)).returning({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staff"].id
        });
        if (!r[0]) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
            what: 'staff'
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'staff.updated',
            fields: Object.keys(patch),
            meta: {
                staffId: input.staffId
            }
        });
    });
}
async function activePrice(ctx, orderId) {
    const [snap] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].orderId, orderId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt)));
    if (!snap) return null;
    const lines = await ctx.tx.select({
        l: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"],
        position: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].position
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].applicationId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].priceSnapshotId, snap.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].position, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].kind);
    return {
        priceSnapshotId: snap.id,
        currency: 'ILS',
        governmentTotalMinor: snap.governmentTotalMinor,
        serviceTotalMinor: snap.serviceTotalMinor,
        totalMinor: snap.totalMinor,
        fx: snap.fx,
        frozenAt: snap.frozenAt,
        lines: lines.map(({ l })=>({
                orderLineId: l.id,
                travelerRef: l.applicationId,
                kind: l.kind,
                amountMinor: l.amountMinor,
                currency: 'ILS',
                original: {
                    amountMinor: l.originalAmountMinor,
                    currency: l.originalCurrency
                }
            }))
    };
}
async function orderView(ctx, order) {
    const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
    const purged = !!order.purgedAt || !order.wrappedDek;
    const key = purged ? null : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
    const open = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt)));
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configOrNone"])(ctx, order);
    const accepted = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"].orderId, order.id));
    const missingConsents = config ? config.declarations.filter((d)=>!accepted.some((c)=>c.declarationKey === d.key && c.version === d.version)).map((d)=>({
            key: d.key,
            version: d.version
        })) : [];
    const views = [];
    for (const a of apps){
        const req = open.find((o)=>o.info_requests.applicationId === a.id)?.info_requests;
        views.push({
            applicationId: a.id,
            position: a.position,
            isLead: a.position === 0,
            status: a.status,
            answersVersion: a.answersVersion,
            answers: key ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, a, key) : {},
            infoRequest: req ? {
                id: req.id,
                message: req.message,
                items: req.items.map((i)=>({
                        type: i.type,
                        key: i.key,
                        replaced: !!i.replacedAt
                    }))
            } : null,
            hasDecision: a.decisionId !== null
        });
    }
    return {
        orderId: order.id,
        publicNo: order.publicNo,
        email: order.email,
        countryCode: order.countryCode,
        productCode: order.productCode,
        nationality: order.nationality,
        configVersion: order.configVersion,
        arrivalDate: order.arrivalDate,
        exitDate: order.exitDate,
        paidAt: order.paidAt,
        purged,
        tripAnswers: key ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key) : {},
        tripAnswersVersion: order.tripAnswersVersion,
        applications: views,
        missingConsents,
        price: await activePrice(ctx, order.id)
    };
}
/** The config's trip-level arrival and exit date fields, when it has them (the real configs do). */ function dateKeys(config) {
    try {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$countries$2f$src$2f$registry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["tripDateKeys"])(config);
    } catch  {
        return null;
    }
}
/** Copy `orders.arrival_date` / `exit_date` into the encrypted trip answers under the config's date keys. */ async function mirrorDatesToAnswers(ctx, order, config) {
    const keys = dateKeys(config);
    if (!keys || !order.wrappedDek) return;
    const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
    const answers = {
        ...await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key)
    };
    if (order.arrivalDate) answers[keys.arrival] = order.arrivalDate;
    else delete answers[keys.arrival];
    if (order.exitDate) answers[keys.exit] = order.exitDate;
    else delete answers[keys.exit];
    const enc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["sealTripAnswers"])(key, order.id, answers);
    await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
        tripAnswersEnc: enc,
        tripAnswersVersion: order.tripAnswersVersion + 1
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id));
    order.tripAnswersEnc = enc;
    order.tripAnswersVersion += 1;
}
async function isLive(ctx, code) {
    const [s] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"].countryCode, code));
    return s?.state === 'live';
}
function checkTrip(input) {
    if (input.arrivalDate != null && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(input.arrivalDate)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'arrivalDate'
    });
    if (input.exitDate != null && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(input.exitDate)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'exitDate'
    });
    if (input.arrivalDate && input.exitDate && input.exitDate < input.arrivalDate) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'exitDate'
    });
}
function createDraftOrder(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (actor.kind !== 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('traveler_required');
        const [user] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["users"].id, actor.id));
        if (!user) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('traveler_required');
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, input.countryCode);
        if (!await isLive(ctx, config.code)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('country_not_live', {
            countryCode: config.code
        });
        const product = config.products.find((p)=>p.code === input.productCode) ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_product');
        const nationality = input.nationality ?? __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].nationalitiesServed[0];
        if (!product.nationalities.includes(nationality) || !__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].nationalitiesServed.includes(nationality)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('nationality_not_served', {
            nationality
        });
        if (!Number.isInteger(input.travelerCount) || input.travelerCount < 1) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'travelerCount'
        });
        if (input.travelerCount > MAX_TRAVELERS) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('too_many_travelers', {
            max: MAX_TRAVELERS
        });
        checkTrip(input);
        const orderId = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomUUID"])();
        const wrappedDek = Buffer.from(await ctx.deps.keyWrapper.wrap((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["generateDataKey"])(), orderId));
        const [order] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).values({
            id: orderId,
            userId: actor.id,
            email: normEmail(input.email),
            countryCode: config.code,
            productCode: product.code,
            nationality,
            configVersion: config.version,
            arrivalDate: input.arrivalDate ?? null,
            exitDate: input.exitDate ?? null,
            wrappedDek,
            createdAt: ctx.now,
            updatedAt: ctx.now,
            purgeAfter: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["purgeAfter"])({
                paidAt: null,
                createdAt: ctx.now,
                tripEnd: null,
                rejectedAt: []
            })
        }).returning();
        await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).values(Array.from({
            length: input.travelerCount
        }, (_, position)=>({
                orderId,
                position,
                createdAt: ctx.now,
                updatedAt: ctx.now
            })));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'order.created',
            orderId,
            meta: {
                countryCode: config.code,
                productCode: product.code,
                configVersion: config.version,
                travelers: input.travelerCount
            }
        });
        await mirrorDatesToAnswers(ctx, order, config);
        return orderView(ctx, order);
    });
}
function resumeOrder(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        let order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, input);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        const config = ctx.deps.countries(order.countryCode);
        if (!order.paidAt && !order.purgedAt && config?.availability === 'offered' && config.version !== order.configVersion) {
            [order] = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
                configVersion: config.version
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id)).returning();
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
                action: 'order.repinned',
                orderId: order.id,
                fields: [
                    'configVersion'
                ],
                meta: {
                    configVersion: config.version
                }
            });
        }
        return orderView(ctx, order);
    });
}
function listMyOrders(db, actor, _input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (actor.kind !== 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('traveler_required');
        const rows = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].userId, actor.id)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].createdAt));
        const out = [];
        for (const o of rows){
            const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, o.id);
            out.push({
                orderId: o.id,
                publicNo: o.publicNo,
                countryCode: o.countryCode,
                productCode: o.productCode,
                arrivalDate: o.arrivalDate,
                paidAt: o.paidAt,
                createdAt: o.createdAt,
                applications: apps.map((a)=>({
                        applicationId: a.id,
                        position: a.position,
                        status: a.status,
                        hasDecision: a.decisionId !== null
                    }))
            });
        }
        return out;
    });
}
function editableUnpaid(actor, order) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
    if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
    if (order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_paid');
}
async function dropPrice(ctx, orderId) {
    await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"]).set({
        supersededAt: ctx.now
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].orderId, orderId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt)));
}
function updateTrip(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        editableUnpaid(actor, order);
        const next = {
            arrivalDate: input.arrivalDate === undefined ? order.arrivalDate : input.arrivalDate,
            exitDate: input.exitDate === undefined ? order.exitDate : input.exitDate,
            productCode: input.productCode ?? order.productCode
        };
        checkTrip(next);
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
        if (!config.products.some((p)=>p.code === next.productCode)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_product');
        const [updated] = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set(next).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id)).returning();
        await mirrorDatesToAnswers(ctx, updated, config);
        await dropPrice(ctx, order.id);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'order.trip_updated',
            orderId: order.id,
            fields: Object.keys(input).filter((k)=>k !== 'orderId')
        });
        return orderView(ctx, updated);
    });
}
function addTraveler(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        editableUnpaid(actor, order);
        const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
        if (apps.length >= MAX_TRAVELERS) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('too_many_travelers', {
            max: MAX_TRAVELERS
        });
        const [a] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).values({
            orderId: order.id,
            position: apps.length,
            createdAt: ctx.now,
            updatedAt: ctx.now
        }).returning();
        await dropPrice(ctx, order.id);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'traveler.added',
            orderId: order.id,
            applicationId: a.id
        });
        return {
            applicationId: a.id,
            position: a.position
        };
    });
}
async function removeTraveler(db, actor, input) {
    const fileKeys = [];
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        editableUnpaid(actor, order);
        const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
        if (apps.length <= 1) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('last_traveler');
        await dropPrice(ctx, order.id);
        await ctx.tx.delete(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].applicationId, app.id));
        const runs = await ctx.tx.select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].id
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].applicationId, app.id));
        for (const r of runs)await ctx.tx.delete(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkResults"].runId, r.id));
        await ctx.tx.delete(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkRuns"].applicationId, app.id));
        const docs = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, app.id));
        for (const d of docs)if (d.storageKey) fileKeys.push(d.storageKey);
        await ctx.tx.delete(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, app.id));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'traveler.removed',
            orderId: order.id,
            applicationId: app.id,
            meta: {
                position: app.position,
                documents: docs.length
            }
        });
        await ctx.tx.delete(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, app.id));
        let position = 0;
        for (const a of apps)if (a.id !== app.id) await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).set({
            position: position++
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, a.id));
    });
    // Files go only after the rows are gone for good; a failed delete leaves an orphan file, never a broken row.
    for (const key of fileKeys)await db.deps.fileStore.delete(key).catch(()=>undefined);
}
// Control characters are never part of an answer (tab and line breaks are allowed in long text).
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const isAnswerValue = (v)=>v === null || typeof v === 'boolean' || typeof v === 'number' && Number.isFinite(v) || typeof v === 'string' && v.length <= 4000 && !CONTROL.test(v);
/** Answers that decide the price (child price, nationality). */ const PRICE_KEYS = [
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].dateOfBirth,
    __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].nationality
];
/**
 * After payment the traveler can change only what an agent asked for: the application must be `needs_info`
 * and every key must be an unreplaced or replaced item of an open info request of this order.
 */ async function requireRequested(ctx, orderId, applicationId, keys, type) {
    const open = await ctx.tx.select({
        r: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId, orderId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt), applicationId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId, applicationId) : undefined));
    const asked = new Set(open.flatMap(({ r })=>r.items.filter((i)=>i.type === type).map((i)=>i.key)));
    if (open.length === 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
        reason: 'paid'
    });
    for (const k of keys)if (!asked.has(k)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
        reason: 'not_requested',
        key: k
    });
}
;
/**
 * The answers or trip answers of a paid order changed: every application that was already marked ready goes
 * back to draft (through the one status writer, which also clears the filing's ticks), so an agent looks again.
 */ async function reopenReady(ctx, actor, order, apps) {
    for (const a of apps)if (a.status === 'ready_to_submit') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$transition$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applyTransition"])(ctx, actor, order, a, 'returnToDraft', {
        answersChanged: true
    });
}
async function markInfoItems(ctx, applicationId, type, keys) {
    const [open] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId, applicationId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt))).for('update');
    if (!open) return;
    let changed = false;
    const items = open.items.map((i)=>i.type === type && keys.includes(i.key) && !i.replacedAt ? (changed = true, {
            ...i,
            replacedAt: ctx.now.toISOString()
        }) : i);
    if (changed) await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).set({
        items
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].id, open.id));
}
function saveAnswers(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        if (!__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["TRAVELER_EDITABLE"].includes(app.status)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
            status: app.status
        });
        // After payment only the info-request path is open: needs_info, and only the fields that were asked for.
        if (order.paidAt && app.status !== 'needs_info') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
            status: app.status,
            reason: 'paid'
        });
        if (app.answersVersion !== input.expectedVersion) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('version_conflict', {
            currentVersion: app.answersVersion
        });
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
        const validator = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["compileValidator"])(config.fields);
        const keys = Object.keys(input.answers ?? {});
        if (keys.length === 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'answers'
        });
        for (const k of keys){
            if (k !== __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportMrz && validator.field(k)?.level !== 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_field', {
                key: k
            });
            if (!isAnswerValue(input.answers[k])) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
                field: k
            });
        }
        if (order.paidAt) await requireRequested(ctx, order.id, app.id, keys.filter((k)=>k !== __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportMrz), 'field');
        const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
        const before = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, app, key);
        const answers = {
            ...before
        };
        for (const k of keys){
            const v = input.answers[k];
            if (v === null) delete answers[k];
            else answers[k] = typeof v === 'string' ? v.trim() : v;
        }
        const priceBasisChanged = PRICE_KEYS.some((k)=>keys.includes(k) && (answers[k] ?? null) !== (before[k] ?? null));
        const passport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(answers[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportNumber]);
        const version = app.answersVersion + 1;
        const sealed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["sealAnswers"])(key, app.id, answers);
        app.answersEnc = sealed; // the checks below read from this row object
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).set({
            answersEnc: sealed,
            answersVersion: version,
            updatedAt: ctx.now,
            surname: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(answers[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].surname]),
            givenNames: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(answers[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].givenNames]),
            passportHmac: passport ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["blindIndex"])(ctx.deps.passportHmacKey, passport) : null
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, app.id));
        app.answersVersion = version;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'answers.saved',
            orderId: order.id,
            applicationId: app.id,
            fields: keys,
            meta: {
                version
            }
        });
        await markInfoItems(ctx, app.id, 'field', keys);
        if (priceBasisChanged) {
            // The frozen price was made for the old date of birth or nationality: unpaid, it is dropped (quote again);
            // paid, the money cannot follow the edit, so an admin is told.
            if (!order.paidAt) await dropPrice(ctx, order.id);
            else await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'admin.alert', order.id, {
                kind: 'price_basis_changed',
                orderId: order.id,
                publicNo: order.publicNo,
                applicationId: app.id
            });
        }
        if (order.paidAt) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksIn"])(ctx, actor, order, app, 'traveler_edit');
        const rc = {
            today: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["today"])(ctx),
            arrivalDate: order.arrivalDate,
            exitDate: order.exitDate,
            answers,
            tripAnswers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key)
        };
        return {
            version,
            issues: keys.filter((k)=>validator.has(k)).flatMap((k)=>validator.validateField(k, answers[k], rc))
        };
    });
}
function saveAnswer(db, actor, input) {
    return saveAnswers(db, actor, {
        applicationId: input.applicationId,
        answers: {
            [input.key]: input.value
        },
        expectedVersion: input.expectedVersion
    });
}
function saveTripAnswers(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
        if (!apps.some((a)=>__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["TRAVELER_EDITABLE"].includes(a.status))) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable');
        if (order.paidAt && !apps.some((a)=>a.status === 'needs_info')) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
            reason: 'paid'
        });
        if (order.tripAnswersVersion !== input.expectedVersion) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('version_conflict', {
            currentVersion: order.tripAnswersVersion
        });
        const validator = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["compileValidator"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order).fields);
        const keys = Object.keys(input.answers ?? {});
        if (keys.length === 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'answers'
        });
        for (const k of keys){
            if (validator.field(k)?.level !== 'trip') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_field', {
                key: k
            });
            if (!isAnswerValue(input.answers[k])) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
                field: k
            });
        }
        // After payment: only trip fields an agent asked for, in an open info request of this order.
        if (order.paidAt) await requireRequested(ctx, order.id, null, keys, 'field');
        const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
        const answers = {
            ...await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key)
        };
        for (const k of keys){
            const v = input.answers[k];
            if (v === null) delete answers[k];
            else answers[k] = typeof v === 'string' ? v.trim() : v;
        }
        const version = order.tripAnswersVersion + 1;
        const patch = {
            tripAnswersEnc: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["sealTripAnswers"])(key, order.id, answers),
            tripAnswersVersion: version
        };
        // The config's arrival and exit date fields also drive the deadline, the apply window and the price.
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
        const dk = dateKeys(config);
        if (dk && (keys.includes(dk.arrival) || keys.includes(dk.exit))) {
            const arrival = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(answers[dk.arrival]), exit = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(answers[dk.exit]);
            patch.arrivalDate = arrival && (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(arrival) ? arrival : null;
            patch.exitDate = exit && (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(exit) && (!patch.arrivalDate || exit >= patch.arrivalDate) ? exit : null;
            if (order.paidAt) {
                if (!patch.arrivalDate) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
                    field: dk.arrival
                });
                const hard = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["hardDeadline"])(config.timing, patch.arrivalDate);
                patch.hardDeadlineAt = hard;
                patch.filingDeadlineAt = order.promisePausedAt || !order.promiseDeadlineAt || hard < order.promiseDeadlineAt ? hard : order.promiseDeadlineAt;
            }
        }
        // Trip answers (dates above all) can change the price: an unpaid order is always quoted again.
        if (!order.paidAt) await dropPrice(ctx, order.id);
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set(patch).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id));
        Object.assign(order, patch);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'trip_answers.saved',
            orderId: order.id,
            fields: keys,
            meta: {
                version
            }
        });
        if (order.paidAt) {
            // The trip answers belong to every traveler: whoever was already marked ready goes back to draft, and
            // everyone not yet with the government gets a fresh check run for the new trip answers.
            await reopenReady(ctx, actor, order, apps);
            for (const a of apps)if (__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["TRAVELER_EDITABLE"].includes(a.status)) {
                await markInfoItems(ctx, a.id, 'field', keys);
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksIn"])(ctx, actor, order, a, 'traveler_edit');
            }
            // A moved trip moves the deletion date with it.
            if (patch.arrivalDate !== undefined) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refreshPurgeAfter"])(ctx, order);
        }
        const rc = {
            today: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["today"])(ctx),
            arrivalDate: order.arrivalDate,
            exitDate: order.exitDate,
            answers,
            tripAnswers: answers
        };
        return {
            version,
            issues: keys.flatMap((k)=>validator.validateField(k, answers[k], rc))
        };
    });
}
function recordConsents(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
        let recorded = 0;
        for (const c of input.consents ?? []){
            const d = config.declarations.find((x)=>x.key === c.key && x.version === c.version) ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('unknown_declaration', {
                key: c.key,
                version: c.version
            });
            const locale = c.locale === 'he' && d.text.he ? 'he' : 'en';
            const ins = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"]).values({
                orderId: order.id,
                userId: actor.id,
                countryCode: config.code,
                declarationKey: d.key,
                version: d.version,
                textSha256: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$crypto$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sha256Hex"])(locale === 'he' ? d.text.he : d.text.en),
                locale,
                acceptedAt: ctx.now
            }).onConflictDoNothing().returning({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"].id
            });
            recorded += ins.length;
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'consents.recorded',
            orderId: order.id,
            fields: (input.consents ?? []).map((c)=>`${c.key}@${c.version}`),
            meta: {
                recorded
            }
        });
        const all = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"].orderId, order.id));
        return {
            recorded,
            missing: config.declarations.filter((d)=>!all.some((c)=>c.declarationKey === d.key && c.version === d.version)).map((d)=>({
                    key: d.key,
                    version: d.version
                }))
        };
    });
}
async function buildQuote(ctx, order, apps, fx) {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
    const key = order.wrappedDek ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order) : null;
    const travelers = [];
    for (const a of apps){
        const ans = key ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, a, key) : {};
        const nat = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(ans[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].nationality]);
        travelers.push({
            ref: a.id,
            nationality: nat && /^[A-Z]{3}$/.test(nat) ? nat : order.nationality,
            dateOfBirth: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["strOrNull"])(ans[__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].dateOfBirth])
        });
    }
    try {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$fees$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["quoteOrder"])(config, {
            productCode: order.productCode,
            travelers,
            arrivalDate: order.arrivalDate,
            fx
        });
    } catch (e) {
        if (e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$fees$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["QuoteError"]) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(e.code === 'no_travelers' || e.code === 'duplicate_traveler' ? 'invalid_input' : e.code);
        throw e;
    }
}
function quoteOrder(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        }, false);
        if (actor.kind === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        else if (actor.kind === 'staff') await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        return buildQuote(ctx, order, await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id), input.fx ?? []);
    });
}
async function completeness(ctx, order) {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
    const validator = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$rules$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["compileValidator"])(config.fields);
    const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
    const tripAnswers = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readTripAnswers"])(ctx, order, key);
    const base = {
        today: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["today"])(ctx),
        arrivalDate: order.arrivalDate,
        exitDate: order.exitDate,
        tripAnswers
    };
    const split = (issues)=>({
            missingKeys: issues.filter((i)=>i.rule === 'required').map((i)=>i.fieldKey),
            issues: issues.filter((i)=>i.rule !== 'required')
        });
    const tripIssues = validator.validate({
        ...base,
        answers: tripAnswers
    }, 'trip');
    const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
    const docs = apps.length ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].applicationId, apps.map((a)=>a.id)), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].source, 'traveler'), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].supersededAt), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].deletedAt))) : [];
    const travelers = [];
    for (const a of apps){
        const issues = validator.validate({
            ...base,
            answers: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, a, key)
        }, 'traveler');
        const missingDocuments = config.documents.filter((d)=>d.required && !docs.some((x)=>x.applicationId === a.id && x.kind === d.kind)).map((d)=>d.kind);
        travelers.push({
            applicationId: a.id,
            position: a.position,
            complete: issues.length === 0 && missingDocuments.length === 0,
            ...split(issues),
            missingDocuments
        });
    }
    const accepted = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["consents"].orderId, order.id));
    const missing = config.declarations.filter((d)=>!accepted.some((c)=>c.declarationKey === d.key && c.version === d.version)).map((d)=>({
            key: d.key,
            version: d.version
        }));
    const applyWindow = order.arrivalDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["checkApplyWindow"])(config.timing, order.arrivalDate, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["today"])(ctx)).state : null;
    const trip = {
        complete: tripIssues.length === 0 && !!order.arrivalDate && applyWindow !== 'too_late',
        ...split(tripIssues),
        applyWindow
    };
    const documentsComplete = travelers.every((t)=>t.missingDocuments.length === 0);
    return {
        complete: trip.complete && travelers.every((t)=>t.complete) && missing.length === 0,
        trip,
        travelers,
        documents: {
            complete: documentsComplete
        },
        consents: {
            complete: missing.length === 0,
            missing
        }
    };
}
async function assertPayable(ctx, order) {
    if (!await isLive(ctx, order.countryCode)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('country_not_live', {
        countryCode: order.countryCode
    });
    const c = await completeness(ctx, order);
    if (!c.trip.complete || !c.travelers.every((t)=>t.complete)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_incomplete', {
        completeness: {
            trip: c.trip,
            travelers: c.travelers
        }
    });
    if (!c.consents.complete) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('consents_missing', {
        missing: c.consents.missing
    });
}
async function freezeIn(ctx, actor, order, quote, action) {
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order);
    if (order.configVersion !== config.version) {
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
            configVersion: config.version
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id));
        order.configVersion = config.version;
    }
    await dropPrice(ctx, order.id);
    const [snap] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"]).values({
        orderId: order.id,
        configVersion: config.version,
        currency: 'ILS',
        governmentTotalMinor: quote.totals.governmentFeeMinor,
        serviceTotalMinor: quote.totals.serviceFeeMinor,
        totalMinor: quote.totals.totalMinor,
        fx: quote.fx,
        frozenAt: ctx.now
    }).returning();
    await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).values(quote.lines.map((l)=>({
            orderId: order.id,
            priceSnapshotId: snap.id,
            applicationId: l.travelerRef,
            kind: l.kind,
            amountMinor: l.amountMinor,
            currency: 'ILS',
            originalAmountMinor: l.original.amountMinor,
            originalCurrency: l.original.currency,
            createdAt: ctx.now
        })));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
        action,
        orderId: order.id,
        meta: {
            priceSnapshotId: snap.id,
            totalMinor: quote.totals.totalMinor,
            governmentFeeMinor: quote.totals.governmentFeeMinor,
            serviceFeeMinor: quote.totals.serviceFeeMinor,
            lines: quote.lines.length
        }
    });
    return await activePrice(ctx, order.id);
}
function freezePriceSnapshot(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        if (actor.kind === 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        else if (actor.kind !== 'system') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('forbidden');
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        if (order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_paid');
        if (!order.arrivalDate) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('trip_dates_missing');
        await assertPayable(ctx, order);
        const quote = await buildQuote(ctx, order, await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id), input.fx ?? []);
        return freezeIn(ctx, actor, order, quote, 'price.frozen');
    });
}
}),
"[project]/packages/db/src/services/payments.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "REFUND_REASON_CODES",
    ()=>REFUND_REASON_CODES,
    "getOrderMoney",
    ()=>getOrderMoney,
    "markPaidFromPaymentEvent",
    ()=>markPaidFromPaymentEvent,
    "recordRefund",
    ()=>recordRefund
]);
/**
 * Money: payment event, refunds (manual record), order money summary.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/deadline.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/timing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/filing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
;
;
;
;
;
;
/**
 * Apply a verified `payment.succeeded` event. System actor only (the webhook handler).
 * Idempotent on `providerRef` and on the event `id` (both persisted, both unique): a repeat of either returns
 * `{ alreadyProcessed: true }` and changes nothing, also after a restart.
 * In one transaction: records the payment, sets `orders.paid_at` (no application status changes), creates the
 * filings and their step checklists from the config's filing unit, sets the promise, hard and filing deadlines
 * and the deletion date, runs the checks for every traveler, and queues the `order.paid` event.
 * The event's lines must equal the frozen price lines exactly (per traveler and fee type).
 * Refusals: system_required, not_found, invalid_input, no_price_snapshot, payment_mismatch, already_paid
 * (another payment reference already paid this order), order_purged, trip_dates_missing.
 * When the refusal is one where the customer was still charged (all of these except invalid_input), the
 * charge is kept as a `payments` row with status `unmatched` and a `payment.unmatched` event is queued for
 * an admin; the refusal then has `details.recorded = true` and `details.paymentId`. Answer the gateway 200 in
 * that case: a retry cannot change the outcome.
 */ /** Refusals after which the customer has still been charged: the charge is recorded and an admin is told. */ const UNMATCHED = new Set([
    'already_paid',
    'payment_mismatch',
    'order_purged',
    'no_price_snapshot',
    'trip_dates_missing',
    'not_found',
    'config_version_unavailable'
]);
function checkEvent(input) {
    if (!input || typeof input.providerRef !== 'string' || !input.providerRef || typeof input.id !== 'string' || !input.id || input.currency !== 'ILS' || !Array.isArray(input.lines)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input');
    if (input.providerRef.length > 200 || input.id.length > 200 || typeof input.orderPublicNo !== 'string') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input');
    if (input.type && input.type !== 'payment.succeeded') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'type'
    });
    const occurredAt = input.occurredAt ? new Date(input.occurredAt) : null;
    if (occurredAt && Number.isNaN(occurredAt.getTime())) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'occurredAt'
    });
    for (const l of input.lines)if (!l || l.kind !== 'government_fee' && l.kind !== 'service_fee' || !Number.isInteger(l.amountMinor) || l.amountMinor < 0 || typeof l.travelerRef !== 'string') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
        field: 'lines'
    });
    return occurredAt;
}
/**
 * A verified charge that cannot become the order's payment (second charge for a paid order, amounts that do
 * not match the frozen price, a deleted order, no frozen price): keep a `payments` row with status
 * `unmatched` and tell an admin (`payment.unmatched` outbox event), so the money is refunded and not lost.
 * Runs in its own transaction because the refusal rolled the first one back. Idempotent per event.
 */ async function recordUnmatched(db, actor, input, reason) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const occurredAt = checkEvent(input);
        const amountMinor = input.lines.reduce((a, l)=>a + l.amountMinor, 0);
        const [seen] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["or"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"].providerRef, input.providerRef), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"].eventId, input.id)));
        if (seen) return seen.id;
        const [order] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].publicNo, input.orderPublicNo));
        if (!order) {
            // No order to attach a payment row to: the alert alone carries the gateway reference.
            const [told] = await ctx.tx.select({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].id
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].topic, 'payment.unmatched'), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"].payload}->>'eventId' = ${input.id}`)).limit(1);
            if (!told) await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["outbox"]).values({
                topic: 'payment.unmatched',
                orderId: null,
                createdAt: ctx.now,
                payload: {
                    reason: 'order_not_found',
                    provider: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["cleanSystemText"])(ctx, input.provider ?? 'unknown', 40),
                    providerRef: input.providerRef,
                    eventId: input.id,
                    amountMinor
                }
            });
            return null;
        }
        const [p] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"]).values({
            orderId: order.id,
            provider: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["cleanSystemText"])(ctx, input.provider ?? 'unknown', 40) ?? 'unknown',
            providerRef: input.providerRef,
            eventId: input.id,
            occurredAt,
            amountMinor,
            currency: 'ILS',
            status: 'unmatched',
            unmatchedReason: reason,
            receivedAt: ctx.now
        }).returning();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'payment.unmatched',
            orderId: order.id,
            meta: {
                paymentId: p.id,
                reason,
                amountMinor
            }
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'payment.unmatched', order.id, {
            orderId: order.id,
            publicNo: order.publicNo,
            paymentId: p.id,
            reason,
            amountMinor
        });
        return p.id;
    });
}
async function markPaidFromPaymentEvent(db, actor, input) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireSystem"])(actor);
    for(let attempt = 0;; attempt++){
        try {
            return await markPaidOnce(db, actor, input);
        } catch (e) {
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isServiceError"])(e)) throw e;
            // Two deliveries raced on the unique gateway reference: the other one committed, so look again.
            if (e.code === 'conflict' && String(e.details.constraint ?? '').startsWith('payments_') && attempt === 0) continue;
            if (!UNMATCHED.has(e.code) || e.details.recorded !== undefined || e.details.reason === 'provider_ref_used_for_another_order') throw e;
            // If a parallel delivery of the same event recorded it first, that row stands.
            const paymentId = await recordUnmatched(db, actor, input, e.code).catch((x)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isServiceError"])(x) && x.code === 'conflict' ? null : Promise.reject(x));
            throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ServiceError"](e.code, {
                ...e.details,
                recorded: true,
                paymentId
            });
        }
    }
}
function markPaidOnce(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const occurredAt = checkEvent(input);
        const provider = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["cleanSystemText"])(ctx, input.provider ?? 'unknown', 40) ?? 'unknown';
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            publicNo: input.orderPublicNo
        });
        const [seen] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["or"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"].providerRef, input.providerRef), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"].eventId, input.id)));
        if (seen) {
            if (seen.orderId !== order.id) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('payment_mismatch', {
                reason: 'provider_ref_used_for_another_order'
            });
            // A charge already recorded as unmatched stays refused, with the same code, however often it is replayed.
            if (seen.status === 'unmatched') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(seen.unmatchedReason ?? 'payment_mismatch', {
                recorded: true,
                paymentId: seen.id
            });
            const f = await ctx.tx.select({
                id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id
            }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId, order.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].position);
            return {
                orderId: order.id,
                alreadyProcessed: true,
                filingIds: f.map((x)=>x.id),
                filingDeadlineAt: order.filingDeadlineAt
            };
        }
        if (order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('already_paid');
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        if (!order.arrivalDate || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(order.arrivalDate)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('trip_dates_missing');
        const [snap] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt)));
        if (!snap) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('no_price_snapshot');
        const lines = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].priceSnapshotId, snap.id));
        const paid = new Map();
        for (const l of input.lines){
            const k = `${l.travelerRef}|${l.kind}`;
            // One line per traveler and fee type: a split or repeated line is not the frozen price (review N3).
            if (paid.has(k)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('payment_mismatch', {
                reason: 'duplicate_line'
            });
            paid.set(k, l.amountMinor);
        }
        const expected = new Map(lines.map((l)=>[
                `${l.applicationId}|${l.kind}`,
                l.amountMinor
            ]));
        const same = [
            ...expected
        ].every(([k, v])=>(paid.get(k) ?? 0) === v) && [
            ...paid
        ].every(([k, v])=>expected.has(k) || v === 0);
        if (!same) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('payment_mismatch', {
            expectedTotalMinor: snap.totalMinor,
            paidTotalMinor: [
                ...paid.values()
            ].reduce((a, b)=>a + b, 0)
        });
        // The order is pinned to the config version its price was frozen under. If that version cannot be loaded
        // (a resolver without versions, and the file changed in the minutes since), the current one is pinned.
        const pinned = ctx.deps.countries(order.countryCode, snap.configVersion);
        const config = pinned && pinned.availability === 'offered' && pinned.version === snap.configVersion ? pinned : (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configFor"])(ctx, order.countryCode);
        const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
        await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"]).values({
            orderId: order.id,
            provider,
            providerRef: input.providerRef,
            eventId: input.id,
            occurredAt,
            amountMinor: snap.totalMinor,
            currency: 'ILS',
            status: 'succeeded',
            receivedAt: ctx.now
        });
        const plan = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$filing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["planFilings"])(config, apps.map((a)=>a.id));
        const filingIds = [];
        for (const f of plan){
            const [row] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).values({
                orderId: order.id,
                position: f.position,
                unit: f.unit,
                createdAt: ctx.now
            }).returning();
            filingIds.push(row.id);
            await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).values(f.steps.map((s)=>({
                    filingId: row.id,
                    position: s.position,
                    stepKey: s.key,
                    label: s.label,
                    kind: s.kind,
                    byHand: s.byHand
                })));
            for (const ref of f.travelerRefs)await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).set({
                filingId: row.id
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, ref));
        }
        const deadline = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$deadline$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["computeFilingDeadline"])({
            paidAt: ctx.now,
            timing: config.timing,
            arrivalDate: order.arrivalDate
        });
        const [updated] = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]).set({
            paidAt: ctx.now,
            configVersion: config.version,
            promiseDeadlineAt: deadline.promiseDeadlineAt,
            hardDeadlineAt: deadline.hardDeadlineAt,
            filingDeadlineAt: deadline.filingDeadlineAt,
            purgeAfter: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["purgeAfter"])({
                paidAt: ctx.now,
                createdAt: order.createdAt,
                tripEnd: (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["tripEnd"])(order, config),
                rejectedAt: []
            })
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, order.id)).returning();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'order.paid',
            orderId: order.id,
            meta: {
                provider,
                totalMinor: snap.totalMinor,
                governmentFeeMinor: snap.governmentTotalMinor,
                serviceFeeMinor: snap.serviceTotalMinor,
                filings: filingIds.length
            }
        });
        for (const a of (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id)))await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksIn"])(ctx, actor, updated, a, 'payment');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'order.paid', order.id, {
            orderId: order.id,
            publicNo: order.publicNo,
            priceSnapshotId: snap.id
        });
        // Paid when the country's last safe filing moment has already passed: an admin must look at once (review N8).
        if (deadline.hardDeadlineAt.getTime() <= ctx.now.getTime()) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'admin.alert', order.id, {
            kind: 'paid_after_last_safe_filing',
            orderId: order.id,
            publicNo: order.publicNo
        });
        return {
            orderId: order.id,
            alreadyProcessed: false,
            filingIds,
            filingDeadlineAt: deadline.filingDeadlineAt
        };
    });
}
function getOrderMoney(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor);
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, 'orderNo' in input ? {
            publicNo: input.orderNo
        } : {
            orderId: input.orderId
        }, false);
        const [snap] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt)));
        const lines = snap ? await ctx.tx.select({
            l: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"],
            position: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].position
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].applicationId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].priceSnapshotId, snap.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].position, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].kind) : [];
        const refs = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"].orderId, order.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"].createdAt);
        const pays = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["payments"].orderId, order.id));
        const refunded = (id)=>refs.filter((r)=>r.orderLineId === id).reduce((a, r)=>a + r.amountMinor, 0);
        return {
            orderId: order.id,
            publicNo: order.publicNo,
            paidAt: order.paidAt,
            currency: 'ILS',
            payments: pays.map((p)=>({
                    id: p.id,
                    provider: p.provider,
                    providerRef: p.providerRef,
                    amountMinor: p.amountMinor,
                    receivedAt: p.receivedAt,
                    status: p.status,
                    unmatchedReason: p.unmatchedReason
                })),
            lines: lines.map(({ l, position })=>({
                    orderLineId: l.id,
                    travelerRef: l.applicationId,
                    position,
                    kind: l.kind,
                    amountMinor: l.amountMinor,
                    original: {
                        amountMinor: l.originalAmountMinor,
                        currency: l.originalCurrency
                    },
                    refundedMinor: refunded(l.id),
                    refundableMinor: l.amountMinor - refunded(l.id)
                })),
            totals: {
                governmentFeeMinor: snap?.governmentTotalMinor ?? 0,
                serviceFeeMinor: snap?.serviceTotalMinor ?? 0,
                totalMinor: snap?.totalMinor ?? 0,
                refundedMinor: refs.reduce((a, r)=>a + r.amountMinor, 0)
            },
            refunds: refs.map((r)=>({
                    id: r.id,
                    orderLineId: r.orderLineId,
                    amountMinor: r.amountMinor,
                    reasonCode: r.reasonCode,
                    note: r.note,
                    providerRef: r.providerRef,
                    refundedOn: r.refundedOn,
                    recordedBy: r.recordedBy,
                    createdAt: r.createdAt
                }))
        };
    });
}
const REFUND_REASON_CODES = [
    'cancel_before_filing',
    'our_error',
    'gov_refusal',
    'gov_fee_change',
    'duplicate',
    'goodwill'
];
function recordRefund(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const admin = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])(ctx, actor, 'admin');
        if (!Number.isInteger(input.amountMinor) || input.amountMinor <= 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'amountMinor'
        });
        if (!REFUND_REASON_CODES.includes(input.reasonCode)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'reasonCode'
        });
        if (input.refundedOn && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$timing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isIsoDate"])(input.refundedOn)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'refundedOn'
        });
        const cond = 'orderLineId' in input ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].id, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.orderLineId, 'orderLineId')) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].orderId, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.orderId, 'orderId')), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].applicationId, (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["needUuid"])(input.travelerRef, 'travelerRef')), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].kind, input.line), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt));
        const [found] = await ctx.tx.select({
            l: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderLines"].priceSnapshotId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])(cond, (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["priceSnapshots"].supersededAt)));
        if (!found) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_found', {
            what: 'order_line'
        });
        const line = found.l;
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: line.orderId
        });
        if (!order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_not_paid');
        const known = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["knownSensitive"])(ctx, order);
        if ((input.note ?? '').length > 1000 || (input.providerRef ?? '').length > 200) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'note'
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, input.note, known, 'note');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["refuseSensitiveText"])(ctx, input.providerRef, known, 'providerRef', {
            shapes: false
        });
        const [{ sum } = {
            sum: 0
        }] = await ctx.tx.select({
            sum: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`coalesce(sum(${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"].amountMinor}), 0)::int`
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"].orderLineId, line.id));
        const refundable = line.amountMinor - Number(sum);
        if (input.amountMinor > refundable) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('refund_exceeds_line', {
            refundableMinor: refundable
        });
        const [r] = await ctx.tx.insert(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refunds"]).values({
            orderId: order.id,
            orderLineId: line.id,
            amountMinor: input.amountMinor,
            currency: 'ILS',
            reasonCode: input.reasonCode,
            note: input.note?.trim() || null,
            providerRef: input.providerRef?.trim() || null,
            refundedOn: input.refundedOn ?? null,
            recordedBy: admin.id,
            createdAt: ctx.now
        }).returning();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'refund.recorded',
            orderId: order.id,
            applicationId: line.applicationId,
            meta: {
                refundId: r.id,
                orderLineId: line.id,
                kind: line.kind,
                amountMinor: input.amountMinor,
                reasonCode: input.reasonCode
            }
        });
        return {
            refundId: r.id,
            refundableMinor: refundable - input.amountMinor
        };
    });
}
}),
"[project]/packages/db/src/services/transition.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "applyTransition",
    ()=>applyTransition,
    "resetFilingSteps",
    ()=>resetFilingSteps
]);
/**
 * The only code that writes `applications.status`.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/select.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/status.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
;
;
;
;
;
async function applyTransition(ctx, actor, order, app, command, extra = {}) {
    const facts = {
        status: app.status,
        actor,
        orderPaid: order.paidAt !== null
    };
    if (command === 'requestInfo') {
        facts.infoRequestCreated = !!extra.infoRequestId;
    } else if (command === 'travelerResolved') {
        const [open] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId, app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt)));
        facts.unreplacedInfoItems = open ? open.items.filter((i)=>!i.replacedAt).length : undefined;
        facts.checksRerun = !!extra.checksRerun;
    } else if (command === 'markReady') {
        const run = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["latestRun"])(ctx, app.id);
        // The run must have been made for exactly the answers and trip answers stored now.
        facts.latestCheckRun = run ? {
            failuresWithoutOverride: run.failuresWithoutOverride,
            current: run.run.answersVersion === app.answersVersion && run.run.tripAnswersVersion === order.tripAnswersVersion
        } : null;
    } else if (command === 'returnToDraft') {
        facts.answersChanged = !!extra.answersChanged;
    } else if (command === 'markSubmitted') {
        const [filing] = app.filingId ? await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, app.filingId)) : [];
        if (filing) {
            const steps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filing.id)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].position));
            facts.filing = {
                governmentReference: filing.govReference,
                byHandSteps: steps.filter((s)=>s.byHand).map((s)=>({
                        done: s.doneAt !== null,
                        doneByKind: s.doneByKind
                    }))
            };
        } else facts.filing = null;
    } else if (command === 'recordDecision') {
        const [d] = extra.decisionId ? await ctx.tx.select({
            d: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"],
            sha256: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].sha256
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].documentId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].id, extra.decisionId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].applicationId, app.id))) : [];
        facts.decision = d ? {
            outcome: d.d.outcome,
            governmentReference: d.d.govReference,
            decisionDate: d.d.decisionDate,
            fileSha256: d.sha256
        } : null;
    }
    const decision = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$status$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decideTransition"])(facts, command);
    if (!decision.ok) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])(decision.reason, {
        applicationId: app.id,
        command,
        status: app.status
    });
    // Transaction-local token the database trigger requires for any change of status.
    await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`SELECT set_config('evisa.transition', ${`${app.id}:${decision.to}`}, true)`);
    const patch = {
        status: decision.to,
        updatedAt: ctx.now
    };
    if (command === 'markSubmitted') patch.govReference = facts.filing.governmentReference.trim();
    if (command === 'recordDecision') patch.decisionId = extra.decisionId;
    const updated = await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).set(patch).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, app.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].status, app.status))).returning({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id
    });
    await ctx.tx.execute(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`SELECT set_config('evisa.transition', '', true)`);
    if (updated.length !== 1) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('conflict', {
        applicationId: app.id
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
        action: `status.${command}`,
        orderId: order.id,
        applicationId: app.id,
        filingId: app.filingId,
        fromStatus: decision.from,
        toStatus: decision.to,
        fields: [
            'status'
        ]
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["enqueue"])(ctx, 'application.status_changed', order.id, {
        orderId: order.id,
        applicationId: app.id,
        from: decision.from,
        to: decision.to,
        command
    });
    app.status = decision.to;
    // Leaving "ready" for anything but "submitted" means the details will change: what was done on the portal
    // for the old details no longer counts.
    if (decision.from === 'ready_to_submit' && decision.to !== 'submitted' && app.filingId) await resetFilingSteps(ctx, actor, order, app.filingId);
    return {
        from: decision.from,
        to: decision.to
    };
}
async function resetFilingSteps(ctx, actor, order, filingId) {
    const [filing] = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].id, filingId));
    if (!filing || filing.submittedAt) return;
    const [paid] = await ctx.tx.select({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].id
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["govFeePayments"].filingId, filingId)).limit(1);
    const steps = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].filingId, filingId)).for('update');
    const reset = steps.filter((s)=>s.doneAt && !(s.kind === 'payment' && paid));
    if (reset.length === 0) return;
    await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"]).set({
        doneAt: null,
        doneByKind: null,
        doneByStaffId: null
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filingSteps"].id, reset.map((s)=>s.id)));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
        action: 'filing.steps_reset',
        orderId: order.id,
        filingId,
        meta: {
            steps: reset.map((s)=>s.stepKey)
        }
    });
}
}),
"[project]/packages/db/src/services/traveler.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getCountryState",
    ()=>getCountryState,
    "getMyOrder",
    ()=>getMyOrder,
    "getOrderCompleteness",
    ()=>getOrderCompleteness,
    "listMyInfoRequests",
    ()=>listMyInfoRequests,
    "recordCollectionNoticeShown",
    ()=>recordCollectionNoticeShown,
    "recordPassportScan",
    ()=>recordPassportScan,
    "startPayment",
    ()=>startPayment
]);
/**
 * Read models and steps the traveler site asked for. Every call checks that the order belongs to the
 * signed-in user (`orders.user_id = actor.id`); anything else is `not_found`.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/conditions.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/expressions/select.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29.9_pg@8.23.1/node_modules/drizzle-orm/sql/sql.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$mrz$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/mrz.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/errors.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/schema.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/db/src/services/internal.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/orders.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/db/src/services/checks.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
async function getCountryState(db, _actor, input) {
    const [r] = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["guarded"])(()=>db.orm.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["countryState"].countryCode, String(input.code ?? '').toUpperCase())));
    return r?.state === 'live' ? 'live' : 'draft';
}
function getOrderCompleteness(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        }, false);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["completeness"])(ctx, order);
    });
}
function getMyOrder(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, input, false);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        const view = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderView"])(ctx, order);
        const apps = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id);
        const fs = await ctx.tx.select().from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].orderId, order.id)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["filings"].position);
        const decs = apps.length ? await ctx.tx.select({
            d: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"],
            deleted: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].deletedAt
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["documents"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].documentId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisions"].applicationId, apps.map((a)=>a.id))) : [];
        return {
            ...view,
            travelers: apps.map((a)=>({
                    applicationId: a.id,
                    position: a.position,
                    surname: a.surname,
                    givenNames: a.givenNames,
                    status: a.status,
                    filingId: a.filingId
                })),
            // The reference is shown to the traveler only once the filing was submitted.
            filings: fs.map((f)=>({
                    filingId: f.id,
                    position: f.position,
                    governmentReference: f.submittedAt ? f.govReference : null,
                    filedAt: f.submittedAt,
                    applicationIds: apps.filter((a)=>a.filingId === f.id).map((a)=>a.id)
                })),
            decisions: decs.map(({ d, deleted })=>({
                    decisionId: d.id,
                    applicationId: d.applicationId,
                    outcome: d.outcome,
                    decisionDate: d.decisionDate,
                    fileAvailable: deleted === null
                })),
            paidLines: order.paidAt ? view.price?.lines ?? [] : [],
            filingDeadlineAt: order.filingDeadlineAt
        };
    });
}
function listMyInfoRequests(db, actor, input = {}) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        if (actor.kind !== 'traveler') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('traveler_required');
        const rows = await ctx.tx.select({
            r: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"],
            a: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"],
            o: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"]
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"]).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].applicationId)).innerJoin(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"], (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].orderId)).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].userId, actor.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].resolvedAt), input.orderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orders"].id, input.orderId) : undefined)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["infoRequests"].createdAt));
        return rows.map(({ r, a, o })=>{
            const config = ctx.deps.countries(o.countryCode);
            const label = (i)=>config?.availability !== 'offered' ? i.key : i.type === 'field' ? config.fields.find((f)=>f.key === i.key)?.label.en ?? i.key : config.documents.find((d)=>d.kind === i.key)?.label.en ?? i.key;
            return {
                infoRequestId: r.id,
                orderId: o.id,
                publicNo: o.publicNo,
                countryCode: o.countryCode,
                applicationId: a.id,
                position: a.position,
                message: r.message,
                createdAt: r.createdAt,
                items: r.items.map((i)=>({
                        type: i.type,
                        key: i.key,
                        label: label(i),
                        replaced: !!i.replacedAt
                    })),
                canResolve: r.items.every((i)=>!!i.replacedAt)
            };
        });
    });
}
function recordPassportScan(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const { app, order } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadApplication"])(ctx, input.applicationId);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        if (app.status !== 'draft' && app.status !== 'needs_info') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
            status: app.status
        });
        // After payment the scan can be replaced only while an agent is waiting for the traveler.
        if (order.paidAt && app.status !== 'needs_info') (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('not_editable', {
            status: app.status,
            reason: 'paid'
        });
        if (app.answersVersion !== input.expectedVersion) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('version_conflict', {
            currentVersion: app.answersVersion
        });
        const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$mrz$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseMrzTd3"])(input.mrz, {
            currentYear: ctx.now.getUTCFullYear()
        });
        if (!parsed.ok) return {
            outcome: 'unreadable',
            reason: parsed.reason
        };
        if (!parsed.mrz.valid) return {
            outcome: 'unreadable',
            reason: 'check_digit_failed'
        };
        const key = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["dataKey"])(ctx, order);
        const answers = {
            ...await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["readAnswers"])(ctx, order, app, key),
            [__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportMrz]: (Array.isArray(input.mrz) ? input.mrz.join('\n') : input.mrz).toUpperCase()
        };
        const version = app.answersVersion + 1;
        const sealed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["sealAnswers"])(key, app.id, answers);
        await ctx.tx.update(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"]).set({
            answersEnc: sealed,
            answersVersion: version,
            updatedAt: ctx.now
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["applications"].id, app.id));
        app.answersEnc = sealed;
        app.answersVersion = version;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'passport.scan_recorded',
            orderId: order.id,
            applicationId: app.id,
            fields: [
                __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["WELL_KNOWN_KEYS"].passportMrz
            ],
            meta: {
                version,
                documentId: input.documentId ?? null
            }
        });
        // The checks compare the scan with the typed fields: a paid order gets a fresh run for the new answers.
        if (order.paidAt) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$checks$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksIn"])(ctx, actor, order, app, 'traveler_edit');
        const m = parsed.mrz;
        return {
            outcome: 'read',
            version,
            fields: {
                surname: m.surname,
                givenNames: m.givenNames,
                passportNumber: m.passportNumber,
                nationality: m.nationality,
                dateOfBirth: m.dateOfBirth,
                sex: m.sex,
                expiryDate: m.expiryDate
            }
        };
    });
}
function recordCollectionNoticeShown(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        if (!/^[0-9a-f]{64}$/.test(input.contentHash ?? '')) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('invalid_input', {
            field: 'contentHash'
        });
        const [seen] = await ctx.tx.select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].id
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].orderId, order.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].action, 'notice.collection_shown'), __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$9_pg$40$8$2e$23$2e$1$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$schema$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["activityLog"].meta}->>'contentHash' = ${input.contentHash}`)).limit(1);
        if (seen) return {
            recorded: false
        };
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["logActivity"])(ctx, actor, {
            action: 'notice.collection_shown',
            orderId: order.id,
            meta: {
                contentHash: input.contentHash
            }
        });
        return {
            recorded: true
        };
    });
}
function startPayment(db, actor, input) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["inTx"])(db, async (ctx)=>{
        const order = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["loadOrder"])(ctx, {
            orderId: input.orderId
        });
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireOwner"])(actor, order);
        if (order.purgedAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_purged');
        if (order.paidAt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('order_paid');
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assertPayable"])(ctx, order);
        const quote = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildQuote"])(ctx, order, await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$internal$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderApplications"])(ctx, order.id), input.fx ?? []);
        if (!Number.isInteger(input.expectedTotalMinor) || quote.totals.totalMinor !== input.expectedTotalMinor) (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$errors$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refuse"])('price_changed', {
            totalMinor: quote.totals.totalMinor,
            governmentFeeMinor: quote.totals.governmentFeeMinor,
            serviceFeeMinor: quote.totals.serviceFeeMinor
        });
        const price = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$db$2f$src$2f$services$2f$orders$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["freezeIn"])(ctx, actor, order, quote, 'payment.started');
        return {
            orderPublicNo: order.publicNo,
            payerEmail: order.email,
            price
        };
    });
}
}),
"[project]/packages/emails/src/guard.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Shapes that must never appear in an email (ground rule 5).
 *
 * These patterns are a second line of defence. The first is that no free text reaches an email at all:
 * destination names and field labels come from allow-lists, links must be on an allowed origin, and
 * government references are restricted and checked (see types.ts and render.ts).
 */ /** Letters then 6 to 9 digits, a bare run of 7 to 9 digits, or an 8 to 9 character token mixing letters with 5 or more digits. */ __turbopack_context__.s([
    "DATE_VALUE_SHAPE",
    ()=>DATE_VALUE_SHAPE,
    "DOB_LABEL_SHAPE",
    ()=>DOB_LABEL_SHAPE,
    "DOB_WITH_VALUE_SHAPE",
    ()=>DOB_WITH_VALUE_SHAPE,
    "EmailContentNotAllowedError",
    ()=>EmailContentNotAllowedError,
    "MRZ_SHAPE",
    ()=>MRZ_SHAPE,
    "MRZ_UNFILLED_SHAPE",
    ()=>MRZ_UNFILLED_SHAPE,
    "PASSPORT_NUMBER_SHAPE",
    ()=>PASSPORT_NUMBER_SHAPE,
    "PassportDataInEmailError",
    ()=>PassportDataInEmailError,
    "findPassportData",
    ()=>findPassportData,
    "governmentReferenceFinding",
    ()=>governmentReferenceFinding,
    "isEmailSafeGovernmentReference",
    ()=>isEmailSafeGovernmentReference,
    "linkProblem",
    ()=>linkProblem,
    "normaliseForScan",
    ()=>normaliseForScan,
    "parseAllowedOrigin",
    ()=>parseAllowedOrigin
]);
const PASSPORT_NUMBER_SHAPE = /(?<![A-Za-z0-9.])(?<!DV-)(?:[A-Za-z]{1,3}\d{6,9}|\d{7,9}|(?=(?:[A-Za-z]*\d){5})(?=\d*[A-Za-z])[A-Za-z0-9]{8,9})(?![A-Za-z0-9])/;
const MRZ_SHAPE = /(?=[A-Z0-9<]{20,})[A-Z0-9]*<[A-Z0-9<]*|[PVIAC][A-Z<]<?[A-Z]{3}[A-Z]+<<[A-Z<]+/;
const MRZ_UNFILLED_SHAPE = /(?<![A-Z0-9])(?=[A-Z0-9]{18,}(?![A-Za-z0-9]))(?=(?:[A-Z]*\d){6})(?=(?:\d*[A-Z]){3})[A-Z0-9]{18,}/;
const DOB_LABEL_SHAPE = /(?:\b(?:date\s+of\s+birth|birth\s*date|birthday|birth|d\.?o\.?b\.?|born)\b|לידה|נולד)/i;
const DATE_VALUE_SHAPE = /\b\d{4}[-/.\s]\d{1,2}[-/.\s]\d{1,2}\b|\b\d{1,2}[-/.\s]\d{1,2}[-/.\s]\d{2,4}\b|\b\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s*\d{2,4}\b/i;
const DOB_WITH_VALUE_SHAPE = new RegExp(`${DOB_LABEL_SHAPE.source}[^\\n]{0,20}?(?:[:=]|${DATE_VALUE_SHAPE.source})`, 'i');
const URL_SHAPE = /https?:\/\/[^\s<>"']+/gi;
function normaliseForScan(text) {
    let out = text.normalize('NFKC');
    let previous;
    do {
        previous = out;
        out = out.replace(/(\d)[  \-‐-―]+(?=\d)/g, '$1');
    }while (out !== previous)
    return out;
}
function findPassportData(text, where) {
    const withoutUrls = text.normalize('NFKC').replace(URL_SHAPE, ' ');
    const joined = normaliseForScan(withoutUrls);
    const findings = [];
    if (PASSPORT_NUMBER_SHAPE.test(joined)) findings.push({
        kind: 'passport_number',
        where
    });
    if (MRZ_SHAPE.test(withoutUrls.toUpperCase()) || MRZ_UNFILLED_SHAPE.test(withoutUrls)) findings.push({
        kind: 'mrz',
        where
    });
    if (DOB_WITH_VALUE_SHAPE.test(withoutUrls)) findings.push({
        kind: 'date_of_birth',
        where
    });
    return findings;
}
function governmentReferenceFinding(reference) {
    if (!/^[A-Za-z0-9][A-Za-z0-9./_-]{0,39}$/.test(reference)) return 'format';
    const found = findPassportData(reference, 'reference')[0];
    if (found) return found.kind;
    const split = reference.replace(/([A-Za-z])(?=\d)|(\d)(?=[A-Za-z])/g, '$1$2 ');
    for (const candidate of [
        reference,
        split,
        normaliseForScan(reference)
    ]){
        if (DATE_VALUE_SHAPE.test(candidate) || DOB_LABEL_SHAPE.test(candidate)) return 'date_of_birth';
    }
    const splitFound = findPassportData(split, 'reference')[0];
    return splitFound ? splitFound.kind : null;
}
function isEmailSafeGovernmentReference(reference) {
    return governmentReferenceFinding(reference) === null;
}
class PassportDataInEmailError extends Error {
    findings;
    constructor(findings){
        super(`Email payload refused: ${findings.map((f)=>`${f.kind} shape in ${f.where}`).join('; ')}`);
        this.name = 'PassportDataInEmailError';
        this.findings = findings;
    }
}
class EmailContentNotAllowedError extends Error {
    where;
    reason;
    constructor(where, reason){
        super(`Email payload refused: ${where}: ${reason}`);
        this.name = 'EmailContentNotAllowedError';
        this.where = where;
        this.reason = reason;
    }
}
const SENSITIVE_QUERY_KEY = /passport|birth|dob|mrz|surname|name|nationality|gender|sex/i;
function isLocalHost(hostname) {
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}
function parseAllowedOrigin(origin) {
    let url;
    try {
        url = new URL(origin);
    } catch  {
        throw new Error('allowedOrigins must be origins such as "https://example.test"');
    }
    const secure = url.protocol === 'https:' || url.protocol === 'http:' && isLocalHost(url.hostname);
    if (!secure || url.username || url.password || url.pathname !== '/' && url.pathname !== '' || url.search || url.hash) {
        throw new Error('allowedOrigins must be https origins (or http://localhost in development) with no path, query or user');
    }
    return url.origin;
}
function linkProblem(link, allowedOrigins) {
    if (/[\s\u0000-\u001f\u007f<>"'`\\]/.test(link)) return 'link contains spaces, quotes or control characters';
    let url;
    try {
        url = new URL(link);
    } catch  {
        return 'link is not a URL';
    }
    if (url.username || url.password || /^[a-z]+:\/\/[^/?#]*@/i.test(link)) return 'link has a user or password part';
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLocalHost(url.hostname))) return 'link must be https (http is allowed for localhost only)';
    if (!allowedOrigins.includes(url.origin)) return 'link is not on an allowed origin';
    for (const [key, value] of url.searchParams){
        if (SENSITIVE_QUERY_KEY.test(key)) return 'link has a query parameter named like personal data';
        if (DATE_VALUE_SHAPE.test(value) || /^[A-Za-z]{0,3}\d{6,9}$/.test(normaliseForScan(value))) return 'link has a query value shaped like personal data';
    }
    const fragment = decodeURIComponent(url.hash.replace(/\+/g, ' '));
    if (DATE_VALUE_SHAPE.test(fragment) || SENSITIVE_QUERY_KEY.test(fragment)) return 'link has a fragment shaped like personal data';
    return null;
}
}),
"[project]/packages/emails/src/index.ts [app-rsc] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
/**
 * @evisa/emails: the transactional emails and dev mail transports. No email carries passport data.
 * See README.md for the public API.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/types.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$render$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/render.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$mailer$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/mailer.ts [app-rsc] (ecmascript)");
;
;
;
;
;
}),
"[project]/packages/emails/src/mailer.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ConsoleMailer",
    ()=>ConsoleMailer,
    "FileMailer",
    ()=>FileMailer,
    "MemoryMailer",
    ()=>MemoryMailer,
    "assertDevTransportAllowed",
    ()=>assertDevTransportAllowed,
    "createMailer",
    ()=>createMailer,
    "toEml",
    ()=>toEml
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/types.ts [app-rsc] (ecmascript)");
;
;
;
function checkAddressing(message) {
    for (const [field, value] of [
        [
            'to',
            message.to
        ],
        [
            'from',
            message.from
        ],
        [
            'subject',
            message.subject
        ]
    ]){
        if (!value || /[\r\n]/.test(value)) throw new Error(`Email "${field}" is empty or contains a line break`);
    }
}
function encodeHeader(value) {
    return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}
function base64Lines(value) {
    return (Buffer.from(value, 'utf8').toString('base64').match(/.{1,76}/g) ?? []).join('\r\n');
}
function toEml(message, id, date) {
    const boundary = `evisa-${id}`;
    const host = /@([A-Za-z0-9.-]+)>?\s*$/.exec(message.from)?.[1] ?? 'localhost';
    const from = message.from.replace(/^(.*?)(\s*<[^>]+>)$/, (_, name, addr)=>`${encodeHeader(name)}${addr}`);
    return [
        `Message-ID: <${id}@${host}>`,
        `Date: ${date.toUTCString()}`,
        `From: ${from}`,
        `To: ${message.to}`,
        `Subject: ${encodeHeader(message.subject)}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        ...message.kind ? [
            `X-Evisa-Email-Kind: ${message.kind}`
        ] : [],
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        base64Lines(message.text),
        `--${boundary}`,
        'Content-Type: text/html; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        base64Lines(message.html),
        `--${boundary}--`,
        ''
    ].join('\r\n');
}
function assertDevTransportAllowed(transport, options = {}) {
    const nodeEnv = 'nodeEnv' in options ? options.nodeEnv : ("TURBOPACK compile-time value", "development");
    if (nodeEnv === 'development' || nodeEnv === 'test' || options.allowOutsideDevelopment === true) return;
    throw new Error(`The "${transport}" mail transport is refused: NODE_ENV is ${nodeEnv === undefined ? 'not set' : `"${nodeEnv}"`}, and dev transports run only when it is exactly "development" or "test". ` + 'They deliver no email and store sign-in codes in clear text. Set MAIL_ALLOW_DEV_TRANSPORT=1 only for a staging demo.');
}
class MemoryMailer {
    sent = [];
    async send(message) {
        checkAddressing(message);
        const id = `mem-${this.sent.length + 1}`;
        this.sent.push({
            ...message,
            id
        });
        return {
            id
        };
    }
    last() {
        return this.sent.at(-1);
    }
    clear() {
        this.sent.length = 0;
    }
}
class FileMailer {
    dir;
    seq;
    now;
    constructor(dir, options = {}){
        this.dir = dir;
        this.seq = 0;
        assertDevTransportAllowed('file', options);
        this.now = options.now ?? (()=>new Date());
    }
    async send(message) {
        checkAddressing(message);
        const at = this.now();
        this.seq += 1;
        const stamp = at.toISOString().replace(/[-:.]/g, '');
        const kind = message.kind && __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EMAIL_KINDS"].includes(message.kind) ? message.kind : 'email';
        const id = `${stamp}-${process.pid}-${String(this.seq).padStart(4, '0')}-${kind}`;
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["mkdir"])(this.dir, {
            recursive: true
        });
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["writeFile"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["join"])(this.dir, `${id}.eml`), toEml(message, id, at), 'utf8');
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["writeFile"])((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["join"])(this.dir, `${id}.json`), JSON.stringify({
            id,
            sentAt: at.toISOString(),
            ...message
        }, null, 2), 'utf8');
        return {
            id
        };
    }
}
class ConsoleMailer {
    seq = 0;
    log;
    constructor(options = {}){
        assertDevTransportAllowed('console', options);
        this.log = options.log ?? ((line)=>console.log(line));
    }
    async send(message) {
        checkAddressing(message);
        this.seq += 1;
        const id = `console-${this.seq}`;
        this.log([
            `--- email ${id}${message.kind ? ` (${message.kind})` : ''} ---`,
            `From: ${message.from}`,
            `To: ${message.to}`,
            `Subject: ${message.subject}`,
            '',
            message.text,
            '--- end ---'
        ].join('\n'));
        return {
            id
        };
    }
}
function createMailer(env) {
    const transport = (env.MAIL_TRANSPORT ?? 'file').trim().toLowerCase();
    const guard = {
        nodeEnv: env.NODE_ENV,
        allowOutsideDevelopment: env.MAIL_ALLOW_DEV_TRANSPORT === '1'
    };
    if (transport !== 'file' && transport !== 'console' && transport !== 'memory') {
        throw new Error(`Mail transport "${transport}" is not configured: the email provider is not chosen. Use file, console or memory.`);
    }
    assertDevTransportAllowed(transport, guard);
    if (transport === 'file') return new FileMailer(env.MAIL_OUTBOX_DIR ?? '.data/outbox', guard);
    if (transport === 'console') return new ConsoleMailer(guard);
    return new MemoryMailer();
}
}),
"[project]/packages/emails/src/render.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "PRIVATE_SERVICE_LINE",
    ()=>PRIVATE_SERVICE_LINE,
    "escapeHtml",
    ()=>escapeHtml,
    "formatDate",
    ()=>formatDate,
    "formatMinor",
    ()=>formatMinor,
    "renderEmail",
    ()=>renderEmail
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/guard.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/types.ts [app-rsc] (ecmascript)");
;
;
const PRIVATE_SERVICE_LINE = 'is a private service, not a government site. We do not issue visas: the destination government decides every application.';
function escapeHtml(value) {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function formatMinor(amountMinor, currency) {
    let digits = 2;
    try {
        digits = new Intl.NumberFormat('en', {
            style: 'currency',
            currency
        }).resolvedOptions().maximumFractionDigits ?? 2;
    } catch  {
    /* unknown code: assume two digits */ }
    const abs = Math.abs(amountMinor).toString().padStart(digits + 1, '0');
    const whole = (digits ? abs.slice(0, -digits) : abs).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const body = `${whole}${digits ? `.${abs.slice(-digits)}` : ''}`;
    const text = currency === 'ILS' ? `₪${body}` : `${currency} ${body}`;
    return amountMinor < 0 ? `-${text}` : text;
}
const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
];
function formatDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
}
const plural = (n, one, many)=>n === 1 ? one : many;
const builders = {
    payment_received (p, brand) {
        const gov = p.governmentFeeLines.reduce((s, l)=>s + l.amountMinor, 0);
        const svc = p.serviceFeeLines.reduce((s, l)=>s + l.amountMinor, 0);
        const next = [
            'We check the details and documents you gave us. If anything is missing or unclear we email you a link to fix it.',
            `One of our agents files the application by hand on the official ${p.destinationName} government portal${p.fileByDate ? `. We aim to file by ${formatDate(p.fileByDate)}` : ''}.`,
            'We email you when the application is filed, and again when the government has made its decision.'
        ];
        return {
            subject: `Payment received for order ${p.orderPublicNo}`,
            heading: 'We received your payment',
            blocks: [
                {
                    type: 'p',
                    text: `Thank you. We received your payment for order ${p.orderPublicNo} (${p.destinationName}) on ${formatDate(p.paidOn)}.`
                },
                {
                    type: 'fees',
                    title: 'Government fee',
                    rows: p.governmentFeeLines.map((l)=>({
                            label: `Traveler ${l.travelerNo}`,
                            amount: formatMinor(l.amountMinor, 'ILS'),
                            ...l.original ? {
                                sub: `Official fee ${formatMinor(l.original.amountMinor, l.original.currency)}, converted at ${l.original.fxRate} on ${formatDate(l.original.fxDate)}`
                            } : {}
                        })),
                    totalLabel: 'Government fee total',
                    total: formatMinor(gov, 'ILS')
                },
                {
                    type: 'fees',
                    title: 'Service fee',
                    rows: p.serviceFeeLines.map((l)=>({
                            label: `Traveler ${l.travelerNo}`,
                            amount: formatMinor(l.amountMinor, 'ILS')
                        })),
                    totalLabel: 'Service fee total',
                    total: formatMinor(svc, 'ILS')
                },
                {
                    type: 'total',
                    label: 'Total paid',
                    amount: formatMinor(gov + svc, 'ILS')
                },
                {
                    type: 'p',
                    text: `The government fee is what the ${p.destinationName} government charges. The service fee is what ${brand.name} charges for checking and filing your application.`
                },
                {
                    type: 'p',
                    text: 'What happens next:'
                },
                {
                    type: 'list',
                    ordered: true,
                    items: next
                },
                {
                    type: 'link',
                    label: 'View your order',
                    url: p.orderUrl
                }
            ]
        };
    },
    action_needed (p) {
        return {
            subject: `Action needed for order ${p.orderPublicNo}`,
            heading: 'We need something from you',
            blocks: [
                {
                    type: 'p',
                    text: `Before we can file your ${p.destinationName} application (order ${p.orderPublicNo}), please correct or replace the following:`
                },
                {
                    type: 'list',
                    items: p.items.map((i)=>i.travelerNo ? `Traveler ${i.travelerNo}: ${i.fieldLabel}` : i.fieldLabel)
                },
                {
                    type: 'p',
                    text: p.respondByDate ? `Please do this by ${formatDate(p.respondByDate)} so we can file in time. For your security this email does not show the details themselves. Sign in to see and fix them.` : 'For your security this email does not show the details themselves. Sign in to see and fix them.'
                },
                {
                    type: 'link',
                    label: 'Fix this now',
                    url: p.fixUrl
                }
            ]
        };
    },
    filed (p) {
        const refs = p.governmentReferences;
        const blocks = [
            {
                type: 'p',
                text: `We filed your ${p.destinationName} application for ${p.travelerCount} ${plural(p.travelerCount, 'traveler', 'travelers')} with the government on ${formatDate(p.filedOn)} (order ${p.orderPublicNo}).`
            }
        ];
        if (refs.length) {
            blocks.push({
                type: 'p',
                text: `${plural(refs.length, 'Government reference', 'Government references')}:`
            });
            blocks.push({
                type: 'list',
                items: refs.map((r)=>r.reference)
            });
        }
        blocks.push({
            type: 'p',
            text: 'The government now reviews the application and makes the decision. We cannot speed it up or influence it. We will email you as soon as a decision is ready.'
        }, {
            type: 'link',
            label: 'View your order',
            url: p.orderUrl
        });
        return {
            subject: `Your application was filed (order ${p.orderPublicNo})`,
            heading: 'Your application was filed',
            blocks
        };
    },
    decision_ready (p) {
        return {
            subject: `A decision is ready for order ${p.orderPublicNo}`,
            heading: 'A decision is ready',
            blocks: [
                {
                    type: 'p',
                    text: `The government has made a decision on your ${p.destinationName} application (order ${p.orderPublicNo}).`
                },
                {
                    type: 'p',
                    text: 'For your security we do not send the decision or any document by email. Sign in to see it and download the file.'
                },
                {
                    type: 'link',
                    label: 'Sign in to view',
                    url: p.signInUrl
                }
            ]
        };
    },
    sign_in_code (p, brand) {
        return {
            subject: `Your ${brand.name} sign-in code`,
            heading: 'Your sign-in code',
            blocks: [
                {
                    type: 'code',
                    label: 'Enter this code to sign in',
                    code: p.code
                },
                {
                    type: 'p',
                    text: `The code works once and expires in ${p.expiresInMinutes} ${plural(p.expiresInMinutes, 'minute', 'minutes')}. We will never ask you for it by phone or chat.`
                },
                {
                    type: 'p',
                    text: 'If you did not ask to sign in, you can ignore this email.'
                }
            ]
        };
    },
    resume_link (p) {
        return {
            subject: p.destinationName ? `Continue your ${p.destinationName} application` : 'Continue your application',
            heading: 'Continue where you left off',
            blocks: [
                {
                    type: 'p',
                    text: `We saved your${p.destinationName ? ` ${p.destinationName}` : ''} application. You can continue on any device.`
                },
                {
                    type: 'link',
                    label: 'Continue your application',
                    url: p.resumeUrl
                },
                {
                    type: 'p',
                    text: `${p.expiresInHours ? `The link expires in ${p.expiresInHours} ${plural(p.expiresInHours, 'hour', 'hours')}. ` : ''}Nothing is filed and nothing is charged until you review and pay. If you did not start an application, you can ignore this email.`
                }
            ]
        };
    }
};
const LINK_FIELDS = [
    'orderUrl',
    'fixUrl',
    'signInUrl',
    'resumeUrl'
];
/**
 * Closes the channels through which text could reach an email. Destination names and field labels must be
 * on the caller's allow-lists, links must be on an allowed origin, and government references must be safe.
 * Errors name the field and never echo the value.
 */ function checkContent(kind, payload, context) {
    const origins = context.allowedOrigins.map(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseAllowedOrigin"]);
    for (const field of LINK_FIELDS){
        const value = payload[field];
        if (typeof value !== 'string') continue;
        const problem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["linkProblem"])(value, origins);
        if (problem) throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EmailContentNotAllowedError"](`${kind}.${field}`, problem);
    }
    const findings = [];
    if (typeof payload.destinationName === 'string') {
        if (!context.destinationNames.includes(payload.destinationName)) {
            throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EmailContentNotAllowedError"](`${kind}.destinationName`, 'not one of context.destinationNames');
        }
        findings.push(...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findPassportData"])(payload.destinationName, `${kind}.destinationName`));
    }
    if (Array.isArray(payload.items)) {
        const labels = context.fieldLabels ?? [];
        if (labels.length === 0) throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EmailContentNotAllowedError"](`${kind}.items`, 'context.fieldLabels is required for this email');
        payload.items.forEach((item, i)=>{
            const where = `${kind}.items[${i}].fieldLabel`;
            if (!labels.includes(item.fieldLabel)) throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EmailContentNotAllowedError"](where, 'not one of context.fieldLabels');
            findings.push(...(0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findPassportData"])(item.fieldLabel, where));
        });
    }
    if (Array.isArray(payload.governmentReferences)) {
        payload.governmentReferences.forEach((item, i)=>{
            const where = `${kind}.governmentReferences[${i}]`;
            const finding = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["governmentReferenceFinding"])(item.reference);
            if (finding) findings.push({
                kind: finding === 'format' ? 'passport_number' : finding,
                where
            });
        });
    }
    if (findings.length) throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PassportDataInEmailError"](findings);
}
const S = {
    body: 'margin:0;padding:0;background-color:#f4f4f1;',
    wrap: 'max-width:600px;margin:0 auto;padding:24px 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;',
    card: 'background-color:#ffffff;border:1px solid #d9d9d4;padding:24px;',
    h1: 'font-size:22px;line-height:1.3;margin:0 0 16px 0;color:#1a1a1a;',
    h2: 'font-size:16px;margin:20px 0 4px 0;color:#1a1a1a;',
    p: 'margin:0 0 14px 0;',
    table: 'width:100%;border-collapse:collapse;margin:0 0 8px 0;',
    td: 'padding:6px 0;border-bottom:1px solid #e5e5e0;vertical-align:top;text-align:start;',
    amount: 'padding:6px 0;border-bottom:1px solid #e5e5e0;vertical-align:top;text-align:end;white-space:nowrap;',
    sub: 'font-size:13px;color:#555555;',
    button: 'display:inline-block;background-color:#1a3c6e;color:#ffffff;padding:12px 20px;text-decoration:underline;font-weight:bold;',
    code: 'font-family:Consolas,Menlo,monospace;font-size:28px;letter-spacing:4px;font-weight:bold;margin:0 0 14px 0;',
    footer: 'font-size:13px;color:#555555;margin:16px 0 0 0;'
};
function blockHtml(block) {
    const e = escapeHtml;
    switch(block.type){
        case 'p':
            return `<p style="${S.p}">${e(block.text)}</p>`;
        case 'list':
            {
                const tag = block.ordered ? 'ol' : 'ul';
                return `<${tag} style="${S.p}padding-inline-start:22px;">${block.items.map((i)=>`<li>${e(i)}</li>`).join('')}</${tag}>`;
            }
        case 'fees':
            return `<h2 style="${S.h2}">${e(block.title)}</h2>` + `<table role="presentation" data-fee-section="${e(block.title)}" style="${S.table}">` + block.rows.map((r)=>`<tr><td style="${S.td}">${e(r.label)}${r.sub ? `<br><span style="${S.sub}">${e(r.sub)}</span>` : ''}</td><td style="${S.amount}">${e(r.amount)}</td></tr>`).join('') + `<tr><td style="${S.td}"><strong>${e(block.totalLabel)}</strong></td><td style="${S.amount}"><strong>${e(block.total)}</strong></td></tr></table>`;
        case 'total':
            return `<p style="${S.p}font-size:18px;"><strong>${e(block.label)}: ${e(block.amount)}</strong></p>`;
        case 'link':
            return `<p style="${S.p}"><a href="${e(block.url)}" style="${S.button}">${e(block.label)}</a></p><p style="${S.p}${S.sub}">If the button does not work, copy this address into your browser:<br>${e(block.url)}</p>`;
        case 'code':
            return `<p style="${S.p}">${e(block.label)}:</p><p style="${S.code}">${e(block.code)}</p>`;
    }
}
function blockText(block) {
    switch(block.type){
        case 'p':
            return block.text;
        case 'list':
            return block.items.map((item, i)=>block.ordered ? `${i + 1}. ${item}` : `- ${item}`).join('\n');
        case 'fees':
            return [
                block.title.toUpperCase(),
                ...block.rows.flatMap((r)=>[
                        `  ${r.label}: ${r.amount}`,
                        ...r.sub ? [
                            `    ${r.sub}`
                        ] : []
                    ]),
                `  ${block.totalLabel}: ${block.total}`
            ].join('\n');
        case 'total':
            return `${block.label}: ${block.amount}`;
        case 'link':
            return `${block.label}:\n${block.url}`;
        case 'code':
            return `${block.label}:\n\n    ${block.code}`;
    }
}
function footerLines(brand) {
    return [
        `${brand.name} ${PRIVATE_SERVICE_LINE}`,
        `${brand.legalName}, company number ${brand.companyNumber}, ${brand.address}`,
        `Questions? Write to ${brand.supportEmail}. Please do not send passport details or documents by email.`
    ];
}
function checkContext(context) {
    const lists = context && typeof context === 'object' ? context : {};
    if (!Array.isArray(lists.allowedOrigins) || lists.allowedOrigins.length === 0 || !Array.isArray(lists.destinationNames)) {
        throw new Error('renderEmail needs the context parameter: { allowedOrigins: [...], destinationNames: [...], fieldLabels?: [...] }');
    }
}
function renderEmail(kind, payload, brand, context) {
    const schema = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["emailSchemas"][kind];
    if (!schema) throw new Error(`Unknown email kind "${String(kind)}"`);
    const parsedBrand = __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$types$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["emailBrandSchema"].safeParse(brand);
    if (!parsedBrand.success) {
        throw new Error('renderEmail needs the brand parameter (name, legalName, companyNumber, address, supportEmail), each one line of text');
    }
    brand = parsedBrand.data;
    checkContext(context);
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
        // Paths and messages only: never echo payload values into an error.
        throw new Error(`Invalid ${kind} email payload: ${parsed.error.issues.map((i)=>`${i.path.join('.') || '(root)'}: ${i.code}`).join('; ')}`);
    }
    checkContent(kind, parsed.data, context);
    const doc = builders[kind](parsed.data, brand);
    // Last line of defence: scan the finished body. Links and the sign-in code are left out (a random token
    // can look like anything; links were checked above). The footer is left out too: a company number is digits.
    const bodyText = [
        doc.subject,
        doc.heading,
        ...doc.blocks.filter((b)=>b.type !== 'link' && b.type !== 'code').map(blockText)
    ].join('\n');
    const leaked = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["findPassportData"])(bodyText, `${kind} body`);
    if (leaked.length) throw new __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$guard$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PassportDataInEmailError"](leaked);
    const footer = footerLines(brand);
    const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(doc.subject)}</title>
</head>
<body style="${S.body}">
<div style="${S.wrap}">
<div style="${S.card}">
<p style="${S.p}font-weight:bold;">${escapeHtml(brand.name)}</p>
<h1 style="${S.h1}">${escapeHtml(doc.heading)}</h1>
${doc.blocks.map(blockHtml).join('\n')}
</div>
<div role="contentinfo">
${footer.map((line)=>`<p style="${S.footer}">${escapeHtml(line)}</p>`).join('\n')}
</div>
</div>
</body>
</html>
`;
    const text = `${[
        brand.name,
        '',
        doc.heading,
        '',
        ...doc.blocks.map(blockText).flatMap((b)=>[
                b,
                ''
            ]),
        '--',
        ...footer
    ].join('\n')}\n`;
    return {
        subject: doc.subject,
        html,
        text
    };
}
}),
"[project]/packages/emails/src/types.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "EMAIL_KINDS",
    ()=>EMAIL_KINDS,
    "actionNeededSchema",
    ()=>actionNeededSchema,
    "decisionReadySchema",
    ()=>decisionReadySchema,
    "destinationNameSchema",
    ()=>destinationNameSchema,
    "emailBrandSchema",
    ()=>emailBrandSchema,
    "emailSchemas",
    ()=>emailSchemas,
    "fieldLabelSchema",
    ()=>fieldLabelSchema,
    "filedSchema",
    ()=>filedSchema,
    "paymentReceivedSchema",
    ()=>paymentReceivedSchema,
    "resumeLinkSchema",
    ()=>resumeLinkSchema,
    "signInCodeSchema",
    ()=>signInCodeSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .strictObject>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .literal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .array>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .string>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .number>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .boolean>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$url$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .url>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$iso$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .iso>");
;
/** One line of printable text: no line breaks or other control characters. */ const oneLine = (max)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().min(1).max(max).regex(/^[^\u0000-\u001f\u007f-\u009f\u2028\u2029]*$/, {
        error: 'must be one line with no control characters'
    });
const emailBrandSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    name: oneLine(80),
    legalName: oneLine(200),
    companyNumber: oneLine(60),
    address: oneLine(300),
    supportEmail: oneLine(200),
    domain: oneLine(200).optional(),
    placeholder: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean().optional()
});
const orderPublicNo = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^DV-\d{5,12}$/);
/** Shape only. The origin allow-list, https and no-userinfo checks run in `renderEmail` (see `linkProblem`). */ const link = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$url$3e$__["z"].url({
    protocol: /^https?$/
}).max(2000);
const destinationNameSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().min(1).max(60).regex(/^\p{L}[\p{L} .'’-]*$/u, {
    error: 'destinationName is letters and spaces only'
});
const fieldLabelSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().min(1).max(80).regex(/^\p{L}[\p{L} .'’/(),&-]*$/u, {
    error: 'fieldLabel is a label only: letters and spaces, no digits and no value'
});
const destinationName = destinationNameSchema;
const isoDate = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$iso$3e$__["z"].iso.date();
const amountMinor = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().refine((n)=>Number.isSafeInteger(n) && n >= 0, {
    error: 'amountMinor must be a non-negative integer'
});
const travelerNo = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(99);
const feeLine = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    travelerNo,
    amountMinor,
    /** The official fee in the government's own currency, shown as a sub-line. */ original: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
        amountMinor,
        currency: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[A-Z]{3}$/),
        fxRate: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^\d{1,9}(\.\d{1,6})?$/),
        fxDate: isoDate
    }).optional()
});
function oneLinePerTraveler(lines, ctx, what) {
    const seen = new Set();
    for (const l of lines){
        if (seen.has(l.travelerNo)) ctx.addIssue({
            code: 'custom',
            message: `more than one ${what} line for traveler ${l.travelerNo}`
        });
        seen.add(l.travelerNo);
    }
}
const paymentReceivedSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    orderPublicNo,
    /** For example "Sri Lanka". */ destinationName,
    currency: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('ILS'),
    /** One line per traveler. A free government fee is a line with amountMinor 0, never a missing line. */ governmentFeeLines: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(feeLine).min(1).superRefine((l, ctx)=>oneLinePerTraveler(l, ctx, 'government fee')),
    serviceFeeLines: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(feeLine.omit({
        original: true
    })).min(1).superRefine((l, ctx)=>oneLinePerTraveler(l, ctx, 'service fee')),
    /** Calendar date of payment, Asia/Jerusalem. */ paidOn: isoDate,
    /** Link to the order in My trips (sign-in required). */ orderUrl: link,
    /** The date we aim to file by, when the app has one. */ fileByDate: isoDate.optional()
}).superRefine((p, ctx)=>{
    const gov = p.governmentFeeLines.map((l)=>l.travelerNo).sort().join(',');
    const svc = p.serviceFeeLines.map((l)=>l.travelerNo).sort().join(',');
    if (gov !== svc) ctx.addIssue({
        code: 'custom',
        message: 'every traveler needs one government fee line and one service fee line'
    });
});
const actionNeededSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    orderPublicNo,
    destinationName,
    /** What to fix, as form field labels only. No values and no free text from the agent. */ items: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
        travelerNo: travelerNo.optional(),
        fieldLabel: fieldLabelSchema
    })).min(1).max(40),
    /** Link to the fix screen (sign-in required). */ fixUrl: link,
    respondByDate: isoDate.optional()
});
const filedSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    orderPublicNo,
    destinationName,
    /** Calendar date the agent submitted on the government portal. */ filedOn: isoDate,
    /**
   * The government's own reference numbers, one per filing. Allowed in email, under three conditions:
   * no spaces and at most 40 characters; the caller states it compared the reference with the passport
   * numbers on the order and it is not one of them (`checkedNotPassportNumber: true`, the service layer's
   * job, since this package never sees a passport number); and it has no passport-number, MRZ or date
   * shape (see `isEmailSafeGovernmentReference`). A reference that cannot meet these stays out of the email.
   */ governmentReferences: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
        reference: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[A-Za-z0-9][A-Za-z0-9./_-]{0,39}$/, {
            error: 'a reference has no spaces and at most 40 characters'
        }),
        checkedNotPassportNumber: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal(true)
    })).max(20).default([]),
    travelerCount: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(99),
    orderUrl: link
});
const decisionReadySchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    orderPublicNo,
    destinationName,
    signInUrl: link
});
const signInCodeSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    code: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^\d{4,6}$/),
    expiresInMinutes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(120)
});
const resumeLinkSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$strictObject$3e$__["z"].strictObject({
    resumeUrl: link,
    destinationName: destinationName.optional(),
    expiresInHours: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$zod$40$4$2e$6$2e$7$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(24 * 30).optional()
});
const emailSchemas = {
    payment_received: paymentReceivedSchema,
    action_needed: actionNeededSchema,
    filed: filedSchema,
    decision_ready: decisionReadySchema,
    sign_in_code: signInCodeSchema,
    resume_link: resumeLinkSchema
};
const EMAIL_KINDS = Object.keys(emailSchemas);
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1k6czvu6zj-bt._.js.map