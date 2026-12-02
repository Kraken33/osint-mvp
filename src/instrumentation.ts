import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getPostHogServer } = await import(
      "@/lib/monitoring/errorTracker"
    );
    getPostHogServer();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { reportServerException } = await import(
    "@/lib/monitoring/errorTracker"
  );

  await reportServerException(err, {
    source: "next_on_request_error",
    pathname: request.path,
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
    immediate: true,
    extra: {
      router_kind: context.routerKind,
      render_source: context.renderSource,
    },
  });
};
