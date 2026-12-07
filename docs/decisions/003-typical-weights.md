# ADR-003: Typical Weights

Date: 2026-12-07

## Context

For converting between different unit kinds, an external API will be utilized. In cases where a recipe calls for "2 large eggs", the gram per piece is sourced through the API.

## Decision

If the chosen API does not present data for the specific item, Claude will estimate the weight itself. 

## Alternatives

- Hard-coded weights table: Stiff and requires frequent upkeep. 
- Claude only: Answers vary between the same items, less consistent than an API.

## Consequences

- Requires a free API key. 
- Potentially requires a cache table added to the database
