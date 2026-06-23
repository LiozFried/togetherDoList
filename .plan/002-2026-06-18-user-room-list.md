# User Room List Plan

- **Status:** active
- **Owner:** Lioz Fried
- **Last updated:** 2026-06-18
- **Supersedes:** none
- **Builds on:** [001-2026-06-18-initial-mvp.md](001-2026-06-18-initial-mvp.md)

## Goal

Let a user return to any room they have already joined without re-entering the room code. The home page shows a personal list of joined rooms; tapping a room opens it directly.

This improves day-to-day use for couples and coworkers who switch between the app home screen and one or more shared lists.

## Scope

### In scope

- **Client-side room history** stored in browser `localStorage`, keyed to the existing nickname session (no server accounts).
- Extend `UserSession` and `client/src/lib/session.ts` with a `joinedRooms` collection.
- Record a room when the user successfully **creates** or **joins** a room (including landing on `/room/:code` via link or bookmark).
- Home page (`client/src/pages/LandingPage.tsx`): new **Your rooms** section listing joined rooms, sorted by most recently visited.
- One-click re-entry: navigate to `/room/:code` from the list (same flow as today; `RoomPage` already calls `joinRoom`).
- Remove a room from the personal list (does not delete the room on the server).
- Prune a room from the list when re-entry fails with `ROOM_NOT_FOUND`.
- Shared type `JoinedRoom` in `packages/types/`.
- Unit tests for session helpers and a basic landing-page list test.
- Glossary entry for **room history**; short architecture note that room history is client-local until WorkOS auth.

### Out of scope

- Server-side persistence of per-user room membership (requires real user identity).
- Cross-device or cross-browser sync of the room list.
- Renaming rooms from the home list (room `name` remains server-owned; display code until naming UI exists).
- Room search, folders, or pinning beyond recency sort.
- Showing live todo counts or “unread” state on the home list.
- Email invites or share-sheet integration.

## Assumptions

- “Each user” means **this browser + nickname session**, consistent with MVP trust-based identity.
- Users may join multiple rooms over time; list size stays small (couples/coworkers, typically &lt; 10 rooms).
- `POST /api/room/join` remains the source of truth for whether a room still exists when entering.
- MVP branch `feat/initial-mvp` may still be active; this feature should land on a dedicated branch `feat/user-room-list` per `.rule/versioning-rules.md`.
- `UserSession.roomCode` (single optional field in `packages/types/`) was never used in the client; it will be replaced by `joinedRooms` rather than kept in parallel.

## Open Questions

All resolved on 2026-06-18. See [Decisions](#decisions).

## Decisions

Resolved on 2026-06-18.

| # | Topic | Decision | Rationale |
|---|-------|----------|-----------|
| 1 | Persistence | **Client-only** (`localStorage`) | No stable server user id in MVP; matches nickname session model. |
| 2 | Row label | **`room.name` when set; otherwise `room.code`** | Clear at-a-glance identity; code remains the join identifier under the hood. |
| 3 | Remove from list | **Yes** — dismiss control per row | User can tidy their home screen; server room is untouched. |
| 4 | List cap | **20 rooms** — drop oldest by `lastVisitedAt` | Prevents unbounded `localStorage` growth. |
| 5 | Sort order | **Most recently visited first** (`lastVisitedAt` desc) | Puts the room the user likely wants at the top. |
| 6 | Empty list UX | **Hide** “Your rooms” until at least one room exists | Keeps the landing page simple for first-time users. |
| 7 | Create room | **Yes** — creating a room adds it to the list | Same as join; creator should see the room on home after navigating back. |

## Data Model (client)

Add to `packages/types/`:

```ts
export type JoinedRoom = {
  roomId: string
  code: string
  name: string | null
  joinedAt: string      // ISO — first time added
  lastVisitedAt: string // ISO — updated on each successful enter
}

export type UserSession = {
  nickname: string
  joinedRooms: JoinedRoom[]
}
```

Session helpers in `client/src/lib/session.ts`:

| Function | Behavior |
|----------|----------|
| `getJoinedRooms()` | Return `joinedRooms` sorted by `lastVisitedAt` desc |
| `rememberRoom(room: Room)` | Upsert by `roomId`/`code`; set `lastVisitedAt` to now; on first add set `joinedAt`; enforce max 20 |
| `forgetRoom(roomId: string)` | Remove from `joinedRooms` |
| `pruneMissingRoom(code: string)` | Remove entry matching `code` (called on 404) |

Migration of existing sessions: if stored JSON has no `joinedRooms`, treat as `[]`. Drop unused `roomCode` if present.

## Steps

### Phase 0 — Plan approval and branch

1. ~~Resolve [Open Questions](#open-questions) and record in [Decisions](#decisions)~~ — done (2026-06-18).
2. ~~Mark plan `Status: active`~~ — done.
3. ~~Create branch `feat/user-room-list` from current integration branch~~ — done.

### Phase 1 — Shared types and session layer

4. Add `JoinedRoom` type; update `UserSession` in `packages/types/src/index.ts` (remove `roomCode?`).
5. Implement session helpers in `client/src/lib/session.ts` with upsert, cap, sort, and backward-compatible parse.
6. Add unit tests in `client/src/test/session.test.ts`: remember, forget, dedupe, cap, sort, legacy session without `joinedRooms`.

### Phase 2 — Record rooms on enter

7. `LandingPage`: after successful `createRoom` / `joinRoom`, call `rememberRoom(room)` before `navigate`.
8. `RoomPage`: after successful `joinRoom` in `loadRoom`, call `rememberRoom(result.room)`.
9. `RoomPage`: on join error with room-not-found semantics, call `pruneMissingRoom(code)` so dead links do not linger in history.

### Phase 3 — Home page UI

10. Add `client/src/components/JoinedRoomList.tsx`:
    - Props: `rooms: JoinedRoom[]`, `onOpen(code)`, `onRemove(roomId)`.
    - Row primary label: `room.name` when set, otherwise `room.code` (per Q2).
    - Optional muted subtitle: show the code when the primary label is the name, so users can still identify/share it.
    - Navigate and remove buttons (`lucide-react`: `ArrowRight`, `X`).
11. Update `LandingPage.tsx`:
    - Read `getJoinedRooms()` on mount (and after remove).
    - Render **Your rooms** section when non-empty, above the create/join actions.
    - `onOpen` → `navigate(\`/room/${code}\`)` (no second join API call on home; `RoomPage` loads state).
    - `onRemove` → `forgetRoom` + refresh local state + optional toast.
12. Add styles in `client/src/styles/cmps/` (e.g. `joined-room-list.css`) and import from `main.css` per `.rule/style-rules.md`.

### Phase 4 — Tests and docs

13. Client test: `JoinedRoomList` or `LandingPage` renders rooms and remove callback (React Testing Library).
14. Update `.doc/glossary.md`: **room history** — client-local list of joined rooms for quick re-entry.
15. Update `.doc/architecture.md` Auth section: note `joinedRooms` in `localStorage` session blob.
16. No `schema.sql` or API route changes expected.

### Phase 5 — Review and closeout

17. Run manual validation (see below).
18. Mark plan `Status: done` when merged with explicit approval.

## Validation

| Area | Check |
|------|-------|
| Create room | New room appears on home after navigating back |
| Join room | Joined room appears on home after back navigation |
| Re-enter | Clicking a list item opens the room without typing the code |
| Direct URL | Visiting `/room/:code` then going home adds/updates the list |
| Remove | Remove from list hides row; room still exists for others |
| Missing room | Deleted/invalid room removed from list after failed load |
| Cap | 21st distinct room drops the least recently visited |
| Nickname | Changing nickname does not clear room history (same browser session blob) |
| Tests | `pnpm test` passes in `client/` |
| Style | CSS follows `main.css` import structure; icons via `lucide-react` |

## Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Room history tied to browser only | User on new device must re-join | Document; defer server sync to WorkOS phase |
| Clearing `localStorage` wipes list | User re-enters codes | Acceptable for MVP; same as losing nickname |
| Stale entries until visited | Rare clutter | Prune on 404; optional remove control |
| `roomCode` removal breaks unknown consumers | Low — field unused | Grep repo before merge |
| List grows unbounded | Minor storage | Cap at 20 |

## Rollout Order

1. Types + session helpers + tests (no UI change)
2. `rememberRoom` / `pruneMissingRoom` hooks in pages (list still empty until user navigates)
3. `JoinedRoomList` component + landing page integration
4. CSS polish
5. Docs + manual two-room demo

Do not merge to `main` until Validation passes and merge is explicitly approved per versioning rules.

## Rollback

- **During development:** revert commits on `feat/user-room-list` or abandon the branch.
- **After merge:** revert the merge commit; no database rollback needed (client-only).
- **Session format:** if `joinedRooms` causes parse issues, helpers already default to `[]`; worst case user clears site data.
- **Plan:** if server-side membership is chosen instead, mark this plan `Status: superseded` and create `003-YYYY-MM-DD-<topic>.md` with DB design.

---

**Ready for execution.** Say the word to begin on `feat/user-room-list`.
