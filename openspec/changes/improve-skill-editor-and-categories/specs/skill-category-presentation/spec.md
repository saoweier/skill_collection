## ADDED Requirements

### Requirement: Shared category registry
The system SHALL define the fixed marketplace categories in one shared registry. Each category entry MUST provide its display label, colour, icon background, folder asset key, default icon, and recommended icon options.

#### Scenario: Reuse category metadata
- **WHEN** a submit, edit, catalogue, or detail interface needs category presentation data
- **THEN** it obtains the data from the shared registry or a helper derived from that registry

### Requirement: Category-derived presentation integrity
The system SHALL synchronize a skill's category colour and icon background to its selected category when that category is created or updated. Existing records with missing presentation metadata MUST receive the corresponding defaults when read.

#### Scenario: Owner changes category
- **WHEN** an owner saves a different valid category
- **THEN** the saved skill uses that category's colour and icon background in subsequent catalogue and detail responses

#### Scenario: Read legacy skill
- **WHEN** a stored skill is missing category-derived presentation metadata or an icon
- **THEN** the system returns category-derived defaults without requiring a data migration

