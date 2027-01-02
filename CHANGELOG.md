# Changelog

## [2.0.3](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v2.0.2...v2.0.3) (2027-01-02)

### Improvements

- The fitdays-api library has been updated to version 2.0.2. ([#116](https://github.com/roquerodrigo/fitdays-mcp-server/pull/116))

## [2.0.2](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v2.0.1...v2.0.2) (2026-12-21)

### Bug fixes

- An unknown or empty FITDAYS_REGION no longer crashes the server with an obscure error: an unknown value now reports the valid regions (cn, eu, us), and an empty value uses the default, us. ([#114](https://github.com/roquerodrigo/fitdays-mcp-server/pull/114))

## [2.0.1](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v2.0.0...v2.0.1) (2026-12-07)

### Improvements

- Updated the fitdays-api dependency to version 2.0.1. ([#103](https://github.com/roquerodrigo/fitdays-mcp-server/pull/103))

## [2.0.0](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.2.2...v2.0.0) (2026-11-30)

Version 2 moves the server to the FitDays 2.0 backend, with renamed tool fields and a reusable stored session.

### Breaking changes

- The server now targets FitDays 2.0 accounts. Profiles are identified by the string `account_user_id` instead of `suid`, and `list_users` no longer returns sex, birthday or target weight; update any client that relies on them. ([#99](https://github.com/roquerodrigo/fitdays-mcp-server/pull/99))
- Measurements use new descriptive field names such as `body_fat_pct` and `visceral_fat_index`, grouped under `body_composition`. Update any code that reads the old field names. ([#99](https://github.com/roquerodrigo/fitdays-mcp-server/pull/99))
- `ext_data` and the `include_deleted` and `include_ext_data` options are removed, and `refresh_sync` now returns a plain count of weight records. ([#99](https://github.com/roquerodrigo/fitdays-mcp-server/pull/99))

### New features

- Added the `FITDAYS_SESSION_FILE` option to store the FitDays session and reuse it across restarts, avoiding repeated logins that sign the phone app out. ([#99](https://github.com/roquerodrigo/fitdays-mcp-server/pull/99))
- The Docker image stores the session in `/data/session.json`; mount a volume at `/data` to keep it when the container is re-created. ([#99](https://github.com/roquerodrigo/fitdays-mcp-server/pull/99))

### Improvements

- `list_users` now reports the active profile and the latest height, and weigh-ins include body composition such as body fat, muscle, water, BMR and body age. ([#99](https://github.com/roquerodrigo/fitdays-mcp-server/pull/99))

## [1.2.2](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.2.1...v1.2.2) (2026-11-25)

### Improvements

- Updated the bundled Model Context Protocol SDK to 1.32.2 and zod to 4.6.7. ([#95](https://github.com/roquerodrigo/fitdays-mcp-server/pull/95))

## [1.2.1](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.2.0...v1.2.1) (2026-11-03)

### Improvements

- Updated the MCP SDK dependency to version 1.31.0. ([#79](https://github.com/roquerodrigo/fitdays-mcp-server/pull/79))

## [1.2.0](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.1.0...v1.2.0) (2026-09-08)


### Features

* **docker:** publish container image to GitHub Container Registry ([65f83f1](https://github.com/roquerodrigo/fitdays-mcp-server/commit/65f83f1a0a9c5ff2e514ae9b256e515b68a75e7b))


### Documentation

* refresh CLAUDE.md ([fff3d63](https://github.com/roquerodrigo/fitdays-mcp-server/commit/fff3d630cc76d1cfe8ec3152633ef6e9ce0af32e))

## [1.1.0](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.0.3...v1.1.0) (2026-09-07)


### Features

* **tools:** expose weight measurement context ([74865f3](https://github.com/roquerodrigo/fitdays-mcp-server/commit/74865f33dbbb886ce6f03efd2d84ebbfefe06536))


### Bug Fixes

* **users:** correct sex mapping ([744e81c](https://github.com/roquerodrigo/fitdays-mcp-server/commit/744e81c5b785a0433ba092d62de5b229aa5c2c09))


### Code Refactoring

* **tools:** split weight summaries into context modules ([b58d68e](https://github.com/roquerodrigo/fitdays-mcp-server/commit/b58d68e5f645291a6f42559be7abf889908c4676))


### Dependencies

* **deps:** bump @hono/node-server and @modelcontextprotocol/sdk ([9bedadc](https://github.com/roquerodrigo/fitdays-mcp-server/commit/9bedadcfe1d99b57863e8292ec67b91ef3910061))
* **deps:** bump @hono/node-server from 1.19.14 to 2.1.0 ([0a541d4](https://github.com/roquerodrigo/fitdays-mcp-server/commit/0a541d4a5e3591470ce1e7877f3b8e4cf14c5711))
* **deps:** bump fast-uri from 3.1.4 to 3.1.5 ([2e903ff](https://github.com/roquerodrigo/fitdays-mcp-server/commit/2e903ff1054fe8563f3a37ea9418065257f2e3ee))
* **deps:** bump fast-uri from 3.1.5 to 3.1.7 ([c0802be](https://github.com/roquerodrigo/fitdays-mcp-server/commit/c0802be0592a26a1f64d25c797d4abca6e1cf431))
* **deps:** bump hono from 4.12.31 to 4.13.1 ([72ae022](https://github.com/roquerodrigo/fitdays-mcp-server/commit/72ae0229c46746161d510058e2866d70f66ebc20))
* **deps:** bump ip-address from 10.2.0 to 10.5.0 ([cf3b25f](https://github.com/roquerodrigo/fitdays-mcp-server/commit/cf3b25fabb64cea89f20b4a5b9fc4692a4680ebc))
* **deps:** bump qs from 6.15.2 to 6.16.0 ([33f529d](https://github.com/roquerodrigo/fitdays-mcp-server/commit/33f529de01197bb38db2f5c5d8c185fcd8858d6b))
* **deps:** bump the npm group across 1 directory with 7 updates ([993ce4c](https://github.com/roquerodrigo/fitdays-mcp-server/commit/993ce4c62407c145fa77c9b8973e017f71c05bd9))


### Documentation

* add GitHub Sponsors button and support section ([1dd8c1b](https://github.com/roquerodrigo/fitdays-mcp-server/commit/1dd8c1b172fca72613ad40844f400277aa60614a))
* **mcp:** improve server instructions and tool descriptions ([9af1c8a](https://github.com/roquerodrigo/fitdays-mcp-server/commit/9af1c8a856f868950638f7f5d6d5eed017ceb6d9))
* update the package version noted in CLAUDE.md ([59deaea](https://github.com/roquerodrigo/fitdays-mcp-server/commit/59deaea4036345fda487414bbf5aa2eb0021508c))


### Build System

* **deps:** bump fitdays-api to 1.0.4 ([f8cd938](https://github.com/roquerodrigo/fitdays-mcp-server/commit/f8cd938e6b46f358be0693cd1bfcc8d280cfd6e4))
* **deps:** hold TypeScript at 6.0.3 for typescript-eslint compatibility ([5096f81](https://github.com/roquerodrigo/fitdays-mcp-server/commit/5096f81c7782dd2ef55c880995666f1f6bb0ce14))


### Miscellaneous Chores

* release on every conventional commit type ([c2f4427](https://github.com/roquerodrigo/fitdays-mcp-server/commit/c2f44273b4cdf58a5af480d0bc2fd4075b4c2139))

## [1.0.3](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.0.2...v1.0.3) (2026-08-03)


### Bug Fixes

* **build:** declare the node type definitions explicitly ([c5e87f4](https://github.com/roquerodrigo/fitdays-mcp-server/commit/c5e87f4d21b9b8045a01ede4adb3167980392d0b))


### Documentation

* add CLAUDE.md ([6661122](https://github.com/roquerodrigo/fitdays-mcp-server/commit/6661122508cca3958cd3ab11211895f78efce933))

## [1.0.2](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.0.1...v1.0.2) (2026-05-25)


### Documentation

* add npm version badge ([9fb1b99](https://github.com/roquerodrigo/fitdays-mcp-server/commit/9fb1b9947a070c86626a8745c8d70176a38b42f0))
* add npm version badge ([266a5c3](https://github.com/roquerodrigo/fitdays-mcp-server/commit/266a5c3cf2a3d9d4ec9e337c417f58750468be4f))

## [1.0.1](https://github.com/roquerodrigo/fitdays-mcp-server/compare/v1.0.0...v1.0.1) (2026-05-22)


### Dependencies

* bump all dependencies ([ee31096](https://github.com/roquerodrigo/fitdays-mcp-server/commit/ee31096efb57952761b7de836114a7fe82886fca))


### Documentation

* standardize CODE_STYLE.md template ([04be07d](https://github.com/roquerodrigo/fitdays-mcp-server/commit/04be07d9f433fe10cc34916d0ca2e1475f3a9500))
* standardize CODE_STYLE.md template ([87ce8bb](https://github.com/roquerodrigo/fitdays-mcp-server/commit/87ce8bb50686ca33d737db9ff5782a9e3cc67ffa))
