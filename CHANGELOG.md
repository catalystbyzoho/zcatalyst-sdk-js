# Change Log

## [v1.2.1](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v1.2.1) - 2026-12-10

#### `@zcatalyst/auth-admin@v1.1.1`
- **Bug Fixes**
  - fixed user-scoped app switching to admin credentials after default credentials were used [`#73`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/73)

#### `@zcatalyst/job-scheduling@v1.0.1`
- **Bug Fixes**
  - fixed the createCron input type to accept valid cron payloads

#### `@zcatalyst/stratus@v1.1.1`
- **Bug Fixes**
  - fixed Stratus using the wrong credentials and sharing bucket signatures across projects [`#73`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/73)

## [v1.2.0](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v1.2.0) - 2026-12-08

#### `@zcatalyst/quickml@v1.1.0`
- **Features**
  - added new methods in quickml [`#33`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/33)

#### `@zcatalyst/auth@v1.0.1`
- **Bug Fixes**
  - encode IAM iframe sign-in query parameters [`#68`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/68)
  - added missing isCustomizeForgotPassword property in signin config [`#69`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/69)

## [v1.1.0](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v1.1.0) - 2026-10-23

#### `@zcatalyst/auth-admin@v1.1.0`
- **Features**
  - support per-app domain config for multi-app processes [`#57`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/57)

#### `@zcatalyst/stratus@v1.1.0`
- **Features**
  - use per-app domain config for bucket URL and auth handlers [`#57`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/57)

#### `@zcatalyst/transport@v1.1.0`
- **Features**
  - support per-app domain config in the HTTP handler [`#57`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/57)

#### `@zcatalyst/utils@v1.1.0`
- **Features**
  - add data center helpers, domain validators, constants and interfaces for per-app domain config [`#57`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/57)

#### `@zcatalyst/datastreams@v1.0.1`
- **Features**
  - Added Datastreams support.[`#43`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/43)

## [v1.0.0](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v1.0.0) - 2026-09-21

First stable release. All packages bumped to `v1.0.0`.

#### `@zcatalyst/auth@v1.0.0`
- **Features**
  - Added popup sign-in support.[`#48`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/48)
  - Added auth token support.[`#49`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/49)

#### `@zcatalyst/connections@v1.0.0`
- **Features**
  - Added connections support.[`#22`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/22)

#### `@zcatalyst/connector@v1.0.0`
- **Bug Fixes**
  - Fixed the refresh token update issue.[`#47`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/47)

#### `@zcatalyst/datastore@v1.0.0`
- **Features**
  - Added OLAP query support.[`#46`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/46)

#### `@zcatalyst/smartbrowz@v1.0.0`
- **Features**
  - Added browser grid support.[`#32`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/32)

## [v0.0.5](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v0.0.5) - 2026-08-19

#### `@zcatalyst/auth@v0.0.4`
- **Bug Fixes**
  - fixed the change password query parameter issue [`#40`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/40)

#### `@zcatalyst/auth-admin@v0.0.4`
- **Bug Fixes**
  - fixed the auth object properties exist in error issue [`#42`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/42)

#### `@zcatalyst/stratus@v0.0.5`
- **Bug Fixes**
  - fixed the bucket url formation issue [`#39`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/39)

## [v0.0.4](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v0.0.4) - 2026-08-04

#### `@zcatalyst/connector@v0.0.4`
- **Bug Fixes**
  - Stop attaching the default Catalyst auth headers to external OAuth token/refresh requests, and enforce HTTPS on configured auth/refresh URLs (loopback exempted for local development).[`#35`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/35)

#### `@zcatalyst/stratus@v0.0.4`
- **Bug Fixes**
  - Validate and sanitize bucket names to prevent authority-injection attacks that could redirect bucket requests (and their bearer tokens) to an attacker-controlled host, and verify the resolved bucket URL's origin.[`#34`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/34)

## [v0.0.3](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v0.0.3) - 2026-06-30

#### `@zcatalyst/auth@v0.0.3`
- **Enhancements**
  - Resolve authentication failures and restructure user management, web and node auth flows.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/auth-admin@v0.0.3`
- **Features**
  - Introduce server admin auth package.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/auth-client@v0.0.3`
- **Bug Fixes**
  - Restructure config store, session management, validators and constants.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/cache@v0.0.3`
- **Bug Fixes**
  - Fix error class and segment operation inconsistencies.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/circuit@v0.0.3`
- **Bug Fixes**
  - Fix circuit breaker error handling.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/connector@v0.0.3`
- **Bug Fixes**
  - Security hardening — token expiry fix, scrypt key derivation, encrypted token detection, and decryption failure recovery.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/datastore@v0.1.0`
- **Features**
  - Added ZCQL and search operations.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/functions@v0.0.3`
- **Bug Fixes**
  - Fix browser and node function invocation exports.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/job-scheduling@v0.0.3`
- **Bug Fixes**
  - Fix cron, job operations and union type formatting in types.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/mail@v0.0.3`
- **Bug Fixes**
  - Fix mail send operations and form-data validators.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/nosql@v0.0.3`
- **Bug Fixes**
  - Fix table operations, marshall/unmarshall utilities and byte handling.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/pipelines@v0.0.3`
- **Bug Fixes**
  - Fix pipeline operation interfaces.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/push-notification@v0.0.3`
- **Bug Fixes**
  - Fix mobile and web notification send operations and interfaces.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/quickml@v0.0.3`
- **Bug Fixes**
  - Fix QuickML error class.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/smartbrowz@v0.0.3`
- **Bug Fixes**
  - Fix dataverse operations and union type formatting in interfaces.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/stratus@v0.0.3`
- **Bug Fixes**
  - Fixed the browser configuration related issues.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/transport@v0.0.3`
- **Bug Fixes**
  - Fix HTTP handler, fetch handler, form-data union type formatting and request timeout handling.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/utils@v0.0.3`
- **Bug Fixes**
  - Prevent OAuth credential leak in ObjectHasProperties error payload.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

#### `@zcatalyst/zia@v0.0.3`
- **Bug Fixes**
  - Fix Zia text analysis operations.[`#26`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/26)

## [v0.0.2](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v0.0.2) - 2025-07-21

#### `@zcatalyst/auth@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/auth-client@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/cache@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/circuit@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/connector@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/datastore@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/filestore@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/functions@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/job-scheduling@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/mail@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/nosql@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/pipeline@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/push-notification@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/quickml@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/search@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/smartbrowz@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/stratus@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/transport@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/user-management@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/utils@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/zcql@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

#### `@zcatalyst/zia@v0.0.2`
- **Bug Fixes**
  - Solved the package installation issue.[`#16`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/16)

## [v0.0.1](https://github.com/catalystbyzoho/zcatalyst-sdk-js/releases/tag/v0.0.1) - 2025-07-18

#### `@zcatalyst/auth@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/auth-client@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/cache@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/circuit@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/connector@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/datastore@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/filestore@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/functions@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/job-scheduling@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/mail@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/nosql@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/pipeline@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/push-notification@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/quickml@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/search@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/smartbrowz@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/stratus@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/transport@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/user-management@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/utils@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/zcql@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)

#### `@zcatalyst/zia@v0.0.1`
- **Features**
  - initial release[`#11`](https://github.com/catalystbyzoho/zcatalyst-sdk-js/pull/11)
