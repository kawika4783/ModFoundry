# Implementation status

## Implemented and verified

- Monorepo with Next.js web, NestJS API and Prisma/PostgreSQL database package.
- Foundry Bench desktop and responsive mobile shell. Asset selection, editor tabs, light level, hardness and save feedback work locally.
- Generated original copper lantern preview asset.
- API health and database-backed compatibility profile list.
- Initial tenant, membership, session, project, compatibility, plan, subscription, usage, payment inbox and audit schema with an initial SQL migration.
- Docker Compose topology for web, API, PostgreSQL, Redis and migration execution.
- Unit, type, production build and Playwright desktop/mobile checks.
- Registration/login/logout API with Argon2id hashes, scoped database sessions, CSRF tokens and origin checks; tenant membership is bound to each session.
- Server-side Free plan project count enforcement, tenant-scoped project reads and edits, candidate profile draft creation, archive/restore and optimistic document saves.
- Account, project list, configuration wizard and saved block/item draft editor UI. The original workbench is labeled as an illustrative demo.
- Local type checks, API unit tests and Next.js production build for this phase.
- Isolated Hostinger foundation smoke stack deployed from GitHub to `/docker/modfoundry-foundation`; PostgreSQL, Redis, API and web are healthy. On the VPS, localhost port 32122 returned HTTP 200 for the web, API health and seeded compatibility profile endpoints; existing preview on port 32121 also returned HTTP 200. Registration remains disabled and the foundation is not publicly exposed.
- Java 1.21.1 Fabric candidate source inspection for saved item/block drafts, including Java entrypoint, metadata, localization, models, blockstate and block loot table. Responses are tenant-scoped and labeled untested. Unit, type and production web build checks pass locally. This update is deployed from merged main commit 807e05d to the isolated Hostinger foundation stack. API and web reached healthy status; the authenticated source route rejected an anonymous request with HTTP 401, while the foundation and existing preview returned HTTP 200.
- Trusted item and block Gradle fixture emitter and pull-request smoke workflow passed on GitHub Actions run 46142701333. Both JARs contained the expected entrypoint and Fabric metadata. The workflow does not run customer code or publish artifacts; in-game behavior is untested.
- A source ZIP endpoint and editor download control are implemented locally for Java 1.21.1 Fabric saved drafts. The ZIP includes the same pinned Gradle files as the trusted CI fixtures and rejects stale document versions. GitHub Actions run 46143790114 passed the item and block Gradle fixture builds and JAR inspections. The source ZIP update was merged as 2517ae4 and deployed to the isolated Hostinger foundation; API, web, PostgreSQL and Redis were healthy, foundation and existing preview returned HTTP 200, and the anonymous ZIP request returned HTTP 401. It does not offer a JAR download.

## Incomplete

Email verification, password reset, two-factor authentication, distributed rate limiting, production registration controls, broader role management and the administration portal are incomplete. Stripe, compilation workers, installable artifact downloads and ModFoundry Connect are not operational. Trusted item and block fixtures from the same adapter passed Gradle builds in CI, but saved customer drafts and in-game behavior have not been tested. The Build JAR control is disabled and explicitly labeled pending. Java 1.21.1 with Fabric remains a candidate until in-game validation and isolated customer build execution pass. The new account and project flow is not approved for public production traffic until HTTPS, abuse controls, email verification and deployment smoke tests are complete.

Foundry Bench (A) is the permanent theme. Resume with production account protections, project history and admin setup, then Stripe test billing and isolated Fabric build workers.
