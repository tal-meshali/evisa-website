module.exports = [
"[project]/apps/backoffice/.next-internal/server/app/(app)/orders/[orderNo]/[applicationId]/page/actions.js { ACTIONS_MODULE0 => \"[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)\", ACTIONS_MODULE1 => \"[project]/apps/backoffice/app/(app)/orders/actions.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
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
    "6005cef41ecce7d3d5bf2761b08d7fbf23e9cd44ef",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveReferenceAction"],
    "6032c50f3b3d41d73fcd525cf08c64376814235d29",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["confirmEnrolmentAction"],
    "6042aa0b66ec94ec10dc3cfd779308fe39fb0a92fb",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["markSubmittedAction"],
    "604d04fcd0285ca0d2dddcec4a46e00c966f1505f6",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["previewInfoAction"],
    "60526407b6ba5599fc950263eb43684eb2748a7de5",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["overrideAction"],
    "6057c36e942ce1424cea76cb06172ef852d9e2a6b5",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["newRecoveryCodesAction"],
    "605f691642d5cfe0bbf95eef60250b5c3e800f9ffc",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setPasswordAction"],
    "6065827656ddd6e61a690ec3e06ece67093af02271",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["verifyRecoveryAction"],
    "6067953e57fffbbbd339e0962d254bb94f47bdcf1f",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["switchCountryAction"],
    "6067b5adc4ec3bbfd233798b3b1ca846a32add760e",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requestInfoAction"],
    "6072c85e87484affd6697327b4a47bbfef1d88536e",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["finishEnrolmentAction"],
    "6086652ab393f021ab23cdeb233f14705355b1c2ea",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["recordDecisionAction"],
    "6087050c0f24dc2f54d4bb81bf386eccfa452496bd",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runChecksAction"],
    "608d50b953fb6c068065368ea980f2c41472a97ca1",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["openDocumentAction"],
    "608dd8277ccbe55c9030c978e1da6bc67bb3c1ae6f",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["resolveReportAction"],
    "609911e735955b99fb345be4a28e8b02c3d124f7c6",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["storeDecisionFileAction"],
    "60a1fd4532abbb63ecd071f357660a42ca57d45863",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["reportFormAction"],
    "60c6519ed918b4bfc3050e04401f78b8677e6ab7bc",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["stepUpAction"],
    "60c6e120649a06fea0962e43d95ea23e39b401e676",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["markReadyAction"],
    "60ca68508556b4e2487e951b3db245754620bf2155",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["assignAction"],
    "60cd629d31302f47ad1be8c17f28f19fbec5581e12",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["refundAction"],
    "60e17638f19d7c08a4738d8d588ba5c42c7509ebd8",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["tickStepAction"],
    "60e4bd03cc87d474d593e50c8135d356e078b00925",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["savePaymentAction"],
    "60ec5557dce7964a978903508c3341c6f0527ae568",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["signInAction"],
    "60fb1bdcd493453df7278592e9b95c8933d2fe7b1c",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["forgotPasswordAction"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f2e$next$2d$internal$2f$server$2f$app$2f28$app$292f$orders$2f5b$orderNo$5d2f5b$applicationId$5d2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29222c$__ACTIONS_MODULE1__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/apps/backoffice/.next-internal/server/app/(app)/orders/[orderNo]/[applicationId]/page/actions.js { ACTIONS_MODULE0 => "[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)", ACTIONS_MODULE1 => "[project]/apps/backoffice/app/(app)/orders/actions.ts [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(app)/orders/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f2e$next$2d$internal$2f$server$2f$app$2f28$app$292f$orders$2f5b$orderNo$5d2f5b$applicationId$5d2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29222c$__ACTIONS_MODULE1__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f2e$next$2d$internal$2f$server$2f$app$2f28$app$292f$orders$2f5b$orderNo$5d2f5b$applicationId$5d2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29222c$__ACTIONS_MODULE1__$3d3e$__$225b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/.next-internal/server/app/(app)/orders/[orderNo]/[applicationId]/page/actions.js { ACTIONS_MODULE0 => \"[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)\", ACTIONS_MODULE1 => \"[project]/apps/backoffice/app/(app)/orders/actions.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(auth)/actions.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/app/(app)/orders/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$auth$292f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$app$2f28$app$292f$orders$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
;
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/app/(app)/orders/actions.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/* __next_internal_action_entry_do_not_use__ [{"6005cef41ecce7d3d5bf2761b08d7fbf23e9cd44ef":{"name":"saveReferenceAction"},"6042aa0b66ec94ec10dc3cfd779308fe39fb0a92fb":{"name":"markSubmittedAction"},"604d04fcd0285ca0d2dddcec4a46e00c966f1505f6":{"name":"previewInfoAction"},"60526407b6ba5599fc950263eb43684eb2748a7de5":{"name":"overrideAction"},"6067953e57fffbbbd339e0962d254bb94f47bdcf1f":{"name":"switchCountryAction"},"6067b5adc4ec3bbfd233798b3b1ca846a32add760e":{"name":"requestInfoAction"},"6086652ab393f021ab23cdeb233f14705355b1c2ea":{"name":"recordDecisionAction"},"6087050c0f24dc2f54d4bb81bf386eccfa452496bd":{"name":"runChecksAction"},"608d50b953fb6c068065368ea980f2c41472a97ca1":{"name":"openDocumentAction"},"608dd8277ccbe55c9030c978e1da6bc67bb3c1ae6f":{"name":"resolveReportAction"},"609911e735955b99fb345be4a28e8b02c3d124f7c6":{"name":"storeDecisionFileAction"},"60a1fd4532abbb63ecd071f357660a42ca57d45863":{"name":"reportFormAction"},"60c6e120649a06fea0962e43d95ea23e39b401e676":{"name":"markReadyAction"},"60ca68508556b4e2487e951b3db245754620bf2155":{"name":"assignAction"},"60cd629d31302f47ad1be8c17f28f19fbec5581e12":{"name":"refundAction"},"60e17638f19d7c08a4738d8d588ba5c42c7509ebd8":{"name":"tickStepAction"},"60e4bd03cc87d474d593e50c8135d356e078b00925":{"name":"savePaymentAction"}},"apps/backoffice/app/(app)/orders/actions.ts",""] */ __turbopack_context__.s([
    "assignAction",
    ()=>assignAction,
    "markReadyAction",
    ()=>markReadyAction,
    "markSubmittedAction",
    ()=>markSubmittedAction,
    "openDocumentAction",
    ()=>openDocumentAction,
    "overrideAction",
    ()=>overrideAction,
    "previewInfoAction",
    ()=>previewInfoAction,
    "recordDecisionAction",
    ()=>recordDecisionAction,
    "refundAction",
    ()=>refundAction,
    "reportFormAction",
    ()=>reportFormAction,
    "requestInfoAction",
    ()=>requestInfoAction,
    "resolveReportAction",
    ()=>resolveReportAction,
    "runChecksAction",
    ()=>runChecksAction,
    "savePaymentAction",
    ()=>savePaymentAction,
    "saveReferenceAction",
    ()=>saveReferenceAction,
    "storeDecisionFileAction",
    ()=>storeDecisionFileAction,
    "switchCountryAction",
    ()=>switchCountryAction,
    "tickStepAction",
    ()=>tickStepAction
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
/**
 * Server actions of the detail, submission, decision and refund screens. Each one starts with
 * `requireStaff()`, validates its input, calls one service function through `lib/services.ts`, and turns a
 * refusal into the sentence the agent reads. No passport value is logged or put in a URL here.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/cache.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/emails/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$render$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/emails/src/render.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/packages/core/src/index.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/packages/core/src/policy.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/countries.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/env.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/mapping.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$paths$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/paths.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/refusals.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/services.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/apps/backoffice/lib/session.ts [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/messages/en.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.4.6_@playwright+test@1.65.1_@types+node@22.20.7_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
;
const at = ()=>Date.now();
const fail = (error, extra = {})=>({
        error,
        at: at(),
        ...extra
    });
const fieldFail = (fieldErrors)=>({
        fieldErrors,
        at: at()
    });
const str = (d, k)=>String(d.get(k) ?? '').trim();
function place(d) {
    const orderNo = str(d, 'orderNo');
    const applicationId = str(d, 'applicationId');
    return __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$paths$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ORDER_NO"].test(orderNo) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(applicationId) ? {
        orderNo,
        applicationId
    } : null;
}
const go = (p, tab, extra = {})=>{
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])(`/orders/${p.orderNo}`, 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$paths$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["detailHref"])(p.orderNo, p.applicationId, tab, extra));
};
/** Submission forms also live in the pop-out window (`/filings/[id]/assist`); they return to where they came from. */ const goFiling = (p, d, filingId, done)=>{
    if (str(d, 'popout') === '1' && (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(filingId)) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])(`/filings/${filingId}/assist`);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])(`/orders/${p.orderNo}`, 'layout');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/filings/${filingId}/assist?done=${done}`);
    }
    return go(p, 'submission', {
        done,
        filing: filingId
    });
};
const needAdmin = (s)=>s.staff.role !== 'admin' ? fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.forbidden.title')) : !s.mfaFresh ? fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.stepUp.required'), {
        stepUp: true
    }) : null;
const stepUpIfAsked = (code)=>code === 'mfa_required' ? {
        stepUp: true
    } : code === 'conflict' || code === 'version_conflict' || code === 'filing_submitted' ? {
        conflict: true
    } : {};
async function assignAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const orderId = str(d, 'orderId');
    const to = str(d, 'to');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(orderId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const toStaffId = to === 'me' ? s.actor.id : to === 'none' ? null : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(to) ? to : undefined;
    if (toStaffId === undefined) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["assignToStaff"])(s.actor, {
        orderId,
        toStaffId,
        onlyIfUnassigned: to === 'me' && str(d, 'take') !== '1'
    });
    if (!r.ok) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), stepUpIfAsked(r.code));
    return go(p, (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$paths$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isTab"])(str(d, 'tab')) ? str(d, 'tab') : 'details', {
        done: toStaffId ? 'assigned' : 'released'
    });
}
async function runChecksAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    if (!p) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["rerunChecks"])(s.actor, p.applicationId);
    if (!r.ok) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), stepUpIfAsked(r.code));
    return go(p, 'details', {
        done: 'checks'
    });
}
async function overrideAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const checkResultId = str(d, 'checkResultId');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(checkResultId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const no = needAdmin(s);
    if (no) return no;
    const reason = str(d, 'reason');
    if (reason.length < 10 || reason.length > 500) return fieldFail({
        reason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('override.reason.short')
    });
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["overrideFailedCheck"])(s.actor, {
        checkResultId,
        reason
    });
    if (!r.ok) return r.code === 'sensitive_data_in_text' ? fieldFail({
        reason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.passportData.internal')
    }) : fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), stepUpIfAsked(r.code));
    return go(p, 'details', {
        done: 'override'
    });
}
async function markReadyAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    if (!p) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["markApplicationReady"])(s.actor, p.applicationId);
    if (!r.ok) return fail(r.code === 'mfa_required' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["readyRefusal"])(r), stepUpIfAsked(r.code));
    return go(p, 'details', {
        done: 'ready'
    });
}
async function openDocumentAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const documentId = str(d, 'documentId');
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(documentId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('viewer.error'));
    const download = str(d, 'purpose') === 'portal';
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["documentLink"])(s.actor, {
        documentId,
        purpose: download ? 'portal_upload' : 'document_open'
    });
    if (!r.ok) return fail(r.code === 'mfa_required' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(download ? 'assist.download.failed' : 'viewer.error'), stepUpIfAsked(r.code));
    const u = new URL(r.value.url);
    let path = `/files${u.search}`;
    if (download) {
        // The neutral name is rebuilt here from validated parts; the browser cannot choose it.
        const orderNo = str(d, 'orderNo');
        const kind = str(d, 'kind');
        const n = Number.parseInt(str(d, 'n'), 10);
        if (__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$paths$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ORDER_NO"].test(orderNo) && /^[A-Za-z]{1,30}$/.test(kind) && n > 0 && n < 100) path += `&name=${encodeURIComponent((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["neutralFileName"])(orderNo, kind, n, r.value.mime))}`;
    }
    return {
        at: at(),
        data: {
            url: path,
            mime: r.value.mime
        }
    };
}
// ---------------------------------------------------------------- request info
function infoDraft(d) {
    const items = d.getAll('item').map(String).map((v)=>{
        const [type, ...rest] = v.split(':');
        return {
            type: type === 'document' ? 'document' : 'field',
            key: rest.join(':')
        };
    }).filter((i)=>/^[A-Za-z][A-Za-z0-9.]{0,80}$/.test(i.key));
    return {
        items,
        message: str(d, 'message'),
        templateKey: str(d, 'templateKey') || undefined
    };
}
function infoProblems(draft) {
    const errors = {};
    if (draft.items.length === 0) errors.item = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.items.required');
    if (draft.message.length < 20) errors.message = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.message.short');
    else if (draft.message.length > 1000) errors.message = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.message.long');
    return Object.keys(errors).length ? fieldFail(errors) : null;
}
async function previewInfoAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    if (!p) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const draft = infoDraft(d);
    const bad = infoProblems(draft);
    if (bad) return bad;
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["infoRequestPreview"])(s.actor, {
        applicationId: p.applicationId,
        ...draft
    });
    if (!r.ok) return r.code === 'sensitive_data_in_text' ? {
        ...fieldFail({
            message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.passportData')
        }),
        data: {
            blocked: true
        }
    } : fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.preview.failed'), stepUpIfAsked(r.code));
    // The overview carries names and statuses only, so a preview writes no access-log row.
    const ov = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderOverview"])(s.actor, p.orderNo);
    if (!ov.ok) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.preview.failed'));
    const position = ov.value.travelers.find((x)=>x.applicationId === p.applicationId)?.position ?? 0;
    const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["orderConfig"])(ov.value.countryCode, ov.value.configVersion);
    if (!config) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.preview.failed'));
    try {
        const labels = [
            ...new Set([
                ...config.fields.map((f)=>f.label.en),
                ...config.documents.map((x)=>x.label.en)
            ])
        ];
        const email = (0, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$emails$2f$src$2f$render$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["renderEmail"])('action_needed', {
            orderPublicNo: p.orderNo,
            destinationName: config.content.name.en,
            items: r.value.items.map((i)=>({
                    travelerNo: position + 1,
                    fieldLabel: i.label
                })),
            fixUrl: `${__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].siteUrl.replace(/\/$/, '')}/trips/${p.orderNo}/fix`
        }, __TURBOPACK__imported__module__$5b$project$5d2f$packages$2f$core$2f$src$2f$policy$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["POLICY"].brand, {
            allowedOrigins: [
                new URL(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].siteUrl).origin
            ],
            destinationNames: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$countries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["allCountries"])().map((c)=>c.content.name.en),
            fieldLabels: labels
        });
        return {
            at: at(),
            data: {
                subject: email.subject,
                text: email.text,
                labels: r.value.labels,
                message: r.value.message
            }
        };
    } catch  {
        // The email package refuses anything that is not on its allow-lists; the request can still be sent.
        return {
            at: at(),
            data: {
                failed: true,
                labels: r.value.labels,
                message: r.value.message
            }
        };
    }
}
async function requestInfoAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    if (!p) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const draft = infoDraft(d);
    const bad = infoProblems(draft);
    if (bad) return bad;
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["sendInfoRequest"])(s.actor, {
        applicationId: p.applicationId,
        ...draft
    });
    if (!r.ok) {
        if (r.code === 'sensitive_data_in_text') return fieldFail({
            message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.passportData')
        });
        if (r.code === 'unknown_field' || r.code === 'unknown_document_kind' || r.code === 'invalid_input') return fieldFail({
            item: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.items.required')
        });
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r, 'error.passportData'), stepUpIfAsked(r.code));
    }
    return go(p, 'details', {
        done: 'requested'
    });
}
// ---------------------------------------------------------------- submission
async function namesOf(s, filingId) {
    const f = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["filingView"])(s.actor, filingId);
    if (!f.ok) return {
        nameOf: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler'),
        labelOf: (k)=>k
    };
    const names = new Map(f.value.travelers.map((x)=>[
            x.applicationId,
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["displayName"])(x.surname, x.givenNames)
        ]));
    const labels = new Map(f.value.steps.map((x)=>[
            x.stepKey,
            x.label
        ]));
    return {
        nameOf: (id)=>names.get(id) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler'),
        labelOf: (k)=>labels.get(k) ?? k,
        paymentStepKey: f.value.steps.find((x)=>x.kind === 'payment')?.stepKey
    };
}
async function tickStepAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const filingId = str(d, 'filingId');
    const stepKey = str(d, 'stepKey');
    const undo = str(d, 'undo') === '1';
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(filingId) || !/^[A-Za-z][A-Za-z0-9]{0,60}$/.test(stepKey)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('step.refused.other'));
    // A by-hand step is ticked with a first-person statement: the box must be ticked by the person.
    if (!undo && str(d, 'byHand') === '1' && str(d, 'statement') !== 'yes') return fieldFail({
        [`statement-${stepKey}`]: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.step.tick.required')
    });
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["tickStep"])(s.actor, {
        filingId,
        stepKey,
        undo
    });
    if (!r.ok) {
        const { nameOf } = r.code === 'not_ready' ? await namesOf(s, filingId) : {
            nameOf: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler')
        };
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["stepRefusal"])(r, nameOf), stepUpIfAsked(r.code));
    }
    return goFiling(p, d, filingId, undo ? 'unticked' : 'ticked');
}
async function saveReferenceAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const filingId = str(d, 'filingId');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(filingId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const reference = str(d, 'reference');
    if (!reference) return fieldFail({
        reference: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ref.required')
    });
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["saveReference"])(s.actor, {
        filingId,
        reference
    });
    if (!r.ok) return r.code === 'mfa_required' ? fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), {
        stepUp: true
    }) : fieldFail({
        reference: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["referenceRefusal"])(r)
    });
    return goFiling(p, d, filingId, 'reference');
}
async function savePaymentAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const filingId = str(d, 'filingId');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(filingId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const currency = str(d, 'currency').toUpperCase();
    const cardLabel = str(d, 'cardLabel');
    const note = str(d, 'note');
    const errors = {};
    if (!/^[A-Z]{3}$/.test(currency)) errors.currency = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required');
    const amountMinor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseAmount"])(str(d, 'amount'), /^[A-Z]{3}$/.test(currency) ? currency : 'USD');
    if (amountMinor === null) errors.amount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('fee.amount.invalid');
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$env$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ENV"].govFeeCardLabels.includes(cardLabel)) errors.cardLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required');
    if (str(d, 'statement') !== 'yes') errors.statement = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('fee.tick.required');
    const expected = Number.parseInt(str(d, 'expectedMinor'), 10);
    const expectedCurrency = str(d, 'expectedCurrency');
    if (amountMinor !== null && Number.isInteger(expected) && (amountMinor !== expected || currency !== expectedCurrency) && note.length < 3) errors.note = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('fee.note.required');
    if (Object.keys(errors).length) return fieldFail(errors);
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["saveGovFeePayment"])(s.actor, {
        filingId,
        amountMinor: amountMinor,
        currency,
        cardLabel,
        portalRef: str(d, 'portalRef') || undefined,
        note: note || undefined
    });
    if (!r.ok) {
        if (r.code === 'sensitive_data_in_text') return fieldFail({
            note: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.passportData.internal')
        });
        if (r.code === 'invalid_input') return fieldFail({
            [r.details.field === 'cardLabel' ? 'cardLabel' : 'amount']: r.details.field === 'cardLabel' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('fee.cardNumber') : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('fee.amount.invalid')
        });
        const { nameOf } = r.code === 'not_ready' ? await namesOf(s, filingId) : {
            nameOf: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler')
        };
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["stepRefusal"])(r, nameOf), stepUpIfAsked(r.code));
    }
    return goFiling(p, d, filingId, 'payment');
}
async function markSubmittedAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const filingId = str(d, 'filingId');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(filingId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.other'));
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["submitFiling"])(s.actor, filingId);
    if (!r.ok) {
        const ctx = await namesOf(s, filingId);
        const details = r.details.stepKey && !r.details.label ? {
            ...r.details,
            label: ctx.labelOf(String(r.details.stepKey))
        } : r.details;
        const view = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["submitRefusal"])({
            code: r.code,
            details
        }, ctx);
        return {
            error: view.message,
            at: at(),
            stepUp: view.target?.kind === 'stepUp',
            conflict: view.target?.kind === 'reload',
            data: {
                target: view.target ?? null,
                code: r.code
            }
        };
    }
    return goFiling(p, d, filingId, 'submitted');
}
async function reportFormAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const filingId = str(d, 'filingId');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(filingId)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const kind = str(d, 'kind');
    const description = str(d, 'description');
    const can = str(d, 'canFinish');
    const errors = {};
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isReportKind"])(kind)) errors.kind = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('report.kind.required');
    if (description.length < 10 || description.length > 1000) errors.description = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('report.refused.length');
    if (can !== 'yes' && can !== 'no') errors.canFinish = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('report.canFinish.required');
    if (Object.keys(errors).length || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isReportKind"])(kind)) return fieldFail(errors);
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["sendFormReport"])(s.actor, {
        filingId,
        portalPage: str(d, 'portalPage').slice(0, 120) || undefined,
        kind,
        description,
        canFinishByHand: can === 'yes'
    });
    if (!r.ok) return r.code === 'sensitive_data_in_text' ? fieldFail({
        description: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.passportData.internal')
    }) : fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), stepUpIfAsked(r.code));
    return goFiling(p, d, filingId, 'reported');
}
// ---------------------------------------------------------------- decision
const DECISION_MIMES = new Set([
    'application/pdf',
    'image/jpeg',
    'image/png'
]);
const MAX_DECISION_BYTES = 10 * 1024 * 1024;
async function storeDecisionFileAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    if (!p) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.failed'));
    const outcome = str(d, 'outcome');
    const reference = str(d, 'reference');
    const decisionDate = str(d, 'decisionDate');
    const file = d.get('file');
    const errors = {};
    if (outcome !== 'approved' && outcome !== 'rejected') errors.outcome = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.choose');
    if (!reference) errors.reference = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.reference.required');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(decisionDate)) errors.decisionDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.date.required');
    else if (decisionDate > (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["israelDate"])(new Date())) errors.decisionDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.date.future');
    if (!(file instanceof File) || file.size === 0) errors.file = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(file instanceof File && file.name ? 'rd.file.empty' : 'rd.file.required');
    else if (!DECISION_MIMES.has(file.type)) errors.file = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.file.type');
    else if (file.size > MAX_DECISION_BYTES) errors.file = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.file.size');
    if (Object.keys(errors).length || !(file instanceof File)) return fieldFail(errors);
    const content = new Uint8Array(await file.arrayBuffer());
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["storeStaffFile"])(s.actor, {
        applicationId: p.applicationId,
        kind: 'decision',
        mime: file.type,
        content
    });
    if (!r.ok) return r.code === 'mfa_required' ? fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), {
        stepUp: true
    }) : fieldFail({
        file: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(r.code === 'document_too_large' ? 'rd.file.size' : r.code === 'document_type_not_accepted' ? 'rd.file.type' : 'rd.file.failed')
    });
    const browserHash = str(d, 'sha256').toLowerCase();
    const ours = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])('sha256').update(content).digest('hex');
    if (!/^[0-9a-f]{64}$/.test(browserHash) || browserHash !== r.value.sha256 || ours !== r.value.sha256) return fieldFail({
        file: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.file.mismatch')
    });
    return {
        at: at(),
        data: {
            stored: true,
            documentId: r.value.documentId,
            sha256: r.value.sha256,
            bytes: r.value.bytes,
            outcome,
            reference,
            decisionDate
        }
    };
}
async function recordDecisionAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const p = place(d);
    const documentId = str(d, 'documentId');
    const outcome = str(d, 'outcome');
    if (!p || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(documentId) || outcome !== 'approved' && outcome !== 'rejected') return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.failed'));
    if (str(d, 'checked') !== 'yes') return fieldFail({
        checked: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.confirm.openFirst')
    });
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["saveDecision"])(s.actor, {
        applicationId: p.applicationId,
        outcome,
        reference: str(d, 'reference'),
        decisionDate: str(d, 'decisionDate'),
        documentId
    });
    if (!r.ok) return fail(r.code === 'mfa_required' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decisionRefusal"])(r).message, stepUpIfAsked(r.code));
    return go(p, 'submission', {
        done: outcome
    });
}
async function refundAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const orderNo = str(d, 'orderNo');
    if (!__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$paths$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ORDER_NO"].test(orderNo)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const no = needAdmin(s);
    if (no) return no;
    const o = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["orderOverview"])(s.actor, orderNo);
    if (!o.ok) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(o));
    const travelerRef = str(d, 'travelerRef');
    const line = str(d, 'line');
    const reason = str(d, 'reason');
    const note = str(d, 'note');
    const gatewayRef = str(d, 'gatewayRef');
    const refundedOn = str(d, 'refundedOn');
    const amountMinor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseAmount"])(str(d, 'amount'), 'ILS');
    const errors = {};
    if (!o.value.travelers.some((x)=>x.applicationId === travelerRef)) errors.travelerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required');
    if (line !== 'gov' && line !== 'service') errors.line = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required');
    if (amountMinor === null || amountMinor <= 0) errors.amount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.amount.invalid');
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isRefundReason"])(reason)) errors.reason = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required');
    else if (reason === 'other' && note.length < 3) errors.note = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.note.required');
    if (!gatewayRef) errors.gatewayRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.gatewayRef.required');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(refundedOn)) errors.refundedOn = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.field.required');
    else if (refundedOn > (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["israelDate"])(new Date())) errors.refundedOn = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.date.future');
    if (Object.keys(errors).length || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isRefundReason"])(reason) || line !== 'gov' && line !== 'service') return fieldFail(errors);
    if (str(d, 'confirmed') !== 'yes') return {
        at: at(),
        data: {
            confirm: true
        }
    };
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["saveRefund"])(s.actor, {
        orderId: o.value.orderId,
        travelerRef,
        line,
        amountMinor: amountMinor,
        reason,
        note: note || undefined,
        gatewayRef,
        refundedOn
    });
    if (!r.ok) {
        if (r.code === 'sensitive_data_in_text') return fieldFail({
            note: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.passportData.internal')
        });
        if (r.code === 'refund_exceeds_line') return fieldFail({
            amount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.tooMuch', {
                left: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["formatMoney"])(Number(r.details.refundableMinor ?? 0), 'ILS')
            })
        });
        if (r.code === 'conflict') return fieldFail({
            gatewayRef: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.duplicate')
        });
        return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), stepUpIfAsked(r.code));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])(`/orders/${orderNo}`, 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/orders/${orderNo}/refunds/new?done=1`);
}
async function switchCountryAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const no = needAdmin(s);
    if (no) return no;
    const countryCode = str(d, 'countryCode').toUpperCase();
    const state = str(d, 'state');
    if (!/^[A-Z]{2}$/.test(countryCode) || state !== 'live' && state !== 'draft') return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["switchCountry"])(s.actor, {
        countryCode,
        state
    });
    // The reason comes from `canGoLive` of the country config: configuration words, no traveler data.
    if (!r.ok) return fail(r.code === 'cannot_go_live' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('countries.cannotLive', {
        reason: String(r.details.reason ?? '')
    }) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('countries.refused', {
        reason: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r)
    }), stepUpIfAsked(r.code));
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/countries');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/countries?done=${state}&country=${countryCode}`);
}
async function resolveReportAction(_p, d) {
    const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["requireStaff"])();
    const no = needAdmin(s);
    if (no) return no;
    const id = str(d, 'formReportId');
    const code = str(d, 'countryCode').toUpperCase();
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$mapping$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isUuid"])(id) || !/^[A-Z]{2}$/.test(code)) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic'));
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$services$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["closeFormReport"])(s.actor, id);
    if (!r.ok) return fail((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$lib$2f$refusals$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["genericRefusal"])(r), stepUpIfAsked(r.code));
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/countries');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/countries/${code}?done=resolved`);
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    assignAction,
    runChecksAction,
    overrideAction,
    markReadyAction,
    openDocumentAction,
    previewInfoAction,
    requestInfoAction,
    tickStepAction,
    saveReferenceAction,
    savePaymentAction,
    markSubmittedAction,
    reportFormAction,
    storeDecisionFileAction,
    recordDecisionAction,
    refundAction,
    switchCountryAction,
    resolveReportAction
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(assignAction, "60ca68508556b4e2487e951b3db245754620bf2155", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(runChecksAction, "6087050c0f24dc2f54d4bb81bf386eccfa452496bd", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(overrideAction, "60526407b6ba5599fc950263eb43684eb2748a7de5", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(markReadyAction, "60c6e120649a06fea0962e43d95ea23e39b401e676", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(openDocumentAction, "608d50b953fb6c068065368ea980f2c41472a97ca1", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(previewInfoAction, "604d04fcd0285ca0d2dddcec4a46e00c966f1505f6", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(requestInfoAction, "6067b5adc4ec3bbfd233798b3b1ca846a32add760e", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(tickStepAction, "60e17638f19d7c08a4738d8d588ba5c42c7509ebd8", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(saveReferenceAction, "6005cef41ecce7d3d5bf2761b08d7fbf23e9cd44ef", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(savePaymentAction, "60e4bd03cc87d474d593e50c8135d356e078b00925", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(markSubmittedAction, "6042aa0b66ec94ec10dc3cfd779308fe39fb0a92fb", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(reportFormAction, "60a1fd4532abbb63ecd071f357660a42ca57d45863", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(storeDecisionFileAction, "609911e735955b99fb345be4a28e8b02c3d124f7c6", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(recordDecisionAction, "6086652ab393f021ab23cdeb233f14705355b1c2ea", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(refundAction, "60cd629d31302f47ad1be8c17f28f19fbec5581e12", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(switchCountryAction, "6067953e57fffbbbd339e0962d254bb94f47bdcf1f", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$4$2e$6_$40$playwright$2b$test$40$1$2e$65$2e$1_$40$types$2b$node$40$22$2e$20$2e$7_react$2d$dom$40$19$2e$3$2e$1_react$40$19$2e$3$2e$1_$5f$react$40$19$2e$3$2e$1$2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(resolveReportAction, "608dd8277ccbe55c9030c978e1da6bc67bb3c1ae6f", null);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/apps/backoffice/lib/paths.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Paths of the detail pages, built from validated parts only (never from a URL the browser sent). */ __turbopack_context__.s([
    "ORDER_NO",
    ()=>ORDER_NO,
    "TABS",
    ()=>TABS,
    "detailHref",
    ()=>detailHref,
    "isTab",
    ()=>isTab
]);
const ORDER_NO = /^DV-\d{3,12}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TABS = [
    'details',
    'documents',
    'submission',
    'activity'
];
const isTab = (s)=>TABS.includes(s ?? '');
function detailHref(orderNo, applicationId, tab = 'details', extra = {}) {
    if (!ORDER_NO.test(orderNo) || !UUID.test(applicationId)) return '/applications';
    const p = new URLSearchParams();
    if (tab !== 'details') p.set('tab', tab);
    for (const [k, v] of Object.entries(extra))if (v) p.set(k, v);
    const q = p.toString();
    return `/orders/${orderNo}/${applicationId}${q ? `?${q}` : ''}`;
}
}),
"[project]/apps/backoffice/lib/refusals.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "decisionRefusal",
    ()=>decisionRefusal,
    "genericRefusal",
    ()=>genericRefusal,
    "readyRefusal",
    ()=>readyRefusal,
    "referenceRefusal",
    ()=>referenceRefusal,
    "stepRefusal",
    ()=>stepRefusal,
    "submitRefusal",
    ()=>submitRefusal
]);
/**
 * Service refusal codes → what the agent reads. The service's code is never shown (README of @evisa/db).
 * The design writes codes in capitals (STEP_NOT_TICKED); the service uses the same words in lower case.
 * Pure: unit-tested.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/backoffice/messages/en.ts [app-rsc] (ecmascript)");
;
const str = (v, fallback = '')=>typeof v === 'string' && v ? v : fallback;
function submitRefusal(r, ctx) {
    const d = r.details;
    switch(r.code){
        case 'step_not_ticked':
        case 'by_hand_step_not_ticked':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.step', {
                    label: str(d.label, str(d.stepKey))
                }),
                target: d.stepKey ? {
                    kind: 'step',
                    stepKey: str(d.stepKey)
                } : undefined
            };
        case 'step_not_by_person':
        case 'by_hand_step_not_ticked_by_staff':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.byPerson', {
                    label: str(d.label, str(d.stepKey))
                }),
                target: d.stepKey ? {
                    kind: 'step',
                    stepKey: str(d.stepKey)
                } : undefined
            };
        case 'reference_missing':
        case 'government_reference_missing':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.reference'),
                target: {
                    kind: 'reference'
                }
            };
        case 'reference_duplicate':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.duplicate', {
                    orderNo: str(d.orderNo)
                }),
                target: {
                    kind: 'reference'
                }
            };
        case 'gov_fee_not_recorded':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.fee'),
                target: {
                    kind: 'payment'
                }
            };
        case 'not_ready':
        case 'illegal_transition':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.notReady', {
                    name: d.applicationId ? ctx.nameOf(str(d.applicationId)) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler')
                }),
                target: d.applicationId ? {
                    kind: 'traveler',
                    applicationId: str(d.applicationId)
                } : undefined
            };
        case 'checks_stale':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.stale', {
                    name: d.applicationId ? ctx.nameOf(str(d.applicationId)) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler')
                }),
                target: d.applicationId ? {
                    kind: 'traveler',
                    applicationId: str(d.applicationId)
                } : undefined
            };
        case 'mfa_required':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.mfa'),
                target: {
                    kind: 'stepUp'
                }
            };
        case 'conflict':
        case 'version_conflict':
        case 'filing_submitted':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.conflict'),
                target: {
                    kind: 'reload'
                }
            };
        default:
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.other')
            };
    }
}
function stepRefusal(r, nameOf) {
    switch(r.code){
        case 'step_out_of_order':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('step.refused.order');
        case 'not_ready':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.notReady', {
                name: r.details.applicationId ? nameOf(str(r.details.applicationId)) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.traveler')
            });
        case 'use_record_gov_fee_payment':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.step.blocked.payment');
        case 'filing_submitted':
        case 'conflict':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.conflict');
        case 'mfa_required':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.mfa');
        default:
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('step.refused.other');
    }
}
function referenceRefusal(r) {
    switch(r.code){
        case 'reference_missing':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ref.required');
        case 'reference_duplicate':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ref.duplicate', {
                orderNo: str(r.details.orderNo)
            });
        case 'reference_is_passport_number':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ref.isPassport');
        case 'filing_submitted':
        case 'conflict':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.conflict');
        default:
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic');
    }
}
function readyRefusal(r) {
    switch(r.code){
        case 'order_not_paid':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ready.refused.unpaid');
        case 'check_failures':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ready.refused.failed');
        case 'no_check_run':
        case 'checks_not_rerun':
        case 'checks_stale':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ready.refused.other');
        case 'illegal_transition':
        case 'conflict':
        case 'version_conflict':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.conflict');
        default:
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic');
    }
}
function decisionRefusal(r) {
    switch(r.code){
        case 'illegal_transition':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(r.details.status === 'approved' || r.details.status === 'rejected' ? 'rd.already' : 'rd.notSubmitted')
            };
        case 'decision_incomplete':
            return r.details.field === 'file' ? {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.file.required'),
                field: 'file'
            } : {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.reference.required'),
                field: 'reference'
            };
        case 'reference_is_passport_number':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.reference.isPassport'),
                field: 'reference'
            };
        case 'invalid_input':
            // The service allows a date from the payment date (Israel time) to today.
            return r.details.field === 'decisionDate' ? {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.date.range'),
                field: 'date'
            } : {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.failed')
            };
        case 'file_integrity_failed':
        case 'document_type_not_accepted':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.file.failed'),
                field: 'file'
            };
        case 'file_deleted':
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.file.failed'),
                field: 'file'
            };
        default:
            return {
                message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('rd.failed')
            };
    }
}
function genericRefusal(r, passportDataKey = 'error.passportData.internal') {
    switch(r.code){
        case 'sensitive_data_in_text':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])(passportDataKey);
        case 'conflict':
        case 'version_conflict':
        case 'illegal_transition':
        case 'filing_submitted':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.conflict');
        case 'admin_required':
        case 'forbidden':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.forbidden.title');
        case 'mfa_required':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('sub.refused.mfa');
        case 'info_request_open':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ri.refused.open');
        case 'already_assigned':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('queue.assign.taken', {
                name: str(r.details.assignedToName, (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('activity.someone'))
            });
        case 'refund_exceeds_line':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.tooMuch', {
                left: str(r.details.refundableText, String(r.details.refundableMinor ?? ''))
            });
        case 'order_not_paid':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('refund.unpaid');
        case 'cannot_go_live':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('countries.cannotLive', {
                reason: str(r.details.reason)
            });
        case 'not_overridable':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('override.refused');
        case 'checks_stale':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('ready.refused.other');
        case 'config_version_unavailable':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.configVersion');
        case 'file_integrity_failed':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.fileIntegrity');
        case 'database_error':
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic');
        default:
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$backoffice$2f$messages$2f$en$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["t"])('error.generic');
    }
}
}),
];

//# sourceMappingURL=apps_backoffice_1repmrj9bay09._.js.map