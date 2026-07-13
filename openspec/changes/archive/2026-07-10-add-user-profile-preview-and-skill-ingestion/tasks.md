## 1. Data Model and Access Layer

- [x] 1.1 Extend `lib/types.ts` with public user profile fields, skill guide metadata, package file preview metadata, and external ingestion candidate/run types.
- [x] 1.2 Extend `lib/data/skills.ts` access functions for reading/updating current user profile, changing password hash, and returning updated public user display data.
- [x] 1.3 Add data access functions for skill guides and package file indexes without bypassing the existing single data source convention.
- [x] 1.4 Add data access functions for external ingestion candidates, duplicate detection, review status updates, and ingestion run summaries.
- [x] 1.5 Add migration/default handling so existing users and skills work when new optional fields are missing.

## 2. User Menu, Profile, and Password Management

- [x] 2.1 Refactor the logged-in area of `components/layout/Nav.tsx` into a user menu that opens from the avatar/name entry.
- [x] 2.2 Add menu links for `/me`, profile settings, password change, `/submit`, and logout.
- [x] 2.3 Implement profile settings UI for display name and avatar update, either in `/me` or a dedicated settings route.
- [x] 2.4 Implement password change UI requiring current password and a valid new password.
- [x] 2.5 Add protected API routes for updating public profile and changing password with server-side validation.
- [x] 2.6 Ensure updated user profile is reflected in navigation, comments/reviews, uploaded skill ownership, and `/me`.

## 3. Package Parsing, File Preview Metadata, and Guides

- [x] 3.1 Extend `lib/packages/index.ts` to mark normalized package files with size, safe preview type, and guide-candidate classification.
- [x] 3.2 Detect guide candidates from `SKILL.md` sections and files such as `README.md`, `USAGE.md`, `INSTALL.md`, `DEPLOY.md`, `GUIDE.md`, and `references/**`.
- [x] 3.3 Update upload preview API response to include previewable file metadata and guide candidates.
- [x] 3.4 Update skill submission flow to show parsed guide candidates and allow publisher confirmation, editing, or clearing.
- [x] 3.5 Persist confirmed guides and full normalized package file indexes when creating or replacing a skill package.

## 4. Skill Detail File Preview and Guide Display

- [x] 4.1 Add a safe package-file read API that only serves normalized, indexed, text-previewable files for the requested skill.
- [x] 4.2 Add a detail-page file preview component that defaults to `SKILL.md` and lets users switch to other previewable package files.
- [x] 4.3 Render unsupported/binary/oversized files as unavailable for preview without executing file content.
- [x] 4.4 Add usage/deployment guide display to the detail page and install card area.
- [x] 4.5 Ensure OpenSpec-style skills with init/setup commands show prerequisites, commands, and verification guidance when available.

## 5. External Skill Ingestion

- [x] 5.1 Add external source configuration for GitHub public repository/search based skill discovery.
- [x] 5.2 Implement an ingestion service that discovers candidate `SKILL.md` packages and reuses existing package parsing rules.
- [x] 5.3 Implement duplicate detection by source URL, normalized name, and content/package hash.
- [x] 5.4 Persist candidate records with source metadata, parse results, file index, guide candidates, status, and failure reason.
- [x] 5.5 Add a protected manual ingestion trigger API returning discovered, parsed, duplicate, failed, and candidate counts.
- [x] 5.6 Add minimal candidate review/import actions so approved candidates become formal skills and rejected candidates stay out of the market.
- [x] 5.7 Keep the ingestion service callable by an external scheduler without changing the core logic.

## 6. User Library and Management Integration

- [x] 6.1 Add profile/settings entry points from `/me` and confirm the user menu links deep-link to the correct sections.
- [x] 6.2 Ensure `/me` continues to show uploads, favorites, and reviews while also reflecting updated profile data.
- [x] 6.3 Add owner editing support for guides and package replacement metadata if the current owner updates an existing skill.

## 7. Styling and UX Polish

- [x] 7.1 Add CSS for the user menu, profile forms, file preview tabs/list, guide card, and ingestion review states using existing CSS variable conventions.
- [x] 7.2 Keep detail-page layout aligned with the existing blueprint style and avoid pushing rating/install information below the fold unnecessarily.
- [x] 7.3 Add empty/error states for no guides, no previewable files, ingestion failures, and profile validation errors.

## 8. Verification

- [x] 8.1 Run `npm run lint`.
- [x] 8.2 Run `npm run typecheck`.
- [x] 8.3 Run `npm run build`.
- [x] 8.4 Manually verify user menu, profile update, password change, `/me` synchronization, logout, and protected-route behavior.
- [x] 8.5 Manually verify folder and zip upload of `C:\Users\18057\.agents\skills\blueprint-design` and `C:\Users\18057\.agents\skills\blueprint-design.zip` still parse consistently.
- [x] 8.6 Manually verify a multi-file skill detail page defaults to `SKILL.md`, can preview `REFERENCE.md` or guide files, and blocks unsupported files.
- [x] 8.7 Manually verify external ingestion creates candidates, detects duplicates, records failures, and only publishes approved candidates.
- [x] 8.8 Run `openspec validate --all`.
