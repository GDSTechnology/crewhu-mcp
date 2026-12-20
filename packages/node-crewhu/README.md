# @gdstechnology/node-crewhu

GDS Technology's vendored copy of the Crewhu API client that `crewhu-mcp` uses.

## Where this came from

The upstream package, `@wyre-technology/node-crewhu` 2.0.0, is only published on WYRE's private
GitHub Packages registry, and its source repository is not public. We took the package from the
image kvm1 runs (`ghcr.io/wyre-ai/crewhu-mcp@sha256:a4cbab59…`, `node_modules/@wyre-technology/node-crewhu`).

- **Licence:** Apache-2.0 (package.json `license` and the bundled `LICENSE`, kept here unchanged).
- **Source:** the published `dist/index.js.map` carries the original TypeScript (`sourcesContent`)
  for every runtime file. `src/` was restored from it byte for byte.
- **Reconstructed:** the source map leaves out type-only files, so `src/types/index.ts` and the
  `src/index.ts` barrel were rebuilt from the shipped `dist/index.d.ts`. Their content and the public
  API are unchanged; only `export` keywords were added.
- **Build:** plain `tsc` to ESM (`dist/index.js` + `.d.ts`). Upstream used tsup and also shipped a
  CommonJS build; `crewhu-mcp` is ESM, so only ESM is built.

No upstream tests shipped with the package. See `../../CHANGELOG.GDS.md` for the full record.

## Use

```ts
import { CrewhuClient } from '@gdstechnology/node-crewhu';

const client = new CrewhuClient({ apiToken: process.env.CREWHU_API_TOKEN! });
const surveys = await client.surveys.list({ limit: 10 });
```

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).
