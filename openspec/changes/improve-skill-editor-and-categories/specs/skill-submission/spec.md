## ADDED Requirements

### Requirement: Category-aware submission controls
The skill submission form SHALL populate category options and icon recommendations from the shared category registry. Selecting a category MUST update the form's recommended icon without overwriting an icon explicitly entered by the publisher.

#### Scenario: Select a category during submission
- **WHEN** a publisher chooses a category before submitting a skill
- **THEN** the form presents that category's recommended icon options and persists the selected category with matching presentation metadata
