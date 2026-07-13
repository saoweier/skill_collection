## ADDED Requirements

### Requirement: Catalogue card skill icon
The marketplace catalogue SHALL render each skill's saved icon as the card's primary icon and SHALL retain a visible category indicator derived from the shared category registry.

#### Scenario: Render a customized skill icon
- **WHEN** a catalogue card is rendered for a skill with a saved custom icon
- **THEN** the card displays that icon and does not replace it with a universal folder-only graphic

#### Scenario: Render a legacy skill without an icon
- **WHEN** a catalogue card is rendered for a skill with no saved icon
- **THEN** the card displays the selected category's default icon and category indicator

