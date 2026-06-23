# Glossary

## Purpose
- Define canonical domain terms and approved short forms used across code, API routes, docs, and plans.

## Core Terms
- `org`
	- Canonical meaning: organization tenant/account boundary.
	- Use: always use `org`, not `organization`.
- `room`
	- Canonical meaning: shared collaboration space identified by a short code.
	- Use: one room has one shared list in MVP.
- `todo`
	- Canonical meaning: a single task item in a room list.
	- Use: prefer `todo` in routes and types (`/api/room/:id/todo`).
- `nickname`
	- Canonical meaning: display name chosen by the user, stored in browser `localStorage`.
	- Use: not authentication; trust-based identity for MVP.
- `list`
	- Canonical meaning: the collection of todos in a room (product term).
	- Use: UI copy only; persistence uses the `todo` table.
- `room history`
	- Canonical meaning: client-local list of rooms a user has joined, stored in browser `localStorage`.
	- Use: quick re-entry from the home page; not server-synced until full auth exists.
- `site`
	- Canonical meaning: singular site entity/resource.
	- Use: prefer singular in routes and service names.
- `geo`
	- Canonical meaning: geospatial/location context.
	- Use: use `geo`, not `geolocation` or `localization`.
- `lat` and `lng`
	- Canonical meaning: latitude and longitude values.
	- Use: use short forms only.

## Naming Alignment
- Keep this glossary aligned with naming decisions in `../.rule/naming-rules.md`.
- If a new domain term is introduced, add it here before broad usage.

## Update Rules
- Add new terms when introducing a new bounded context, entity, or shared API concept.
- Avoid synonyms for existing terms unless explicitly approved and documented here.
