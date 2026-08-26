# FUN PROJECT

The production website is the committed static multi-page site in `docs/`.
The `app/` vinext starter is not the production website and must not be selected
as the Cloudflare Pages build target.

## Cloudflare Git Deployment (Workers Static Assets)

Create the Cloudflare project with **Git integration** and authorize the
Cloudflare Workers GitHub App to access the private
`yih-ai/fun-marketing` repository.

Cloudflare's current dashboard deploys new Git-connected static sites with
Workers Static Assets. Use these exact project settings:

| Setting | Value |
| --- | --- |
| Project name | `fun-marketing` |
| Production branch | `main` |
| Build command | Leave blank |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` (repository root; leave the field blank) |
| Node.js version | Uses the repository requirement, `>=22.13.0` |
| Environment variables | None |

The root `wrangler.jsonc` publishes the existing HTML, CSS, images, and video
directly from `docs/`. Every push to `main` triggers a production deployment.
Other branches may use Cloudflare preview deployments.

The production site is a static multi-page website, not an SPA. Existing
directory routes such as `/about/`, `/services/`, and `/work/` each contain an
`index.html`, so no SPA fallback or `_redirects` file is required.
`wrangler.jsonc` enables trailing-slash HTML handling and uses `docs/404.html`
as the custom not-found page.

After the first successful `*.workers.dev` deployment, add `funmkt.com` from
the Worker's **Settings > Domains & Routes** page. Connecting an apex domain
requires the domain to be an active Cloudflare zone. Review and preserve all
Google Workspace MX, SPF, DKIM, DMARC, and verification records before any
later nameserver or DNS change. DNS changes are intentionally not part of this
repository migration.

Once Cloudflare has deployed successfully and before changing repository
visibility, confirm that the Cloudflare GitHub App has explicit access to the
repository. The repository can then be changed to Private without interrupting
automatic deployments.

## Legacy vinext starter

A clean full-stack starter running on
[vinext](https://github.com/cloudflare/vinext), with optional Cloudflare D1 and
Drizzle support.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

The production static deployment uses the root `wrangler.jsonc`. The legacy
vinext starter is not the production deployment target.

## Included Shape

- edit site code under `app/`
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

Signed-in visitors receive both `oai-authenticated-user-id` and `oai-authenticated-user-email`. Private Sites require every visitor to sign in; public Sites may also have anonymous visitors, for whom neither header is present.

The user ID is stable for the same user on the same Site and different across Sites. Email and name are intended for display or contact purposes.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const userId = requestHeaders.get("oai-authenticated-user-id");
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: build the starter and verify its rendered loading skeleton
- `npm run db:generate`: generate Drizzle migrations after schema changes

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
