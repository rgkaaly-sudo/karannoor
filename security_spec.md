# Security Specification — Karanoor Firebase Rules

## 1. Data Invariants
1. A `/students/{studentId}` document belongs strictly to the authenticated user whose `request.auth.uid == studentId` and `request.auth.token.email_verified == true`.
2. PII (`email`, `photoUrl`, personal study stats) is never readable by other users (`allow list: if false; allow get: if isSignedIn() && isOwner(studentId)`).
3. `uid` and `createdAt` are immutable once created. `createdAt` and `updatedAt` must always match `request.time`.
4. `selectedClass` is strictly constrained to integers `1..12`, `score` to `0..1000000`, `streak` to `1..10000`, and `bookmarks`/`completedChapters` lists to `<= 200` entries.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/students/user123`.
2. Authenticated user `alice` reading `/students/bob` (PII cross-user read).
3. Authenticated user `alice` running `list` query on `/students` collection.
4. Create `/students/alice` with `uid: "bob"` (Identity Spoofing).
5. Create `/students/alice` with unverified email (`email_verified: false`).
6. Create `/students/alice` with extra shadow field `isAdmin: true` (Shadow Update/Create).
7. Create `/students/alice` with `selectedClass: 99` or `score: -50` (Value Boundary Bypass).
8. Create `/students/alice` with client-forged `createdAt` timestamp != `request.time`.
9. Update `/students/alice` attempting to mutate `uid` or `createdAt` (Immortal Field Violation).
10. Update `/students/alice` with 201 items in `bookmarks` or non-string item `[123]` (Array Exhaustion/Type Poisoning).
11. Document ID path poisoning with 200-char invalid ID `/students/!@#$...`.
12. Delete `/students/alice` without ownership or any write to unknown collection `/admins/alice`.
