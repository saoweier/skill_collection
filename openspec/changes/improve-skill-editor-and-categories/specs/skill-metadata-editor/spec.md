## ADDED Requirements

### Requirement: Owner metadata editor
The system SHALL provide an authenticated skill owner with a dedicated editor from their personal library for a skill they own. The editor MUST display editable category, icon, description, trigger text, tags, and usage guide fields together, and MUST provide save and cancel actions.

#### Scenario: Open editor for an owned skill
- **WHEN** an owner chooses to edit a skill from their uploads list
- **THEN** the system displays the skill's current editable metadata in the editor without using browser prompt dialogs

#### Scenario: Save valid edits
- **WHEN** an owner submits valid changes
- **THEN** the system persists all changed metadata atomically, shows successful completion, and refreshes the library and public skill presentation

#### Scenario: Reject invalid edits
- **WHEN** a save request contains invalid required metadata or an unknown category
- **THEN** the system keeps the editor open, preserves the entered values, and displays an actionable error

### Requirement: Metadata preview
The editor SHALL show the owner how the selected category and icon will appear in public skill presentation before saving.

#### Scenario: Change category or icon
- **WHEN** an owner selects another category or icon in the editor
- **THEN** the preview updates before the owner saves

