import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { previewRouter } from "@/preview/router";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Public preview routing", () => {
  it.each(["/", "/company", "/pharmacy", "/driver"])("matches %s without an auth loader", (path) => {
    const route = previewRouter.matchRoutes(path).at(-1);

    expect(route?.routeId).toBe(path);
    expect(previewRouter.routesById[route!.routeId]?.options.beforeLoad).toBeUndefined();
  });
});
