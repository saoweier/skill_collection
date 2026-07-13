## ADDED Requirements

### Requirement: Owners can select category and icon visually
The system SHALL allow a skill owner to select a valid marketplace category and either a recommended icon or a custom emoji in the owner editing interface. The owner update endpoint MUST enforce ownership and reject an unknown category.

#### Scenario: Select a recommended icon
- **WHEN** an owner selects a recommended icon and saves
- **THEN** the system persists that icon for the owned skill

#### Scenario: Unauthorized category update
- **WHEN** another user attempts to update a skill's category or icon
- **THEN** the system returns 403 and leaves the skill unchanged

