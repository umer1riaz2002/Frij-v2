# ADR-003: Typical Weights

Date: 2026-12-07

## Context

Fridge needs to perform safe saves, alter data overtime, and eventually move to a hosted database. 

## Decision

Local SQLite database, accessed via Drizzle ORM. Postgres for hosted database.

## Alternatives

- JSON file: Simpler but less intuitive.
- Postgres from the beginning: Requires a server, meaning the app is not local

## Consequences

- Saves replace the whole fridge, row-level writes planned for hosted database.
