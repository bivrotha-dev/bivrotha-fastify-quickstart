# Bivrotha Fastify quickstart

A Fastify server that sends consent-aware events with the typed `@bivrotha/node/fastify` plugin.

## What it shows

1. **A client on every request.** `app.register(bivrothaFastify(bv))` binds `request.bivrotha` to the visitor's consent cookie, anonymous id, IP and user agent; it is typed, with no `any`.
2. **Consent first.** A request with no `bvr_consent` cookie sends nothing.
3. **A typed route.** `POST /checkout` tracks `purchase`.
4. **A webhook.** `POST /hooks/bivrotha` verifies the signature on the raw body with `verifyWebhook`.
5. **Flush on close.** The plugin flushes the queue when the app closes.

## Run

```sh
cp .env.example .env   # fill in your property id and secret
npm install
npm start
```

```sh
curl -b "bvr_consent=analytics; bvr_aid=anon_1" localhost:3000/
# {"ok":true}
```

## Environment

| Variable | Meaning |
| --- | --- |
| `BIVROTHA_PROPERTY_ID` | Property id |
| `BIVROTHA_API_KEY` | Property secret (`bvk_...`, keep private) |
| `BIVROTHA_WEBHOOK_SECRET` | Signing secret of the audience webhook |
| `BIVROTHA_TEST` | `1` marks every call as a test call (CI sets it) |
| `PORT` | Listen port, default 3000 |

Needs Node 22+.
