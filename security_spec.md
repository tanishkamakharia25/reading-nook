# Security Specification — the reading nook.

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside explicitly declared private collections (`/users/{userId}`, `/users/{userId}/books/{bookId}`, `/users/{userId}/books/{bookId}/journal/{entryId}`, `/users/{userId}/books/{bookId}/lore/{loreId}`, `/users/{userId}/books/{bookId}/milestones/{milestoneId}`) is unconditionally denied for read and write.
2. **Verified Owner Isolation**: Private user profiles, books, reading journals, cast & lore entries, and reading milestones require `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`.
3. **Master Gate Parent Checks**:
   - Books cannot be created unless `/users/{request.auth.uid}` exists.
   - Journal entries, cast & lore entries, and milestone entries cannot be created unless their parent `/users/{userId}/books/{bookId}` document exists.
4. **Immutable Ownership & Temporal Integrity**: `uid`, `ownerId`, `bookId`, `id`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Schema, Half-Star, Custom Genre & Trope Bounds**: Shadow keys are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update. Every string has explicit `.size()` bounds; ratings are restricted to exact half-star increments `[0..5]`; book `genres` are bounded to `1..6` items with every element validated (`1..32` chars, safe genre pattern `^[a-zA-Z0-9][a-zA-Z0-9 &/\-'()]*$`); user profile `customGenres` is bounded to `<= 30` valid genre labels; tropes are bounded to `<= 6` items from strict static allowlists; dates match `YYYY-MM-DD` or `''`; URLs must use `https://`.
6. **Secure List Queries (Query Enforcer)**: Every `allow list` rule evaluates `existing().ownerId == request.auth.uid` without `get()`/`exists()` calls. Listing `/users` is unconditionally denied.

## 2. The Dirty Dozen Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read**: Unauthenticated client attempts `get /users/alice/books/book_1` or `list /users/alice/books/book_1/milestones`.
2. **Unverified email write**: Authenticated user with `email_verified: false` attempts to create `/users/alice/books/book_1/milestones/m_1`.
3. **Cross-user private read (PII Isolation)**: User `bob` attempts `get /users/alice` or `get /users/alice/books/book_1/milestones/m_1`.
4. **Users collection scrape**: User `alice` attempts `list /users`.
5. **Cross-user spoofing (Identity Spoofing)**: User `bob` attempts to create `/users/alice/books/book_1/milestones/m_1` with `{ ownerId: "alice", ... }` or create under his own path with `{ ownerId: "alice" }`.
6. **Orphaned subcollection write (Master Gate)**: User `alice` attempts to create `/users/alice/books/missing_book/milestones/m_1` when the parent book document does not exist.
7. **Shadow field injection (Shadow Update)**: User `alice` attempts to create or update `/users/alice/books/book_1/milestones/m_1` with an extra key `{ isAdmin: true }`.
8. **ID Poisoning**: User `alice` attempts to create `/users/alice/books/book_1/milestones/bad$id with spaces!`.
9. **Oversized string / Custom Genre Denial of Wallet**: User `alice` attempts to write a 60-character custom genre label (exceeds max 32), 31 custom genres on her profile (exceeds max 30), or a 300-character milestone `title` (exceeds max 120).
10. **Invalid trope / Genre injection / Half-star value poisoning**: User `alice` submits `rating: 4.7`, `tropes: ["InjectedTrope"]`, or `genres: ["Fantasy", "<script>alert(1)</script>"]` (index 1 rejected by per-index regex guard).
11. **Malformed date injection**: User `alice` submits `achievedDate: "yesterday"` (fails `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`).
12. **Immutable timestamp / field tamper**: User `alice` attempts to mutate `bookId` or `createdAt` on an existing milestone, or forges `updatedAt != request.time`.
