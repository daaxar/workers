# Cloudflare Workers Deployment

This folder documents Cloudflare deployment expectations for the Hello World worker.

## Required Bindings

- Durable Object binding: `HELLO_STORE`
- Durable Object class: `HelloWorldDurableObject`

## Deploy

From `funcs/cf-hello-world`:

```sh
npx wrangler deploy
```
