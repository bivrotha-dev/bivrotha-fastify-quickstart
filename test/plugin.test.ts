// region: test
import { test } from "node:test";
import bivrothaFastify from "@bivrotha/node/fastify";
import { createTestClient } from "@bivrotha/node/testing";
import Fastify from "fastify";

test("a consenting request is tracked", async () => {
  const t = createTestClient();
  const app = Fastify();
  await app.register(bivrothaFastify(t.client));
  app.get("/", async (request) => request.bivrotha.track("page_viewed", {}));
  await app.inject({ method: "GET", url: "/", headers: { cookie: "bvr_consent=analytics" } });
  await t.expectTracked("page_viewed");
});
// endregion: test
