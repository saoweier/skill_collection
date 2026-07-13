## Why

Skill owners currently edit their submissions through sequential browser prompts. The flow is error-prone, does not expose category selection, and gives no preview of how saved metadata will appear. Although skills store an icon, catalogue cards always render the same category-folder treatment, so icons have not become meaningful product metadata.

## What Changes

- Replace prompt-based owner metadata editing with a clear, accessible skill editor in the personal library.
- Let owners select a marketplace category, choose an icon from curated options or enter a custom emoji, and edit the existing descriptive metadata in one save operation.
- Add a shared category registry that supplies category labels, colours, icon backgrounds, folder artwork, and recommended icons to submit, edit, catalogue, and detail experiences.
- Render each skill's saved icon consistently in catalogue cards and detail pages while retaining category visual context.
- Ensure category changes update all category-derived presentation metadata and retain compatibility with already stored skills.

## Capabilities

### New Capabilities

- `skill-metadata-editor`: Owner-facing editing workflow for skill metadata, category selection, icon selection, preview, save feedback, and error handling.
- `skill-category-presentation`: Shared category metadata and consistent icon/category rendering across marketplace surfaces.

### Modified Capabilities

- `skill-ownership`: Owners can edit category and icon through the editor, and saved category changes must update presentation metadata.
- `skill-catalog`: Skill cards must display the skill-specific icon while retaining a category indicator.
- `skill-detail`: Detail presentation must use the same saved skill icon and category-derived styling as the catalogue.
- `skill-submission`: Category and icon inputs must use the shared category metadata and recommended defaults.

## Impact

- Affects `components/me/UserLibrary.tsx`, new editor UI components, `components/submit/SubmitForm.tsx`, catalogue/detail components, `lib/data/format.ts`, `lib/data/skills.ts`, API validation, types, and `app/globals.css`.
- Preserves the existing `PATCH /api/skills/[name]/manage` endpoint; its category-update behaviour becomes complete and validated.
- No new external dependency or data migration is required; legacy skills are normalized at read time.
