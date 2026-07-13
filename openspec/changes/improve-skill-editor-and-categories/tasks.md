## 1. Shared category metadata (`skill-category-presentation`)

- [x] 1.1 Replace duplicated category maps with a typed shared registry containing display, palette, folder asset, default icon, and recommended icon options.
- [x] 1.2 Update existing category helper exports and category consumers to derive from the registry without changing the fixed category identifiers.
- [x] 1.3 Normalize legacy skills and update `createSkill` / `updateOwnedSkill` so category changes atomically refresh `catColor` and `icBg` and receive validated category values.

## 2. Metadata editor (`skill-metadata-editor`, `skill-ownership`)

- [x] 2.1 Build a responsive client-side skill metadata editor with category chips/select, curated/custom emoji input, tags, description, trigger, usage-guide fields, validation, and save/cancel states.
- [x] 2.2 Replace the personal-library prompt workflow with the editor and handle PATCH success and API error feedback without losing entered values.
- [x] 2.3 Add live public-presentation preview to the editor and responsive modal/drawer styling in `app/globals.css`.

## 3. Submission and public presentation (`skill-submission`, `skill-catalog`, `skill-detail`)

- [x] 3.1 Update submission category and icon controls to use the shared registry and present category-aware icon recommendations.
- [x] 3.2 Update catalogue cards to render the saved skill icon as primary visual identity while preserving a category marker.
- [x] 3.3 Align detail-header icon fallback and category styling with catalogue rendering.

## 4. Verification

- [ ] 4.1 Add or update focused tests for category normalization, owner update authorization/validation, and legacy icon fallback.
- [ ] 4.2 Manually verify submit, owner edit, catalogue, and detail flows in light and dark themes at desktop and mobile widths.
- [x] 4.3 Run `npm run typecheck`, `npm run lint`, relevant tests, and `openspec validate improve-skill-editor-and-categories --strict`.
