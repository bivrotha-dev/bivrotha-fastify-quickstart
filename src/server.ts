// region: plugin
import { Bivrotha, verifyWebhook } from "@bivrotha/node";
import bivrothaFastify from "@bivrotha/node/fastify";
import Fastify from "fastify";

// BIVROTHA_API_KEY, BIVROTHA_PROPERTY_ID and BIVROTHA_TEST come from the environment.
const bv = new Bivrotha();

const app = Fastify({ logger: true });

// request.bivrotha is the client bound to the request: consent from the bvr_consent cookie, the
// anonymous id from bvr_aid, the visitor's IP and user agent. The queue is flushed when the app closes.
await app.register(
  bivrothaFastify(bv, {
    accountId: (header) => header("x-session-account"), // or decode your session cookie here
  }),
);

app.get("/", async (request) => {
  await request.bivrotha.track("page_viewed", { path: request.url });
  return { ok: true };
});
// endregion: plugin

// region: route
app.post<{ Body: { orderId: string; total: number; eventId?: string } }>(
  "/checkout",
  async (request) => {
    const { orderId, total, eventId } = request.body;
    const sent = await request.bivrotha.track(
      "purchase",
      { order_id: orderId, value: total, currency: "USD" },
      undefined,
      { eventId },
    );
    return { sent };
  },
);
// endregion: route

// region: webhook
// Audience webhooks: the signature covers the raw body, so this route keeps it as a string.
await app.register(async (hooks) => {
  hooks.addContentTypeParser("application/json", { parseAs: "string" }, (_req, body, done) =>
    done(null, body),
  );
  hooks.post("/hooks/bivrotha", async (request, reply) => {
    const signature = String(request.headers["x-bivrotha-signature"] ?? "");
    const ok = await verifyWebhook(
      process.env.BIVROTHA_WEBHOOK_SECRET ?? "",
      request.body as string,
      signature,
    );
    return reply.code(ok ? 204 : 401).send();
  });
});
// endregion: webhook

// region: close
await app.listen({ port: Number(process.env.PORT ?? 3000), host: "0.0.0.0" });

// app.close() flushes the Bivrotha queue (the plugin's onClose hook).
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => void app.close());
}
// endregion: close
