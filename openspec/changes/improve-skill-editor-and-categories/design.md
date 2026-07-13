## Context

The personal library currently invokes browser prompts for each editable skill field. `updateOwnedSkill` already accepts `cat` and `icon`, but the interface does not offer category editing and category changes leave the persisted colour and icon-background fields stale. Category metadata is split across several constants, while catalogue cards render only a category folder image and ignore the skill's persisted icon.

## Goals / Non-Goals

**Goals:**

- Give a skill owner one coherent metadata-editing form with save feedback and a visual preview.
- Make category metadata a single source for labels, styling, folder artwork, and recommended icons.
- Keep the displayed icon and category styling consistent on submit, library, catalogue, and detail surfaces.
- Preserve all existing records and the current owner-only API contract.

**Non-Goals:**

- Editing the skill package or `SKILL.md` content inline.
- Adding administrator-managed custom categories, image uploads, or arbitrary icon files.
- Changing skill names, ownership, package replacement, ratings, or deletion semantics.

## Decisions

### Use a reusable client-side metadata editor

Extract a `SkillMetadataEditor` client component used from the personal library and, where practical, share its category/icon controls with submission. The library opens the editor in a focused modal or drawer so package replacement and destructive actions remain separate. This replaces prompt sequencing with explicit fields, inline validation, submit/cancel controls, and request-state feedback.

Alternative: expand the row inline. Rejected because the form has enough fields and preview content to make list rows unstable and difficult to use on small screens.

### Make category metadata authoritative

Represent each fixed `Category` once with its label, colour, pale background, folder asset key, and a curated recommended emoji list/default. Existing exported helpers (`CATEGORY_META`, colours, backgrounds, and `folderForCategory`) remain compatible wrappers or are updated to derive from the registry, so existing consumers are not duplicated.

Alternative: retain separate maps and add another icon map. Rejected because category additions or edits would continue to drift between UI, filtering, and persistence.

### Normalize derived category fields at the data boundary

When `cat` is changed through `updateOwnedSkill`, recompute `catColor` and `icBg` from the registry in the same atomic mutation. Read-time defaults continue to normalize legacy records whose derived fields or icons are absent. The API accepts only known categories and a non-empty bounded emoji/icon value; UI validation is advisory and the server remains authoritative.

Alternative: calculate colours only in components. Rejected because persisted responses and non-UI consumers would still contain stale presentation fields.

### Separate skill identity icon from category context

Use `skill.icon` as the prominent visual identifier in catalogue cards and detail title blocks. Keep the category folder asset as a secondary marker or background treatment, and show the category pill from the shared metadata. A missing/legacy icon falls back to that category's default icon instead of the universal puzzle icon.

## Risks / Trade-offs

- [Existing imported skills have generic icons] → Preserve their value; only absent icons receive a category-default fallback, avoiding an implicit bulk rewrite.
- [Emoji appearance differs by platform] → Use emoji as the scoped, dependency-free icon format and render it in a fixed-size styled container.
- [A modal can become cramped on mobile] → Use a responsive single-column layout, scrollable body, and sticky action bar.
- [Concurrent browser saves can overwrite fields] → Keep the update atomic and submit the complete editable metadata set; conflict detection is out of scope for this small update.

## Migration Plan

1. Introduce the registry and preserve the current category values as identifiers.
2. Update normalizers and owner update logic so category-derived fields are always correct after future saves.
3. Deploy the editor and presentation changes; existing JSON records remain valid without a migration.
4. Roll back by reverting the UI and registry consumers; persisted category and icon values remain compatible with the current model.

## Open Questions

None for the fixed-category, emoji-based scope of this update.
