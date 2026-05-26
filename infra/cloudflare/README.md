# Cloudflare Workers Deployment

This folder documents Cloudflare deployment expectations for deployable workers.

## Required Bindings

- Durable Object binding: `HELLO_STORE`
- Durable Object class: `HelloWorldDurableObject`

## Deploy

From the deployable workspace directory (for example `funcs/hello-world`):

```sh
npx wrangler deploy
```
