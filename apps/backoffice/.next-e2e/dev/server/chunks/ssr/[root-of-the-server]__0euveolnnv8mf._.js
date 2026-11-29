module.exports = [
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/apps/backoffice/app/(auth)/enrol/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "default",
    ()=>EnrolPage,
    "metadata",
    ()=>metadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/ui/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Form$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Form.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Notice$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Notice.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$AuthCard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/AuthCard.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/forms.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$RecoveryCodes$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/RecoveryCodes.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$enrolment$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/enrolment.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$qr$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/qr.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/session.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/messages/en.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$enrolment$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$enrolment$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
const metadata = {
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.title')
};
async function EnrolPage() {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getSessionState"])();
    if (s.state === 'none' || s.state === 'no_staff') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/sign-in');
    if (s.state === 'ok') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/applications');
    if (s.twoFactorEnabled) {
        const codes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$enrolment$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["recoveryCodes"])(s.userId);
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$AuthCard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["AuthCard"], {
            title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.title'),
            wide: true,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "bo-p",
                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.body')
                }, void 0, false, {
                    fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                    lineNumber: 29,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$RecoveryCodes$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["RecoveryCodes"], {
                    codes: codes,
                    labels: {
                        copy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.copy'),
                        download: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.download'),
                        copied: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.copied')
                    }
                }, void 0, false, {
                    fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                    lineNumber: 30,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ActionForm"], {
                    action: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["finishEnrolmentAction"],
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Form$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Checkbox"], {
                            name: "saved",
                            required: true,
                            "aria-describedby": "saved-error",
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.codes.saved')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                            lineNumber: 32,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["FieldError"], {
                            name: "saved"
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                            lineNumber: 33,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SubmitButton"], {
                            variant: "primary",
                            block: true,
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.done')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                            lineNumber: 34,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                    lineNumber: 31,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
            lineNumber: 28,
            columnNumber: 7
        }, this);
    }
    const pending = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$enrolment$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["pendingAuthenticator"])(s.userId, s.email);
    if (!pending) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$AuthCard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["AuthCard"], {
        title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.title'),
        wide: true,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Notice$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Notice"], {
                tone: "warning",
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.restart')
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 44,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                action: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signOutAction"],
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "submit",
                    className: "dv-btn dv-btn--primary",
                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('signIn.toSignIn')
                }, void 0, false, {
                    fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                    lineNumber: 45,
                    columnNumber: 38
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 45,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
        lineNumber: 43,
        columnNumber: 7
    }, this);
    const qr = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$qr$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["qrPath"])(pending.uri);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$AuthCard$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["AuthCard"], {
        title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.title'),
        wide: true,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "bo-p",
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.body')
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 51,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bo-qr",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                    viewBox: `0 0 ${qr.size} ${qr.size}`,
                    role: "img",
                    "aria-label": (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.qrAlt'),
                    shapeRendering: "crispEdges",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                            width: qr.size,
                            height: qr.size,
                            fill: "#fff"
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                            lineNumber: 54,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: qr.d,
                            fill: "#000"
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                            lineNumber: 55,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                    lineNumber: 53,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 52,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "bo-p bo-muted",
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.manual')
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 58,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "bo-p",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "bo-muted",
                        children: [
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.key'),
                            ": "
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                        lineNumber: 60,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "bo-key",
                        "data-testid": "totp-key",
                        translate: "no",
                        children: pending.key
                    }, void 0, false, {
                        fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                        lineNumber: 61,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ActionForm"], {
                action: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["confirmEnrolmentAction"],
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["TextInput"], {
                        name: "code",
                        label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.confirmLabel'),
                        inputMode: "numeric",
                        autoComplete: "one-time-code",
                        autoFocus: true,
                        required: true,
                        maxLength: 12,
                        spellCheck: false
                    }, void 0, false, {
                        fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                        lineNumber: 64,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SubmitButton"], {
                        variant: "primary",
                        block: true,
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('enrol.confirm')
                    }, void 0, false, {
                        fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                        lineNumber: 65,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 63,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                action: __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signOutAction"],
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "submit",
                    className: "bo-linkbtn",
                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('nav.signOut')
                }, void 0, false, {
                    fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                    lineNumber: 67,
                    columnNumber: 36
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
                lineNumber: 67,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/app/(auth)/enrol/page.tsx",
        lineNumber: 50,
        columnNumber: 5
    }, this);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/app/(auth)/enrol/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", (function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/apps/backoffice/app/(auth)/enrol/page.tsx [app-rsc] (ecmascript)"));
}),
"[project]/apps/backoffice/components/RecoveryCodes.tsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "RecoveryCodes",
    ()=>RecoveryCodes
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const RecoveryCodes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call RecoveryCodes() from the server but RecoveryCodes is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/RecoveryCodes.tsx", "RecoveryCodes");
}),
"[project]/apps/backoffice/components/RecoveryCodes.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$RecoveryCodes$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/RecoveryCodes.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$RecoveryCodes$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/apps/backoffice/components/forms.tsx [app-rsc] (client reference proxy)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ActionForm",
    ()=>ActionForm,
    "FieldError",
    ()=>FieldError,
    "SelectInput",
    ()=>SelectInput,
    "StepUpForm",
    ()=>StepUpForm,
    "SubmitButton",
    ()=>SubmitButton,
    "TextAreaInput",
    ()=>TextAreaInput,
    "TextInput",
    ()=>TextInput,
    "useFieldProps",
    ()=>useFieldProps,
    "useFormResult",
    ()=>useFormResult
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const ActionForm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call ActionForm() from the server but ActionForm is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "ActionForm");
const FieldError = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call FieldError() from the server but FieldError is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "FieldError");
const SelectInput = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call SelectInput() from the server but SelectInput is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "SelectInput");
const StepUpForm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call StepUpForm() from the server but StepUpForm is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "StepUpForm");
const SubmitButton = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call SubmitButton() from the server but SubmitButton is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "SubmitButton");
const TextAreaInput = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call TextAreaInput() from the server but TextAreaInput is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "TextAreaInput");
const TextInput = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call TextInput() from the server but TextInput is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "TextInput");
const useFieldProps = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call useFieldProps() from the server but useFieldProps is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "useFieldProps");
const useFormResult = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call useFormResult() from the server but useFormResult is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/apps/backoffice/components/forms.tsx", "useFormResult");
}),
"[project]/apps/backoffice/components/forms.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/forms.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$forms$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),
"[project]/apps/backoffice/lib/enrolment.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/**
 * What the enrolment page shows. The authenticator secret and the recovery codes are created and stored
 * (encrypted) by the sign-in library; this reads them back for the person who is setting up, so the page
 * survives a reload. Nothing here is logged or cached.
 */ __turbopack_context__.s([
    "pendingAuthenticator",
    ()=>pendingAuthenticator,
    "recoveryCodes",
    ()=>recoveryCodes
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$crypto__$5b$external$5d$__$28$better$2d$auth$2f$crypto$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__ = __turbopack_context__.i("[externals]/better-auth/crypto [external] (better-auth/crypto, esm_import, [project]/node_modules/.pnpm/better-auth@1.7.29_drizzle-kit@0.31.11_drizzle-orm@0.45.4_@types+pg@8.23.1_kysely@0.29._4110bd962a076dfe005e5356891bddd9/node_modules/better-auth)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$better$2d$auth$2b$utils$40$0$2e$5$2e$1$2f$node_modules$2f40$better$2d$auth$2f$utils$2f$dist$2f$otp$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/@better-auth+utils@0.5.1/node_modules/@better-auth/utils/dist/otp.mjs [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/auth.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$crypto__$5b$external$5d$__$28$better$2d$auth$2f$crypto$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$crypto__$5b$external$5d$__$28$better$2d$auth$2f$crypto$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
async function pendingAuthenticator(userId, email) {
    const r = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["authPool"].query('SELECT "secret", "verified" FROM "twoFactor" WHERE "userId" = $1', [
        userId
    ]);
    const row = r.rows[0];
    if (!row || row.verified === true) return null;
    const ctx = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].$context;
    const secret = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$better$2d$auth$2f$crypto__$5b$external$5d$__$28$better$2d$auth$2f$crypto$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$better$2d$auth$40$1$2e$7$2e$29_drizzle$2d$kit$40$0$2e$31$2e$11_drizzle$2d$orm$40$0$2e$45$2e$4_$40$types$2b$pg$40$8$2e$23$2e$1_kysely$40$0$2e$29$2e$_4110bd962a076dfe005e5356891bddd9$2f$node_modules$2f$better$2d$auth$29$__["symmetricDecrypt"])({
        key: ctx.secretConfig,
        data: row.secret
    });
    const uri = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f40$better$2d$auth$2b$utils$40$0$2e$5$2e$1$2f$node_modules$2f40$better$2d$auth$2f$utils$2f$dist$2f$otp$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createOTP"])(secret, {
        digits: 6,
        period: 30
    }).url(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ISSUER"], email);
    const key = new URL(uri).searchParams.get('secret') ?? '';
    return {
        uri,
        key
    };
}
async function recoveryCodes(userId) {
    try {
        const r = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["auth"].api.viewBackupCodes({
            body: {
                userId
            }
        });
        return r.backupCodes ?? [];
    } catch  {
        return [];
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/qr.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "qrPath",
    ()=>qrPath
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$qrcode$2d$generator$40$2$2e$0$2e$4$2f$node_modules$2f$qrcode$2d$generator$2f$dist$2f$qrcode$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/qrcode-generator@2.0.4/node_modules/qrcode-generator/dist/qrcode.mjs [app-rsc] (ecmascript)");
;
;
function qrPath(text) {
    const qr = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$qrcode$2d$generator$40$2$2e$0$2e$4$2f$node_modules$2f$qrcode$2d$generator$2f$dist$2f$qrcode$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"])(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for(let y = 0; y < n; y++)for(let x = 0; x < n; x++)if (qr.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
    return {
        size: n + 4,
        d
    };
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0euveolnnv8mf._.js.map