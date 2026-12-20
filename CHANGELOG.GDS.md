# GDS crewhu-mcp — Fork Changelog

This file records how GDS Technology's fork diverges from upstream
(`WYRE-AI/crewhu-mcp`). It is kept by hand, like `CHANGELOG.GDS.md` in
GDSTechnology/psarelay, so the "what shipped and why" survives without GitHub PR
pages, for example after leaving the fork network.

Upstream baseline: `WYRE-AI/crewhu-mcp` main at `2d65281` (v1.0.0), which is the
code in the image kvm1 ran before the peel
(`ghcr.io/wyre-ai/crewhu-mcp@sha256:a4cbab59f4d39a0f489775bc5ecefe9bc89491aca3a5a5a48945532b9e24ee57`,
18 tools), plus the Dec 2026 security sweep (`sec/deps-2026-12`, PR #1).

---

## Unreleased — 2026-12-20 — Peel: our own image, no private WYRE registry

- **Why:** GDS stopped running vendor (WYRE) MCP images and waiting on WYRE for
  fixes. The server now builds from this repo into our own image,
  `ghcr.io/gdstechnology/crewhu-mcp`, with only the public npm registry.

- **Vendored Crewhu client (`packages/node-crewhu`, `@gdstechnology/node-crewhu`).**
  Upstream depended on `@wyre-technology/node-crewhu` ^2.0.0, published only on
  WYRE's private GitHub Packages registry. No public source repo exists (none
  under WYRE-AI, wyre-technology or elsewhere on GitHub), and there is no GDS fork.
  - **Taken from:** the package as installed in the kvm1 image above
    (`/app/node_modules/@wyre-technology/node-crewhu`, version 2.0.0).
  - **Licence:** Apache-2.0 (package.json and the bundled `LICENSE`, kept
    unchanged in `packages/node-crewhu/LICENSE`). No NOTICE file shipped.
  - **Readable source, not compiled JS:** the published `dist/index.js.map`
    carries the original TypeScript (`sourcesContent`) for every runtime file;
    `src/` was restored from it byte for byte. The map leaves out type-only
    files, so `src/types/index.ts` and the `src/index.ts` barrel were rebuilt
    from the shipped `dist/index.d.ts`. Their content and the public API are
    unchanged; only `export` keywords were added.
  - **Build:** plain `tsc` to ESM. Upstream used tsup and also shipped CommonJS;
    this server is ESM, so only ESM is built. `npm run build` builds the
    package first.
  - **Tests:** none shipped upstream. `src/vendored-crewhu.test.ts` pins the
    request shape the tools rely on (base URL, `X_CREWHU_APITOKEN`, step/limit,
    the `query` filter, 404 → `NotFoundError`).
  - Wired as an npm workspace with a `file:` dependency, so `npm ci` never asks
    any registry for it. `.npmrc` (GitHub Packages lines) is removed and the
    Dockerfile no longer needs an `npmrc` BuildKit secret.

- **S2S stays conditional, and is now loud when off.** Upstream already enforces
  `X-Gateway-S2S` only when `CONDUIT_S2S_SECRET` is set; that logic is unchanged.
  - Secret set: enforced exactly as upstream (401 on a missing or bad header).
  - Secret unset (kvm1): no enforcement, same as the image kvm1 ran. kvm1 runs it
    with `AUTH_MODE=env`, `MCP_HTTP_HOST=0.0.0.0` inside the container, and the
    port published on the host's `127.0.0.1` only, because its callers (n8n and
    the OpenAI tunnel-client) cannot sign `X-Gateway-S2S`. Exposure is unchanged.
  - New: one startup warning in that case (`S2S_DISABLED_WARNING` in
    `src/s2s-verify.ts`), so the mode is never silent.

- **Image and build provenance.**
  - `scripts/build-image.sh` (copied from psarelay): builds `--platform linux/amd64`,
    tags `:<version>` and `:<short-sha>`, bakes VERSION / COMMIT_SHA / BUILD_DATE,
    refuses a dirty tree.
  - The Dockerfile sets `GDS_VERSION`, `GDS_COMMIT_SHA`, `GDS_BUILD_DATE`; `/health`
    reports `GDS_VERSION`. OCI labels point at GDSTechnology. Base stays
    `node:26.15.1-alpine`, runtime user stays non-root `crewhu` (uid 1001).
  - Added `.dockerignore`.

- **Tool parity:** the new image lists the same 18 tools as the kvm1 image
  (diff empty); see the peel PR for the run.

- **Not changed:** tool code, tool names and schemas, gateway-mode header auth.
  The upstream `.github/workflows` are left as they were (GDS CI runs locally);
  they still reference WYRE's reusable workflows and are not used by GDS.
