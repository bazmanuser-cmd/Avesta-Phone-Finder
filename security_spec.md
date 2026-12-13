# Security Specification — Avesta Phone Finder

## 1. Data Invariants
1. **Strict Owner Isolation (PII & Reports):** A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the authenticated user whose `request.auth.uid == userId`. No cross-user reads or list operations are permitted.
2. **Master Gate on Subcollection:** A `SearchReport` at `/users/{userId}/reports/{reportId}` belongs strictly to the parent `/users/{userId}` document (`exists()` check on parent) and `ownerId` must match both `request.auth.uid` and `{userId}`.
3. **Immutable Identity & Timestamps:** `uid`, `ownerId`, and `createdAt` cannot be modified after creation. All `createdAt` and `updatedAt` fields must match `request.time`.
4. **Bounded Payloads:** All strings and arrays enforce strict `.size()` bounds (`results.size() <= 40`, `query.size() <= 200`, `summary.size() <= 2000`, `id.size() <= 128` matching `^[a-zA-Z0-9_\-]+$`).
5. **No Shadow Fields:** Both `create` and `update` reject unexpected keys via `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Profile Read:** Anonymous client attempts `get /users/user123` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Read:** `userA` attempts `get /users/userB` -> `PERMISSION_DENIED`.
3. **User Collection Enumeration:** `userA` attempts `list /users` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Profile Create:** `userA` sends `{ uid: "userB", ... }` to `/users/userA` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Profile:** `userA` sends `{ ..., isAdmin: true }` to `/users/userA` -> `PERMISSION_DENIED`.
6. **Client-Forged Timestamp:** `userA` sends `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
7. **Mutating Immutable `uid` or `createdAt`:** `userA` updates `/users/userA` changing `uid` or `createdAt` -> `PERMISSION_DENIED`.
8. **Orphan Report Creation:** `userA` creates `/users/userA/reports/rep1` when `/users/userA` parent does not exist -> `PERMISSION_DENIED`.
9. **Cross-User Report Write:** `userA` writes `/users/userB/reports/rep1` with `ownerId: "userA"` -> `PERMISSION_DENIED`.
10. **Oversized ID Poisoning:** `userA` creates `/users/userA/reports/${'a'.repeat(200)}` -> `PERMISSION_DENIED`.
11. **Unbounded Results Array Exhaustion:** `userA` sends `results` array with 45 items (`> 40`) -> `PERMISSION_DENIED`.
12. **Type Poisoning in Results Array:** `userA` sends `results: ["not-a-map"]` -> `PERMISSION_DENIED`.
