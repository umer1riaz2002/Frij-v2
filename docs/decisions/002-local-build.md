# ADR-002: Local build

Status: Accepted
Date: 2026-11-30

## Context

Eventually the feature is meant to be public on claude.ai web and mobile. For a working prototype, it will be a local build to postpone hosting, database management, authentication and up-time costs.

## Decision

Version 1 of the plugin will work on Claude Code and Claude Cowork locally only. Frij lives in a JSON file.

## Alternatives

- Public from the beginning: Delays and complicates developmkent for the project.
- Local only: The goal is a public facing app that actually helps in daily life.

## Consequences

- Free, simple, easy to get a prototype running.
- Doesn't sync on mobile, where it's most likely to be used.
- Storage must be kept behind an interface so later a database can replace the JSON file without rewriting everything.
