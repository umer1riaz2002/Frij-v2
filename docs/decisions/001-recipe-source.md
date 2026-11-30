# ADR-001: Recipes sourced via Claude

Status: Accepted
Date: 2026-11-30

## Context

Initially, Frij was sourcing recipes through Spoonacular's API, resulting in a limited amount of recipes as well as a request limit on the free version of the API. Claude utilises its own knowledge and allows for a wider range of recipes that are updated more often as well.

## Decision

Claude is the sole source for generating recipes. No external API.

## Alternatives considered

- A hybrid of Claude and Spoonacular when a key is set: Rejected due to Claude having enough variety and customizability for recipes. Simpler system without the hybrid integration.

## Consequences

- Simpler: No API key required, no network calls, no request limits, less code involved.
- Harder: Recipes arent tested since they are not from a verified API or database. Some quantities and methods may be inaccurate. Nutritional information will be a rough estimate.
