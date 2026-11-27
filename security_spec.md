# Security Specification — the reading nook.

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside `/users/{userId}` and `/users/{userId}/books/{bookId}` is unconditionally denied for read and write.
2. **Verified Owner Isolation**: Every read and write requires `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`. No user can read, list, create, update, or delete another user's profile or books.
3. **Master Gate Parent Check**: A book document under `/users/{userId}/books/{bookId}` cannot be created unless the parent `/users/{userId}` document exists.
4. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, `id`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Schema & Bounds**: Shadow keys are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update. Every string has explicit `.size()` bounds; `genres` is bounded to 1–6 items from a strict static allowlist; `shopUrl` must start with `https://` and `cover` must be empty or start with `https://`.
6. **Secure List Queries**: `allow list` on `/users/{userId}/books/{bookId}` evaluates `resource.data.ownerId == request.auth.uid` without using `get()` or `exists()`. Listing `/users` is denied.

## 2. The Dirty Dozen Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read**: Unauthenticated client attempts `get /users/alice/books/book-1`.
2. **Unverified email write**: Authenticated user with `email_verified: false` attempts to create `/users/alice/books/book-1`.
3. **Cross-user profile read (PII/Profile Isolation)**: User `bob` attempts `get /users/alice`.
4. **Users collection scrape**: User `alice` attempts `list /users`.
5. **Cross-user book spoofing (Identity Spoofing)**: User `bob` attempts to create `/users/bob/books/book-1` with `{ ownerId: "alice", ... }`.
6. **Orphaned book write (Master Gate)**: User `alice` attempts to create `/users/alice/books/book-1` when `/users/alice` does not exist.
7. **Shadow field injection (Shadow Update)**: User `alice` attempts to create or update `/users/alice/books/book-1` with extra key `{ isAdmin: true }`.
8. **ID Poisoning**: User `alice` attempts to create `/users/alice/books/bad$id with spaces!`.
9. **Oversized string / Denial of Wallet**: User `alice` attempts to write a 500-character `note` (exceeds max 140) or 1000-character `title` (exceeds max 180).
10. **Invalid genre / Array poisoning**: User `alice` submits `genres: ["Fiction", "InjectedGenre"]` or `genres: []`.
11. **URL scheme injection**: User `alice` submits `shopUrl: "javascript:alert(1)"` or `cover: "data:text/html,..."`.
12. **Immutable timestamp / owner tamper**: User `alice` updates `/users/alice/books/book-1` attempting to modify `createdAt` or `ownerId`, or passes a client-forged `updatedAt != request.time`.
