(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/backoffice/components/Refresher.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Refresher",
    ()=>Refresher
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/navigation.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function Refresher({ everyMs = 60_000 }) {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Refresher.useEffect": ()=>{
            const busy = {
                "Refresher.useEffect.busy": ()=>!!document.querySelector('dialog[open]') || [
                        'INPUT',
                        'TEXTAREA',
                        'SELECT'
                    ].includes(document.activeElement?.tagName ?? '')
            }["Refresher.useEffect.busy"];
            const refresh = {
                "Refresher.useEffect.refresh": ()=>{
                    if (document.visibilityState === 'visible' && !busy()) router.refresh();
                }
            }["Refresher.useEffect.refresh"];
            window.addEventListener('focus', refresh);
            const timer = window.setInterval(refresh, everyMs);
            return ({
                "Refresher.useEffect": ()=>{
                    window.removeEventListener('focus', refresh);
                    window.clearInterval(timer);
                }
            })["Refresher.useEffect"];
        }
    }["Refresher.useEffect"], [
        router,
        everyMs
    ]);
    return null;
}
_s(Refresher, "vQduR7x+OPXj6PSmJyFnf+hU7bg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = Refresher;
var _c;
__turbopack_context__.k.register(_c, "Refresher");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/backoffice/components/queue/QueueBoard.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "QueueBoard",
    ()=>QueueBoard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
/**
 * The queue's search box and result list. A client component for one reason: a passport-number search
 * answers by POST and its rows are shown without the term ever reaching the address bar (DESIGN.md D3).
 * The term lives in the input only; it is cleared after a passport match and is never stored.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/compiled/react-dom/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/ui/src/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Notice$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Notice.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Form$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Form.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Table.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/messages/en.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$LiveRegion$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/LiveRegion.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$queue$2f$QueueTable$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/components/queue/QueueTable.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
function SearchButton() {
    _s();
    const { pending } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFormStatus"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
        type: "submit",
        variant: "secondary",
        size: "sm",
        busy: pending,
        disabled: pending,
        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.search.submit')
    }, void 0, false, {
        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
        lineNumber: 36,
        columnNumber: 10
    }, this);
}
_s(SearchButton, "ChN3pfldoIBH4a0f1nBGB7ED+p0=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFormStatus"]
    ];
});
_c = SearchButton;
function AssignToMe({ group, action }) {
    _s1();
    const [state, run] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useActionState"])(action, {});
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AssignToMe.useEffect": ()=>{
            if (state.ok) (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$LiveRegion$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["announce"])(state.ok);
        }
    }["AssignToMe.useEffect"], [
        state
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        action: run,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "orderId",
                value: group.orderId
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 44,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "orderNo",
                value: group.orderNo
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 45,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TableMuted"], {
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.unassigned')
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 46,
                columnNumber: 7
            }, this),
            ' ',
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AssignButton, {
                orderNo: group.orderNo
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 47,
                columnNumber: 7
            }, this),
            state.error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "dv-msg dv-msg--error",
                role: "alert",
                children: state.error
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 48,
                columnNumber: 22
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
        lineNumber: 43,
        columnNumber: 5
    }, this);
}
_s1(AssignToMe, "keuwVh2ldisAKu7Y3W+bTi4Kk18=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useActionState"]
    ];
});
_c1 = AssignToMe;
function AssignButton({ orderNo }) {
    _s2();
    const { pending } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFormStatus"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
        type: "submit",
        variant: "ghost",
        size: "sm",
        busy: pending,
        disabled: pending,
        "aria-label": (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.assign.name', {
            orderNo
        }),
        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.assign')
    }, void 0, false, {
        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
        lineNumber: 55,
        columnNumber: 5
    }, this);
}
_s2(AssignButton, "ChN3pfldoIBH4a0f1nBGB7ED+p0=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFormStatus"]
    ];
});
_c2 = AssignButton;
function QueueBoard(props) {
    _s3();
    const [result, search] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useActionState"])(props.searchAction, {});
    const view = result.view ?? props.view;
    const fromPost = !!result.view;
    const empty = !view.anyPaid ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.empty.none') : view.passportMiss || fromPost && view.groups.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.empty.passport'),
            ' ',
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: props.clearHref,
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.filter.clear')
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 70,
                columnNumber: 43
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
        lineNumber: 70,
        columnNumber: 9
    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.empty.filtered'),
            ' ',
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: props.clearHref,
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.filter.clear')
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 74,
                columnNumber: 11
            }, this),
            props.searchAllHref ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    ' · ',
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: props.searchAllHref,
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.empty.searchAll')
                    }, void 0, false, {
                        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                        lineNumber: 75,
                        columnNumber: 43
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 75,
                columnNumber: 34
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
        lineNumber: 72,
        columnNumber: 9
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dv-app__header dv-app__header--between",
                children: [
                    props.header,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        action: search,
                        className: "bo-search",
                        role: "search",
                        children: [
                            Object.entries(props.filters).map(([k, v])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "hidden",
                                    name: `f_${k}`,
                                    value: v
                                }, k, false, {
                                    fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                    lineNumber: 84,
                                    columnNumber: 58
                                }, this)),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Form$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SearchInput"], {
                                name: "term",
                                "aria-label": (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.search.label'),
                                placeholder: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.search.placeholder'),
                                defaultValue: fromPost ? '' : props.q,
                                autoComplete: "off",
                                spellCheck: false,
                                size: "sm",
                                "data-search-input": true
                            }, result.at ?? 0, false, {
                                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                lineNumber: 86,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SearchButton, {}, void 0, false, {
                                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                lineNumber: 87,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                        lineNumber: 83,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 81,
                columnNumber: 7
            }, this),
            props.children,
            view.passportNotice ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Notice$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Notice"], {
                role: "status",
                "data-testid": "passport-notice",
                children: view.passportNotice
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 91,
                columnNumber: 30
            }, this) : null,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$components$2f$queue$2f$QueueTable$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["QueueTable"], {
                groups: view.groups,
                empty: empty,
                sortHref: props.sortHref,
                sort: props.sort,
                renderAssign: (g)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AssignToMe, {
                        group: g,
                        action: props.assignAction
                    }, void 0, false, {
                        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                        lineNumber: 92,
                        columnNumber: 119
                    }, this)
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 92,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bo-pager",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "bo-table-note",
                        children: view.footer ?? ''
                    }, void 0, false, {
                        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                        lineNumber: 94,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bo-row",
                        children: [
                            view.prevHref && !fromPost ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                className: "dv-btn dv-btn--secondary dv-btn--sm",
                                href: view.prevHref,
                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.prev')
                            }, void 0, false, {
                                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                lineNumber: 96,
                                columnNumber: 41
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dv-btn dv-btn--secondary dv-btn--sm",
                                "aria-disabled": "true",
                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.prev')
                            }, void 0, false, {
                                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                lineNumber: 96,
                                columnNumber: 143
                            }, this),
                            view.nextHref && !fromPost ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                className: "dv-btn dv-btn--secondary dv-btn--sm",
                                href: view.nextHref,
                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.next')
                            }, void 0, false, {
                                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                lineNumber: 97,
                                columnNumber: 41
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dv-btn dv-btn--secondary dv-btn--sm",
                                "aria-disabled": "true",
                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.next')
                            }, void 0, false, {
                                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                                lineNumber: 97,
                                columnNumber: 143
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                        lineNumber: 95,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
                lineNumber: 93,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/components/queue/QueueBoard.tsx",
        lineNumber: 80,
        columnNumber: 5
    }, this);
}
_s3(QueueBoard, "PnZDPsZff3TQHJI6E2lQ7fQkY2M=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useActionState"]
    ];
});
_c3 = QueueBoard;
var _c, _c1, _c2, _c3;
__turbopack_context__.k.register(_c, "SearchButton");
__turbopack_context__.k.register(_c1, "AssignToMe");
__turbopack_context__.k.register(_c2, "AssignButton");
__turbopack_context__.k.register(_c3, "QueueBoard");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/backoffice/components/queue/QueueTable.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BoStatusBadge",
    ()=>BoStatusBadge,
    "DeadlineCell",
    ()=>DeadlineCell,
    "QueueTable",
    ()=>QueueTable
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/ui/src/index.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Table.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Badge$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/ui/src/components/Badge.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/messages/en.ts [app-client] (ecmascript)");
;
;
;
;
function DeadlineCell({ view }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Due"], {
                urgency: view.urgency,
                children: view.text
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                lineNumber: 12,
                columnNumber: 7
            }, this),
            view.sub ? view.sub.urgency === 'later' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "bo-due-sub",
                children: view.sub.text
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                lineNumber: 14,
                columnNumber: 40
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "bo-due-sub",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Due"], {
                    urgency: view.sub.urgency,
                    children: view.sub.text
                }, void 0, false, {
                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                    lineNumber: 14,
                    columnNumber: 123
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                lineNumber: 14,
                columnNumber: 94
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
        lineNumber: 11,
        columnNumber: 5
    }, this);
}
_c = DeadlineCell;
const statusLabels = {
    draft: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('status.draft'),
    needs_info: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('status.needs_info'),
    ready_to_submit: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('status.ready_to_submit'),
    submitted: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('status.submitted'),
    approved: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('status.approved'),
    rejected: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('status.rejected')
};
const BoStatusBadge = ({ status })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Badge$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StatusBadge"], {
        status: status,
        labels: statusLabels
    }, void 0, false, {
        fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
        lineNumber: 24,
        columnNumber: 85
    }, ("TURBOPACK compile-time value", void 0));
_c1 = BoStatusBadge;
function QueueTable({ groups, empty, sortHref, sort, renderAssign }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Table"], {
        label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.table.label'),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["THead"], {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Tr"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.applicant')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 44,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.status')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 45,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.country')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 46,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.arrival')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 47,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            sort: sort,
                            sortHref: sortHref,
                            linkAs: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.fileBy')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 48,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.agent')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 49,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Th"], {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.col.order')
                        }, void 0, false, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 50,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                    lineNumber: 43,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                lineNumber: 42,
                columnNumber: 7
            }, this),
            groups.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TableEmpty"], {
                colSpan: 7,
                children: empty
            }, void 0, false, {
                fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                lineNumber: 53,
                columnNumber: 30
            }, this) : null,
            groups.map((g)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                    className: "bo-queue__group",
                    "data-order": g.orderNo,
                    children: g.rows.map((r, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Tr"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    scope: "row",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            href: r.href,
                                            "data-queue-row": true,
                                            children: r.name
                                        }, void 0, false, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 59,
                                            columnNumber: 17
                                        }, this),
                                        r.lead ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TableMuted"], {
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["t"])('queue.lead')
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                                    lineNumber: 60,
                                                    columnNumber: 30
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 60,
                                            columnNumber: 27
                                        }, this) : null
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                    lineNumber: 58,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Td"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BoStatusBadge, {
                                            status: r.status
                                        }, void 0, false, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 63,
                                            columnNumber: 17
                                        }, this),
                                        r.failedChecks ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TableMuted"], {
                                                    children: r.failedChecks
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                                    lineNumber: 64,
                                                    columnNumber: 38
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 64,
                                            columnNumber: 35
                                        }, this) : null
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                    lineNumber: 62,
                                    columnNumber: 15
                                }, this),
                                i === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Td"], {
                                            rowSpan: g.rows.length,
                                            className: "bo-queue__shared",
                                            children: [
                                                g.country,
                                                g.unit ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "bo-due-sub",
                                                    children: g.unit
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                                    lineNumber: 70,
                                                    columnNumber: 31
                                                }, this) : null
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 68,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Td"], {
                                            rowSpan: g.rows.length,
                                            className: "bo-queue__shared",
                                            children: g.arrival
                                        }, void 0, false, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 72,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Td"], {
                                            rowSpan: g.rows.length,
                                            className: "bo-queue__shared",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(DeadlineCell, {
                                                view: g.deadline
                                            }, void 0, false, {
                                                fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                                lineNumber: 73,
                                                columnNumber: 76
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 73,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Td"], {
                                            rowSpan: g.rows.length,
                                            className: "bo-queue__shared",
                                            children: g.agentName ?? renderAssign(g)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 74,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$ui$2f$src$2f$components$2f$Table$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Td"], {
                                            rowSpan: g.rows.length,
                                            className: "bo-queue__shared",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                    href: `/orders/${g.orderNo}`,
                                                    className: "dv-data",
                                                    children: g.orderNo
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                                    lineNumber: 76,
                                                    columnNumber: 21
                                                }, this),
                                                g.shownOf ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "bo-due-sub",
                                                    children: g.shownOf
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                                    lineNumber: 77,
                                                    columnNumber: 34
                                                }, this) : null
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                            lineNumber: 75,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                                    lineNumber: 67,
                                    columnNumber: 17
                                }, this) : null
                            ]
                        }, r.applicationId, true, {
                            fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                            lineNumber: 57,
                            columnNumber: 13
                        }, this))
                }, g.orderId, false, {
                    fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
                    lineNumber: 55,
                    columnNumber: 9
                }, this))
        ]
    }, void 0, true, {
        fileName: "[project]/apps/backoffice/components/queue/QueueTable.tsx",
        lineNumber: 41,
        columnNumber: 5
    }, this);
}
_c2 = QueueTable;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "DeadlineCell");
__turbopack_context__.k.register(_c1, "BoStatusBadge");
__turbopack_context__.k.register(_c2, "QueueTable");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/backoffice/messages/en.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Every string the back office shows. One module so Hebrew can be added later.
 * Keys follow docs/squads/back-office/DESIGN.md section 11; `{braces}` are parameters.
 * Keys after "Added by the build" are not in the design table (the screens needed them).
 */ __turbopack_context__.s([
    "boldParts",
    ()=>boldParts,
    "en",
    ()=>en,
    "t",
    ()=>t,
    "tn",
    ()=>tn
]);
const en = {
    // 11.1 Shell and common
    'app.brand': 'Discovery Visas',
    'app.product': 'Back office',
    'nav.applications': 'Applications',
    'nav.countries': 'Countries',
    'nav.signOut': 'Sign out',
    'nav.skip': 'Skip to main content',
    'role.agent': 'Agent',
    'role.admin': 'Admin',
    'common.cancel': 'Cancel',
    'common.choose': 'Choose',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.continue': 'Continue',
    'common.tryAgain': 'Try again',
    'common.reload': 'Reload',
    'common.saving': 'Saving',
    'common.loading': 'Loading',
    'common.israelTime': 'Times are Israel time.',
    'common.logged': 'Your views of this application are logged.',
    'error.route.title': 'Something went wrong',
    'error.route.body': 'Nothing was changed. Try again. If it keeps happening, give the admin this number: {incidentId}.',
    'error.route.toQueue': 'Back to applications',
    'error.notFound.title': 'This page does not exist',
    'error.forbidden.title': 'Only an admin can open this',
    'error.conflict': 'This changed while you were working. Reload to see the latest.',
    'error.configVersion': 'The country settings this order was paid under are not available. Tell the admin.',
    'error.fileIntegrity': 'This file no longer matches what was stored. It was not opened. Tell the admin.',
    'error.generic': 'That did not work. Nothing was changed. Try again, or tell the admin.',
    'error.passportData': 'This message contains a passport number or a date of birth. Remove it and send again. The traveler sees their details after signing in.',
    'error.passportData.internal': 'This text contains a passport number or a date of birth. Remove it and save again.',
    'discard.title': 'Discard what you typed?',
    'discard.keep': 'Keep editing',
    'discard.discard': 'Discard',
    'idle.title': 'Still there?',
    'idle.body': 'You will be signed out in 2 minutes.',
    'idle.stay': 'Stay signed in',
    'shortcuts.title': 'Keyboard shortcuts',
    'status.draft': 'Draft',
    'status.needs_info': 'Needs info',
    'status.ready_to_submit': 'Ready to submit',
    'status.submitted': 'Submitted',
    'status.approved': 'Approved',
    'status.rejected': 'Rejected',
    // 11.2 Sign-in and account
    'signIn.title': 'Sign in',
    'signIn.email': 'Email',
    'signIn.password': 'Password',
    'signIn.submit': 'Continue',
    'signIn.forgot': 'Forgot your password?',
    'signIn.error': 'That email and password do not match a staff account.',
    'signIn.locked': 'Too many attempts. Try again in 15 minutes.',
    'code.title': 'Enter your authenticator code',
    'code.body': 'Open your authenticator app and type the 6-digit code for Discovery Visas Back office.',
    'code.label': '6-digit code',
    'code.submit': 'Sign in',
    'code.error': 'That code is not right. Check the app and try the newest code.',
    'code.useRecovery': 'Use a recovery code instead',
    'recovery.title': 'Use a recovery code',
    'recovery.body': 'Each recovery code works once.',
    'recovery.label': 'Recovery code',
    'recovery.error': 'That recovery code is not valid or was already used.',
    'recovery.none': 'No codes left and no authenticator? Ask the admin to reset your sign-in.',
    'invite.title': 'Set your password',
    'invite.body': 'You were invited to the back office as {role}. Choose a password of at least 12 characters.',
    'invite.submit': 'Save and continue',
    'invite.expired': 'This invite link has expired or was already used. Ask the admin for a new one.',
    'password.tooShort': 'Use at least 12 characters.',
    'enrol.title': 'Set up your authenticator',
    'enrol.body': 'Every sign-in needs a code from an authenticator app. Scan this code with the app, or type the key by hand.',
    'enrol.key': 'Set-up key',
    'enrol.confirmLabel': 'Type the 6-digit code the app shows',
    'enrol.confirm': 'Check code',
    'enrol.codes.title': 'Save your recovery codes',
    'enrol.codes.body': 'These ten codes get you in if you lose your phone. Each works once. They are shown only now.',
    'enrol.codes.copy': 'Copy codes',
    'enrol.codes.download': 'Download as text file',
    'enrol.codes.saved': 'I saved these codes somewhere safe',
    'enrol.done': 'Continue to the back office',
    'forgot.title': 'Reset your password',
    'forgot.submit': 'Email me a link',
    'forgot.sent': 'If that address belongs to a staff account, we sent a link. It works for 30 minutes.',
    'reset.title': 'Choose a new password',
    'reset.done': 'Password changed. Sign in with it now. You still need your authenticator code.',
    'reset.expired': 'This link has expired or was already used. Ask for a new one.',
    'account.title': 'Your account',
    'account.changePassword': 'Change password',
    'account.newCodes': 'Make new recovery codes',
    'account.codesLeft': '{n} recovery codes left',
    'account.theme': 'Theme',
    'account.theme.light': 'Light',
    'account.theme.dark': 'Dark',
    'account.theme.system': 'Match system',
    'account.shortcuts': 'Single-key keyboard shortcuts',
    'account.signOutAll': 'Sign out everywhere',
    'stepUp.title': 'Confirm it is you',
    'stepUp.body': 'Enter your authenticator code to continue.',
    // 11.3 Queue
    'queue.title': 'Applications',
    'queue.search.label': 'Search applications',
    'queue.search.placeholder': 'Name, order, government reference or passport number',
    'queue.tile.overdue': 'Overdue',
    'queue.tile.today': 'Due today',
    'queue.tile.unassigned': 'Unassigned',
    'queue.tile.open': '{n} open',
    'queue.filter.status': 'Filter by status',
    'queue.filter.all': 'All',
    'queue.filter.country': 'Country',
    'queue.filter.countryAll': 'All countries',
    'queue.filter.agent': 'Agent',
    'queue.filter.agentAll': 'All agents',
    'queue.filter.agentMe': 'Me',
    'queue.filter.agentNone': 'Unassigned',
    'queue.filter.arrival': 'Arrival date',
    'queue.filter.any': 'Any arrival date',
    'queue.filter.7d': 'Next 7 days',
    'queue.filter.30d': 'Next 30 days',
    'queue.filter.clear': 'Clear filters',
    'queue.col.applicant': 'Applicant',
    'queue.col.status': 'Status',
    'queue.col.country': 'Country',
    'queue.col.arrival': 'Arrival',
    'queue.col.fileBy': 'File by',
    'queue.col.agent': 'Agent',
    'queue.col.order': 'Order',
    'queue.lead': 'Lead',
    'queue.checksFailed.one': '1 check failed',
    'queue.checksFailed.other': '{n} checks failed',
    'queue.unit.family': 'Family filing',
    'queue.unit.group': 'Group filing',
    'queue.unit.person': 'One filing each',
    'queue.shownOf': '{shown} of {total} shown',
    'queue.unassigned': 'Unassigned',
    'queue.assign': 'Assign to me',
    'queue.assign.name': 'Assign to me, order {orderNo}',
    'queue.assign.done': 'Order {orderNo} is assigned to you.',
    'queue.assign.taken': '{name} took this order a moment ago.',
    'queue.footer': 'Showing orders {from} to {to} of {total}, soonest filing deadline first',
    'queue.prev': 'Previous',
    'queue.next': 'Next',
    'queue.empty.none': 'No paid applications yet. New orders appear here after payment.',
    'queue.empty.filtered': 'No applications match these filters.',
    'queue.empty.passport': 'No application matches. Passport numbers match only when typed in full.',
    'queue.empty.searchAll': 'Search all statuses',
    'queue.passportMatch.one': '1 application matches that passport number. The number is not shown here and is not kept in the address bar.',
    'queue.passportMatch.other': '{n} applications match that passport number. The number is not shown here and is not kept in the address bar.',
    'queue.error': 'The queue could not be loaded.',
    'due.decided': 'Decided {date}',
    'due.filed': 'Filed {date}',
    'due.waiting': 'Waiting for traveler',
    'due.lastSafe': 'Last safe day {date}',
    'due.lastSafePassed': 'Last safe day passed {date}',
    'due.overdueDays.one': 'Overdue · 1 day',
    'due.overdueDays.other': 'Overdue · {n} days',
    'due.overdueHours': 'Overdue · {n} h',
    'due.today': 'Today, {time}',
    'due.tomorrow': 'Tomorrow, {time}',
    'due.later': '{weekday} {date}, {time}',
    'due.partFiled': '{done} of {total} filed',
    // 11.4 Detail, checks, documents, activity
    'detail.breadcrumb': 'Applications',
    'detail.subtitle': '{product} · {entries} · arriving {date}',
    'detail.travelers': 'Travelers on this order',
    'detail.role.lead': 'Lead traveler',
    'detail.role.adult': 'Adult',
    'detail.role.child': 'Child',
    'detail.tabs': 'Application sections',
    'detail.tab.details': 'Details and checks',
    'detail.tab.documents': 'Documents',
    'detail.tab.submission': 'Submission',
    'detail.tab.activity': 'Activity',
    'detail.tab.locked': 'Locked',
    'detail.tab.filed': 'Filed',
    'filing.title': 'Filing',
    'filing.status': 'Status',
    'filing.fileBy': 'File by',
    'filing.arrival': 'Arrival',
    'filing.agent': 'Agent',
    'filing.paid': 'Paid',
    'filing.paidLine': '{instant} · government fee {govAmount} · service fee {serviceAmount}',
    'filing.reassign': 'Reassign',
    'filing.release': 'Release',
    'filing.failed.one': '1 check failed.',
    'filing.failed.other': '{n} checks failed.',
    'filing.requestInfo': 'Request info',
    'filing.markReady': 'Mark ready to submit',
    'filing.markReady.blocked': 'Fix or override every failed check first.',
    'filing.waiting': 'Waiting for {name} since {instant}',
    'filing.viewRequest': 'View request',
    'filing.ready': 'Ready. File from the Submission tab.',
    'filing.goSubmission': 'Go to submission',
    'filing.filed': 'Filed {instant} · reference {reference}',
    'filing.recordDecision': 'Record decision',
    'filing.openDecision': 'Open decision file',
    'filing.together': 'Everyone on order {orderNo} is filed together.',
    'filing.separately': 'Each traveler on order {orderNo} is filed separately.',
    'filing.recordRefund': 'Record a refund',
    'ready.confirm.title': 'Mark {name} ready to submit?',
    'ready.confirm.body': "You checked {name}'s details against the passport page and looked at each document.",
    'ready.confirm.notOpened': 'You have not opened the passport page for this traveler.',
    'ready.confirm.submit': 'Mark ready',
    'ready.refused.unpaid': 'Not marked ready. This order is not paid.',
    'ready.refused.failed': 'Not marked ready. A failed check has no override.',
    'reassign.title': 'Reassign order {orderNo}',
    'reassign.label': 'Assign to',
    'reassign.none': 'Nobody (unassigned)',
    'reassign.submit': 'Reassign',
    'release.confirm': 'Release order {orderNo}? It goes back to Unassigned.',
    'details.card.identity': 'Passport and identity',
    'details.card.country': 'Only for {country}',
    'details.card.trip': 'Trip',
    'details.notGiven': 'Not given',
    'details.checksRun': 'Checks last run {instant} · {passed} passed, {failed} failed, {unverified} typed by traveler',
    'details.runChecks': 'Run checks again',
    'details.editing': 'The traveler is fixing this application. Values may change.',
    'check.unverified': 'Typed by traveler',
    'check.none': 'Not checked',
    'check.more': '+{n} more',
    'check.onlyAdmin': 'Only an admin can override.',
    'check.override': 'Override',
    'check.overridden.failed': 'Failed: {label}',
    'check.overridden.by': 'Accepted by {name} · {instant}',
    'compare.open': 'Compare with passport page',
    'compare.close': 'Close comparison',
    'compare.col.field': 'Field',
    'compare.col.typed': 'Typed by traveler',
    'compare.col.scan': 'Read from scan',
    'compare.col.result': 'Result',
    'compare.match': 'Matches scan',
    'compare.mismatch': 'Does not match scan',
    'compare.notRead': 'Not read',
    'compare.byEye': 'Compare by eye',
    'compare.noScan': 'The scan could not be read automatically. Compare each value with the image.',
    'viewer.zoomIn': 'Zoom in',
    'viewer.zoomOut': 'Zoom out',
    'viewer.fit': 'Fit',
    'viewer.rotate': 'Rotate',
    'override.title': 'Override a failed check',
    'override.reason': 'Reason',
    'override.reason.hint': 'Written to the activity log. Never include passport details.',
    'override.notice': 'The application can be marked ready with this check failed. Your name and reason stay on the record.',
    'override.submit': 'Override check',
    'override.reason.short': 'Give a reason of at least 10 characters.',
    'docs.notice': 'Every time a document is opened, your name and the time are recorded.',
    'docs.group.traveler': 'From the traveler',
    'docs.group.derived': 'Prepared for the portal',
    'docs.group.government': 'From the government',
    'docs.kind.passportPage': 'Passport page',
    'docs.kind.photo': 'Face photo',
    'docs.kind.supportingPdf': 'Supporting document',
    'docs.kind.decision': 'Government decision',
    'docs.open': 'Open',
    'docs.requestNew': 'Request new',
    'docs.request': 'Request',
    'docs.missing': 'Missing. The traveler has not uploaded this.',
    'docs.meetsLimits': "Meets the portal's limits",
    'docs.notAuto': 'Not checked automatically: judge background and position',
    'docs.uploaded': 'Uploaded {instant}',
    'viewer.footer': 'This open is logged with your name and the time. The link behind this view works for 60 seconds.',
    'viewer.expired': 'This link has expired.',
    'viewer.openAgain': 'Open again',
    'viewer.error': 'The document could not be opened.',
    'activity.title': 'Activity log',
    'activity.note': 'Newest first. Entries cannot be edited or removed.',
    'activity.filter.all': 'All',
    'activity.filter.changes': 'Changes',
    'activity.filter.views': 'Views',
    'activity.older': 'Older entries',
    'activity.opened': 'Opened by {name}',
    'activity.docOpened': '{kind} opened by {name}',
    'activity.assigned': 'Assigned to {name}',
    'activity.released': 'Released by {name}',
    'activity.checks': 'Checks run: {passed} passed, {failed} failed, {unverified} typed by traveler',
    'activity.paid': 'Payment received: {total}',
    'activity.paid.meta': 'government fee {gov} ({govOriginal}), service fee {service}',
    'activity.created': 'Application created by the lead traveler, {name}',
    'activity.infoRequested': 'Info requested: {items}',
    'activity.infoResolved': 'Traveler replaced: {items}',
    'activity.override': 'Check overridden: {label}',
    'activity.ready': 'Marked ready to submit',
    'activity.stepTicked': 'Step ticked: {label}',
    'activity.stepTickedByHand': 'By-hand step ticked: {label}',
    'activity.stepUndone': 'Step tick undone: {label}',
    'activity.govFee': 'Government fee paid: {amount}',
    'activity.reference': 'Government reference recorded',
    'activity.submitted': 'Marked as submitted',
    'activity.decision': 'Decision recorded: {outcome}',
    'activity.formReport': 'Form change reported',
    'activity.refund': 'Refund recorded: {line} {amount}',
    'activity.actor.system': 'System',
    'activity.actor.site': 'Traveler site',
    // 11.5 Request info
    'ri.title': 'Request info for {name}',
    'ri.template': 'Template',
    'ri.template.blank': 'Blank message',
    'ri.template.replace': 'Replace your message with the template?',
    'ri.items': 'What the traveler must fix',
    'ri.items.failed': 'Failed checks',
    'ri.items.documents': 'Documents',
    'ri.items.other': 'Other details',
    'ri.items.hint': 'The request closes when every ticked item has been replaced.',
    'ri.items.required': 'Tick at least one thing the traveler must fix.',
    'ri.message': 'Message to {leadName}, the lead traveler',
    'ri.message.hint': 'Shown to the traveler after they sign in. Never include passport details.',
    'ri.message.short': 'Write at least 20 characters so the traveler knows what to do.',
    'ri.message.long': 'Keep the message under 1000 characters.',
    'ri.notice': 'Sending changes the status to **Needs info** and emails the traveler a direct link to the fix.',
    'ri.notice.clock': 'The filing promise is paused while we wait. The last safe filing day, {date}, does not move.',
    'ri.notice.started': 'Filing has started for this order. Request info only if nothing was submitted on the portal.',
    'ri.preview.title': 'What the traveler receives',
    'ri.preview.email': 'Email',
    'ri.preview.page': 'On their fix page',
    'ri.preview.fixNow': 'Fix now',
    'ri.preview.updating': 'Updating',
    'ri.preview.failed': 'The preview could not be loaded. You can still send.',
    'ri.preview.blocked': 'Preview unavailable until the message is fixed.',
    'ri.send': 'Send request',
    'ri.sent': 'Request sent to {leadName}.',
    'ri.open.title': 'Request sent {instant}',
    // 11.6 Submission and assist panel
    'sub.title': 'Submission · {country}',
    'sub.unit.family': 'One file for the family: {applicant} (applicant) and {n} family member(s)',
    'sub.unit.group': 'One group of {n}, one reference',
    'sub.unit.person': 'Filing {i} of {n} · {name}',
    'sub.locked': 'Filing opens when everyone in this filing is Ready to submit.',
    'sub.othersNotReady': 'Other travelers on this order are not ready. Filing one traveler alone can split the trip.',
    'sub.portal': 'Open the official portal',
    'sub.formVersion': 'Form list version {n}',
    'sub.popout': 'Open in a separate window',
    'sub.poppedOut': 'The filing is open in a separate window.',
    'sub.showHere': 'Show it here too',
    'sub.checked': 'Details and documents checked: {name}',
    'sub.byHand': 'By hand',
    'sub.done': 'Done',
    'sub.undo': 'Undo',
    'sub.doneMeta': '{name} · {instant}',
    'step.captcha.help': 'Solve it yourself on the portal. Never use a solving service or tool.',
    'step.captcha.tick': 'I solved the CAPTCHA myself',
    'step.terms.help': "Read the portal's terms and accept them yourself.",
    'step.terms.tick': "I accepted the portal's terms myself",
    'step.declaration.help': 'Tick each statement on the portal only if the traveler accepted it with us.',
    'step.declaration.tick': 'I ticked only statements the traveler accepted',
    'step.declaration.accepted': 'Accepted by {name} · {instant} · version {version}',
    'step.declaration.missing': 'The traveler has not accepted this statement. Do not tick it on the portal.',
    'step.emailLink.help': "Open the link the portal emailed to this order's mailbox.",
    'step.emailLink.tick': 'I opened the emailed link myself',
    'step.mailbox': 'Order mailbox',
    'step.mailbox.missing': 'No mailbox is set for this order. Ask the admin.',
    'step.otp.help': 'Type the one-time code from the mailbox into the portal. Never enter it here and never ask the traveler for it.',
    'step.otp.tick': 'I entered the one-time code myself',
    'step.review.help': "Read the portal's summary page against the sheet before you continue.",
    'step.review.tick': "I reviewed the portal's summary myself",
    'step.finalSubmit.help': "Press the portal's final submit button yourself.",
    'step.finalSubmit.tick': 'I pressed final submit myself',
    'step.payment.help': 'Pay on the portal with the company card. Never type card details into this back office.',
    'step.payment.tick': 'I paid the government fee myself on the portal',
    'fee.duePerTraveler': '{amount} × {n} travelers = {total}',
    'fee.duePerFiling': '{total} for the filing',
    'fee.none': 'No government fee for this filing ({zero})',
    'fee.travelerPaid': 'The traveler paid {amountIls} for this line.',
    'fee.record': 'Record payment',
    'fee.amount': 'Amount paid',
    'fee.currency': 'Currency',
    'fee.card': 'Card',
    'fee.paidAt': 'Paid at',
    'fee.reference': 'Portal payment reference (optional)',
    'fee.receipt': 'Portal receipt (optional)',
    'fee.note': 'Note',
    'fee.differs': 'This is {difference} {moreOrLess} than expected. Add a note.',
    'fee.noPayment.tick': 'The portal asked for no payment',
    'fee.save': 'Save payment',
    'fee.doneMeta': '{amount} on {card} · {name} · {instant}',
    'ref.title': 'Record the government reference',
    'ref.meta': 'Needed to mark as Submitted',
    'ref.label': 'Government reference',
    'ref.save': 'Save reference',
    'ref.change': 'Change',
    'ref.check': 'Check it against the portal, character by character.',
    'ref.required': 'Paste the reference from the portal. It is required before Submitted.',
    'ref.duplicate': 'This reference is already recorded on order {orderNo}. Check you copied the right one.',
    'sub.mark': 'Mark as submitted',
    'sub.stillNeeded': 'Still needed: {items}',
    'sub.confirm.title': 'Mark as submitted?',
    'sub.confirm.body.one': 'You filed 1 application on the {country} portal:',
    'sub.confirm.body.other': 'You filed {n} applications on the {country} portal:',
    'sub.confirm.reference': 'Government reference: {reference}',
    'sub.confirm.note': 'Each lead traveler gets the "filed" email. This cannot be undone here.',
    'sub.marked': 'Marked as submitted.',
    'sub.filedBy': 'Filed {instant} by {name}',
    'sub.next': 'Next filing: {name}',
    'sub.refused.step': 'Not submitted. This step is not ticked: {label}.',
    'sub.refused.byPerson': 'Not submitted. "{label}" must be ticked by a signed-in person.',
    'sub.refused.reference': 'Not submitted. Paste the government reference first.',
    'sub.refused.duplicate': 'Not submitted. This reference is already on order {orderNo}.',
    'sub.refused.fee': 'Not submitted. Record the government fee payment first.',
    'sub.refused.notReady': 'Not submitted. {name} is no longer Ready to submit.',
    'sub.refused.mfa': 'Confirm it is you. Enter your authenticator code, then try again.',
    'sub.refused.stale': 'Not submitted. The checks for {name} are older than the answers. Run the checks again.',
    'sub.refused.conflict': 'Not submitted. This filing changed while you were working.',
    'sub.refused.other': 'Not submitted. Nothing was changed. Try again, or tell the admin.',
    'step.refused.order': 'Finish the earlier steps first.',
    'step.refused.other': 'The step was not saved. Try again.',
    'assist.title': 'Official form · {product}',
    'assist.intro': "Fields are in the portal's order. Values are already in the portal's format.",
    'assist.verified': 'Field list confirmed by a real filing on {date}',
    'assist.unverified': 'This field list has not been confirmed by a real filing. Expect differences and report them.',
    'assist.pageProgress': '{page} · {copied} of {total}',
    'assist.applicant': 'Applicant: {name}',
    'assist.familyMember': 'Family member {i}: {name}',
    'assist.groupMember': 'Group member {i}: {name}',
    'assist.copy': 'Copy',
    'assist.copy.name': 'Copy {field}',
    'assist.copied': 'Copied',
    'assist.copied.live': 'Copied {field}. Next: {next}.',
    'assist.copied.last': 'Copied {field}. That was the last field.',
    'assist.copy.manual': 'Press Ctrl+C to copy',
    'assist.blank': 'Leave blank',
    'assist.missing': 'Missing',
    'assist.hint.dateDMY': 'DD-MM-YYYY',
    'assist.hint.dateDMYSlash': 'DD/MM/YYYY',
    'assist.hint.dateMDY': 'MM-DD-YYYY',
    'assist.hint.dateYMD': 'YYYY-MM-DD',
    'assist.hint.upper': 'capital letters',
    'assist.hint.lower': 'small letters',
    'assist.hint.digitsOnly': 'digits only',
    'assist.hint.e164': 'with country code',
    'assist.hint.map': 'choose from the list',
    'assist.files.title': 'Files to upload',
    'assist.files.row': '{kind}: {name}',
    'assist.files.facts': '{format} · {width} × {height} px · {size} of {max} allowed',
    'assist.files.download': 'Download',
    'assist.files.preview': 'Preview',
    'assist.files.hint': 'Downloads are logged. Delete the files from your computer after filing.',
    'assist.files.fails': "Does not meet the portal's limits: {reason}",
    'assist.error': 'The form sheet could not be built. Nothing is wrong with the application. Try again, or tell the admin.',
    'assist.empty': 'No official field list for this country yet.',
    'assist.hidden': 'The form sheet is hidden after filing.',
    'assist.show': 'Show the sheet',
    'report.button': 'Report form changed',
    'report.title': 'Report a change in the official form',
    'report.page': 'Portal page',
    'report.page.whole': 'Whole form or a new page',
    'report.kind': 'What changed',
    'report.kind.new': 'A new field or question',
    'report.kind.gone': 'A field is gone',
    'report.kind.renamed': 'A field is named differently',
    'report.kind.format': 'Different options or format',
    'report.kind.step': 'A new step (for example a code or a declaration)',
    'report.kind.other': 'Something else',
    'report.what': 'What you saw',
    'report.what.hint': 'Describe the form, not the traveler. Never include passport details.',
    'report.canFinish': 'Can you finish this filing by hand?',
    'report.yes': 'Yes',
    'report.no': 'No',
    'report.notice': 'This tells the admin. It does not pause the country and does not change this application.',
    'report.send': 'Send report',
    'report.sent': 'Report sent. Thank you.',
    'report.open': '{name} · {date}: {summary}',
    // 11.7 Record decision
    'rd.title': "Record the government's decision",
    'rd.context': '{name} · {product} · order {orderNo}',
    'rd.decision': 'Decision',
    'rd.approved': 'Approved',
    'rd.refused': 'Refused',
    'rd.choose': 'Choose Approved or Refused.',
    'rd.reference': 'Government reference',
    'rd.reference.required': 'Enter the government reference.',
    'rd.date': 'Decision date',
    'rd.date.required': 'Enter the date of the decision.',
    'rd.date.future': 'The decision date cannot be in the future.',
    'rd.date.range': 'The decision date must be between the payment date and today.',
    'rd.date.early': 'The decision date cannot be before the filing date, {date}.',
    'rd.file.approved': 'The eVisa file from the portal',
    'rd.file.refused': 'The refusal notice from the portal',
    'rd.file.refused.hint': 'If the portal gives no file, save the refusal page as a PDF and upload that.',
    'rd.file.choose': 'Choose file',
    'rd.file.replace': 'Replace file',
    'rd.file.required': "Upload the government's file.",
    'rd.file.type': 'Use a PDF, JPEG or PNG file.',
    'rd.file.size': 'The file is larger than 10 MB.',
    'rd.file.uploading': 'Storing the file',
    'rd.file.stored': 'Stored exactly as downloaded from the portal · SHA-256 {hash}…',
    'rd.file.mismatch': 'The stored file does not match the file you chose. Nothing was recorded. Upload it again.',
    'rd.file.failed': 'The file could not be stored. Check your connection and upload it again.',
    'rd.reason': 'Reason given by the government',
    'rd.reason.placeholder': 'Copy the wording from the portal',
    'rd.reason.hint': "The traveler reads this after signing in. Use the government's words.",
    'rd.reason.required': 'Enter the reason the government gave.',
    'rd.notice.approved': "Saving sets the status to **Approved** and emails the traveler a link to sign in and download the government's file, unchanged.",
    'rd.notice.refused': 'Saving sets the status to **Rejected** and emails the traveler that a decision is ready. After signing in they see the reason and their next steps. Refunds follow the refund policy.',
    'rd.confirm.title': 'Check before you save',
    'rd.confirm.openFile': 'Open the stored file',
    'rd.confirm.check': "I opened the file and it is the government's decision for {name}.",
    'rd.confirm.openFirst': 'Open the stored file first.',
    'rd.confirm.warning': 'A recorded decision cannot be edited or removed.',
    'rd.submit.approved': 'Record approval',
    'rd.submit.refused': 'Record refusal',
    'rd.done': 'Decision recorded: {outcome}.',
    'rd.next': 'Record the decision for {name}',
    'rd.already': 'A decision is already recorded for this traveler.',
    'rd.notSubmitted': 'Not recorded. This application is not in Submitted.',
    'rd.failed': 'Not recorded. Nothing was changed.',
    // 11.8 Countries and refunds
    'countries.title': 'Countries',
    'countries.intro': 'Countries are configured in files and change with a release. Only the Live or Draft switch changes here.',
    'countries.col.country': 'Country',
    'countries.col.state': 'State',
    'countries.col.version': 'Config version',
    'countries.col.filing': 'Filing',
    'countries.col.govFee': 'Government fee',
    'countries.col.serviceFee': 'Service fee',
    'countries.col.fields': 'Field list',
    'countries.col.terms': 'Portal terms',
    'countries.col.switch': 'Switch',
    'countries.live': 'Live',
    'countries.draft': 'Draft',
    'countries.comingSoon': 'Coming soon',
    'countries.filing.family': 'Family filing',
    'countries.filing.group': 'Group filing, up to {n}',
    'countries.filing.person': 'One filing per traveler',
    'countries.fee.perTraveler': '{nat}: {amount} per traveler',
    'countries.fee.perFiling': '{nat}: {amount} per filing',
    'countries.fee.none': '{nat}: none',
    'countries.fee.checked': 'checked {date}',
    'countries.placeholder': 'placeholder',
    'countries.fields.ok': 'Confirmed {date}',
    'countries.fields.no': 'Not confirmed by a real filing',
    'countries.terms.ok': 'Read {date}',
    'countries.terms.no': 'Not read',
    'countries.toDraft': 'Switch to Draft',
    'countries.toLive': 'Switch to Live',
    'countries.cannotLive': 'Cannot go Live: {reason}',
    'countries.confirm.draft.title': 'Switch {country} to Draft?',
    'countries.confirm.draft.body': 'New orders for {country} stop at once. The {n} open orders continue and can still be filed.',
    'countries.confirm.live.title': 'Switch {country} to Live?',
    'countries.confirm.live.body': 'Travelers can order {country} as soon as you confirm.',
    'countries.switched': '{country} is now {state}.',
    'countries.reports.title': 'Form changes reported for {country}',
    'countries.reports.handled': 'Mark as handled',
    'countries.detail.steps': 'Portal steps',
    'countries.detail.fields': 'Fields and where they go on the official form',
    'refund.title': 'Record a refund · {orderNo}',
    'refund.notice': "This form records a refund you already made in the payment gateway's dashboard. It does not move money.",
    'refund.paid.title': 'Paid on this order',
    'refund.col.traveler': 'Traveler',
    'refund.col.line': 'Fee line',
    'refund.col.paid': 'Paid',
    'refund.col.refunded': 'Already refunded',
    'refund.col.left': 'Left',
    'refund.line.gov': 'Government fee',
    'refund.line.service': 'Service fee',
    'refund.traveler': 'Traveler',
    'refund.amount': 'Amount (ILS)',
    'refund.reason': 'Reason',
    'refund.note': 'Note',
    'refund.gatewayRef': 'Gateway refund reference',
    'refund.date': 'Refunded on',
    'refund.reason.refused': 'Government refused the application',
    'refund.reason.ourError': 'Our error',
    'refund.reason.cancelled': 'Traveler cancelled before filing',
    'refund.reason.duplicate': 'Paid twice',
    'refund.reason.feeChanged': 'Government fee changed',
    'refund.reason.other': 'Other',
    'refund.review': 'Review',
    'refund.confirm.title': 'Record this refund?',
    'refund.confirm.body': '{name} · {line} · {amount} · {reason} · gateway reference {ref}. This adds a permanent record.',
    'refund.submit': 'Record refund',
    'refund.done': 'Refund recorded.',
    'refund.another': 'Record another for this order',
    'refund.tooMuch': 'Only {left} is left on this line.',
    'refund.duplicate': 'This gateway reference is already recorded on this order.',
    'refund.unpaid': 'This order has no payment to refund.',
    // ---- Added by the build (not in the design's table) ----
    'app.title': '{page} · Back office',
    'app.notGovernment': 'Private agency tool. Not a government site.',
    'nav.label': 'Back office',
    'nav.account': '{name} · {role}',
    'error.notFound.body': 'Check the address, or go back to the queue.',
    'error.forbidden.body': 'Ask an admin if you need this done.',
    'error.forbidden.back': 'Back to applications',
    'error.stepUp.required': 'Confirm it is you first: this action needs a fresh authenticator code.',
    'error.field.required': 'Fill this in.',
    'signIn.brandLine': 'Discovery Visas · Back office',
    'signIn.toSignIn': 'Back to sign in',
    'code.locked': 'Too many wrong codes. Try again in 15 minutes.',
    'code.expired': 'That took too long. Sign in again.',
    'invite.confirm': 'Type the password again',
    'password.mismatch': 'The two passwords are not the same.',
    'password.new': 'New password',
    'password.current': 'Current password',
    'password.wrong': 'The current password is not right.',
    'password.changed': 'Password changed.',
    'enrol.manual': 'Cannot scan? Type this key into the app.',
    'enrol.qrAlt': 'QR code for your authenticator app',
    'enrol.codes.mustConfirm': 'Tick the box to confirm you saved the codes.',
    'enrol.codes.copied': 'Codes copied.',
    'enrol.restart': 'Sign in again to set up your authenticator.',
    'forgot.body': 'Type your staff email. If it matches an account, we send a link to choose a new password.',
    'account.signedInAs': 'Signed in as {email}',
    'account.codes.title': 'Recovery codes',
    'account.codes.new.body': 'Making new codes cancels the old ones. Type your password to confirm.',
    'account.codes.shown': 'Your new recovery codes. They are shown only now.',
    'account.saved': 'Saved.',
    'account.shortcuts.on': 'On',
    'account.shortcuts.off': 'Off',
    'account.save': 'Save',
    'stepUp.submit': 'Confirm',
    'stepUp.done': 'Confirmed. Try the action again.',
    'queue.search.submit': 'Search',
    'queue.table.label': 'Applications, grouped by order',
    'queue.filter.apply': 'Apply',
    'queue.tiles.label': 'Workload',
    'queue.showing.search': 'Search results for "{q}"',
    'queue.noName': 'Name not given yet',
    'queue.sort.fileBy': 'Sort by filing deadline',
    'detail.order.label': 'Order {orderNo}',
    'detail.noName': 'Traveler {n}',
    'detail.entries.single': 'single entry',
    'detail.entries.double': 'double entry',
    'detail.entries.multiple': 'multiple entry',
    'filing.unpaid': 'Not paid',
    'filing.decision.line': '{outcome} · reference {reference} · decided {date}',
    'filing.decision.by': 'Recorded by {name}',
    'filing.notFiledYet': 'Not filed yet',
    'filing.assigned.done': 'Order {orderNo} is assigned to {name}.',
    'filing.released.done': 'Order {orderNo} is unassigned.',
    'ready.done': '{name} is ready to submit.',
    'ready.refused.other': 'Not marked ready. Run the checks again, then try once more.',
    'details.trip.note': 'The same for every traveler on this order.',
    'details.noChecks': 'Checks have not run for this application.',
    'details.checks.done': 'Checks ran again.',
    'details.col.field': 'Field',
    'details.col.value': 'Value',
    'details.col.check': 'Check',
    'check.yes': 'Yes',
    'check.no': 'No',
    'check.pass': 'Passed',
    'check.fail': 'Failed',
    'check.rule': '{rule}',
    'check.general': 'Checks not tied to one field',
    'override.done': 'Check overridden.',
    'override.refused': 'This check cannot be overridden. Run the checks again and look at the newest result.',
    'override.context': '{name} · {field}',
    'docs.none': 'No documents for this traveler.',
    'docs.facts': '{format} · {size}',
    'docs.kind.govFeeReceipt': 'Government fee receipt',
    'docs.kind.other': 'Document',
    'docs.expected': 'Expected by the country: {label}',
    'docs.optional': 'Optional. The traveler has not uploaded this.',
    'docs.notToGovernment': 'Kept for checking. Not uploaded to the portal.',
    'viewer.title': '{kind} · {name}',
    'viewer.loading': 'Opening the document',
    'viewer.pdf': 'Document preview',
    'viewer.image': 'Document image',
    'activity.empty': 'The activity log could not be shown.',
    'activity.access.assist': 'Form sheet opened by {name}',
    'activity.access.portalUpload': 'Portal file downloaded by {name}',
    'activity.access.decisionDownload': 'Decision file downloaded',
    'activity.access.passportSearch': 'Found by a passport-number search by {name}',
    'activity.answersSaved': 'Details changed: {fields}',
    'activity.documentAdded': 'Document stored: {kind}',
    'activity.consents': 'Statements accepted',
    'activity.statusChange': 'Status changed: {from} to {to}',
    'activity.priceFrozen': 'Price confirmed before payment',
    'activity.orderCreated': 'Order started',
    'activity.staffCreated': 'Staff account created',
    'activity.countryState': 'Country switched',
    'activity.reportResolved': 'Form report marked as handled',
    'activity.unknown': 'Recorded: {action}',
    'activity.by': '{name} · {instant}',
    'activity.fields': 'Fields: {fields}',
    'activity.someone': 'a staff member',
    'activity.traveler': 'Traveler',
    'ri.items.none': 'No failed checks.',
    'ri.preview.subject': 'Subject',
    'ri.preview.note': 'The email names what to fix. Your message is shown only after the traveler signs in.',
    'ri.refused.open': 'A request is already open for this traveler.',
    'ri.open.items': 'Asked for: {items}',
    'ri.open.message': 'Message',
    'ri.unavailable': 'Request info is available while the application is Draft or Ready to submit.',
    'sub.locked.traveler': '{name}: {status}',
    'sub.locked.open': 'Open details',
    'sub.readOnly': 'This filing is submitted. The checklist is read-only.',
    'sub.step.done': 'Step saved.',
    'sub.step.undone': 'Tick removed.',
    'sub.step.help.fill': 'Copy the values from the sheet into the portal.',
    'sub.step.help.upload': 'Upload the files listed under "Files to upload".',
    'sub.step.help.navigate': 'Do this on the portal, then tick it here.',
    'sub.step.toSheet': 'Show in the sheet',
    'sub.step.tickButton': 'Save tick',
    'sub.step.blocked.payment': 'Record the payment in the form below. It ticks this step.',
    'sub.missing.reference': 'Government reference',
    'sub.missing.fee': 'Government fee payment',
    'sub.missing.ready': '{name} ready to submit',
    'sub.filings.label': 'Filings on this order',
    'sub.filing.state.locked': 'Locked',
    'sub.filing.state.open': 'Open',
    'sub.filing.state.filed': 'Filed',
    'sub.noFiling': 'This order has no filing yet. Filings are created when the order is paid.',
    'sub.decisions.title': 'Decisions',
    'sub.assist.heading': 'Assist panel',
    'sub.close': 'Close this window',
    'ref.saved': 'Reference saved.',
    'ref.isPassport': 'That is a passport number, not a government reference. Paste the reference from the portal.',
    'ref.waiting': 'Available after the final submit step is ticked.',
    'ref.value': 'Saved reference',
    'fee.saved': 'Payment saved.',
    'fee.cardNumber': 'Use the card label only. Never type a card number.',
    'fee.amount.invalid': 'Enter the amount as a number, for example 25.00.',
    'fee.tick.required': 'Tick the box to confirm you paid on the portal yourself.',
    'fee.note.required': 'Add a note: the amount or currency differs from what was due.',
    'fee.more': 'more',
    'fee.less': 'less',
    'fee.recorded': 'Recorded payments',
    'assist.page.label': 'Portal pages',
    'assist.again': 'The portal asks for this again',
    'assist.problem': 'Our value does not fit the portal format. Do not guess.',
    'assist.warnings': 'Notes about this sheet',
    'assist.files.none': 'The portal asks for no files.',
    'assist.files.missing': 'Missing. Ask the traveler for it.',
    'assist.files.max': 'up to {max}',
    'assist.files.photo': '{width} × {height} px, {background}',
    'assist.mailbox': 'Use this mailbox on the portal, never the traveler’s own email.',
    'assist.mailbox.pending': 'The agency mailbox is not decided yet (plan decision 3). This address is a placeholder from the settings.',
    'assist.lead': 'Lead traveler: {name}',
    'assist.trip': 'Trip details',
    'assist.reports.title': 'Open reports about this form',
    'assist.value.label': 'Value for {field}',
    'report.refused.length': 'Describe what you saw in 10 to 1000 characters.',
    'report.kind.required': 'Choose what changed.',
    'report.canFinish.required': 'Answer yes or no.',
    'rd.file.empty': 'The file is empty.',
    'rd.file.name': '{name} · {size}',
    'rd.reference.isPassport': 'That is a passport number, not a government reference.',
    'rd.reason.none': 'The government’s reason is not typed here in this release. The traveler reads it in the refusal notice you upload.',
    'rd.kv.traveler': 'Traveler',
    'rd.kv.order': 'Order',
    'rd.kv.file': 'File',
    'rd.kv.reason': 'Reason',
    'rd.opened': 'File opened.',
    'countries.table.label': 'Countries',
    'countries.products': 'Products: {names}',
    'countries.service.perTraveler': '{amount} per traveler',
    'countries.service.perOrder': '{amount} per order',
    'countries.refused': 'Not switched. {reason}',
    'countries.state.error': 'The Live or Draft state could not be read.',
    'countries.reports.resolved': 'Report marked as handled.',
    'countries.reports.finish.yes': 'filing can be finished by hand',
    'countries.reports.finish.no': 'filing cannot be finished by hand',
    'countries.detail.product': 'Products',
    'countries.detail.fees': 'Fees',
    'countries.detail.fees.gov': 'Government fee (paid to the government)',
    'countries.detail.fees.service': 'Service fee (ours)',
    'countries.detail.timing': 'Timing',
    'countries.detail.portal': 'Portal',
    'countries.detail.documents': 'Documents',
    'countries.detail.declarations': 'Declarations',
    'countries.detail.templates': 'Request-info templates',
    'countries.detail.officialLink': 'Official link',
    'countries.detail.needsMailbox': 'Emails a link or code',
    'countries.detail.noTravelerData': 'This page shows configuration only. It holds no traveler data.',
    'countries.detail.comingSoon': 'This country is not offered yet. There is no form and no price.',
    'countries.field.key': 'Key',
    'countries.field.label': 'Label',
    'countries.field.required': 'Required',
    'countries.field.sensitive': 'Sensitive',
    'countries.field.page': 'Official page',
    'countries.field.name': 'Official name',
    'countries.field.transform': 'Format',
    'countries.timing.earliest': 'Earliest filing',
    'countries.timing.latest': 'Last safe filing',
    'countries.timing.daysBefore': '{n} days before arrival',
    'countries.timing.promise': 'Our filing promise',
    'countries.timing.hours': '{n} working hours after payment',
    'countries.timing.decision': 'Typical decision time',
    'countries.timing.days': '{n} days',
    'countries.decl.service': 'Ours',
    'countries.decl.government': 'Government',
    'countries.decl.version': 'version {n}',
    'refund.recorded.title': 'Refunds already recorded',
    'refund.recorded.none': 'No refunds recorded.',
    'refund.table.label': 'Fee lines paid on this order',
    'refund.line': 'Fee line',
    'refund.note.required': 'Add a note for "Other".',
    'refund.gatewayRef.required': 'Enter the refund reference from the gateway.',
    'refund.amount.invalid': 'Enter an amount above zero, for example 99.00.',
    'refund.date.future': 'The refund date cannot be in the future.',
    'refund.original': 'originally {amount}',
    'refund.traveler.n': 'Traveler {n}: {name}',
    'check.mrzUnreadable': 'Scan not read. Typed by traveler',
    'check.ok': 'Allowed value',
    'check.required': 'Required and empty',
    'check.validUntil': 'Valid long enough (needed until {date})',
    'check.expiresTooSoon': 'Expires too soon: must be valid until {date}',
    'check.exitMissing': 'Exit date missing: validity not checked',
    'check.window.open': 'Inside the filing window',
    'check.window.early': 'Too early to file: opens {date}',
    'check.window.late': 'Past the last safe filing day, {date}',
    'check.ruleFailed': 'Not allowed ({rule})',
    'check.result.fail': 'Failed',
    'activity.paid.short': 'government fee {gov}, service fee {service}',
    'activity.checks.short': 'Checks run: {results} results, {failed} failed',
    'docs.open.name': 'Open {kind}',
    'docs.superseded': 'Replaced by a newer upload',
    'detail.done.label': 'Done',
    'filing.assignMe.done': 'The order is assigned to you.',
    'filing.reference.none': 'No reference yet',
    'stepUp.code': 'Authenticator code',
    'sub.tab.steps': '{done} of {total}',
    'sub.reference.saved': 'Reference: {reference}',
    'sub.step.tick.required': 'Tick the box to confirm you did this yourself.',
    'sub.decision.open': 'Record decision for {name}',
    'sub.popout.title': 'Form sheet · order {orderNo}',
    'sub.popout.back': 'Back to the application',
    'assist.download.name': 'Download {name}',
    'assist.download.failed': 'The file could not be prepared. Try again.',
    'assist.option': 'Pick: {option}',
    'rd.stored.none': 'No file stored yet.',
    'rd.step.store': 'Store file and continue',
    'rd.back': 'Back',
    'refund.step.note': 'A refund above {threshold} needs a fresh authenticator code.',
    'countries.open': 'Open {country}',
    'countries.orders.open': '{n} open orders',
    'ri.preview.show': 'Show preview',
    'ri.preview.text': 'Email text',
    'ri.field.name': '{label}'
};
function t(key, params) {
    const text = en[key];
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (whole, name)=>name in params ? String(params[name]) : whole);
}
function tn(base, n, params) {
    const key = `${base}.${n === 1 ? 'one' : 'other'}`;
    return t(key, {
        n,
        ...params
    });
}
function boldParts(text) {
    const m = /^(.*?)\*\*(.+?)\*\*(.*)$/s.exec(text);
    return m ? [
        m[1] ?? '',
        m[2] ?? '',
        m[3] ?? ''
    ] : [
        text,
        '',
        ''
    ];
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_backoffice_0efkutumqik6i._.js.map