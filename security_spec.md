# Security Specification & Threat Model — FORCEWELL AI

## 1. Data Invariants
1. **Strict Individual Confidentiality**: Individual `voluntary_assessments` and `wellbeing_journals` are owned exclusively by the creating participant (`userId == request.auth.uid`). Welfare officers and admins cannot query, list, or read individual assessment or journal documents.
2. **No Self-Assigned Officer Privileges**: Users creating `/users/{userId}` can only assign `role: "personnel"` unless they are a verified bootstrapped welfare officer (`admins` collection or verified officer email). Personnel cannot elevate their `role` via updates.
3. **Immutable Audit Trail**: `audit_logs` records can only be created with `actorUid == request.auth.uid` and `createdAt == request.time`. Updates and deletions are unconditionally denied.
4. **Support Request State Integrity**: Personnel can only create `support_requests` in `status: "Requested"` with empty `officerResponse` and `scheduledSlot`. Only verified Welfare Officers can transition status (`Requested` -> `Scheduled` -> `Completed`) and set response/scheduling fields, and terminal `Completed` state is locked unless updated by an officer.
5. **K-Anonymized Aggregate Isolation**: Welfare analytics read `aggregate_metrics` without individual user identifiers. Application layer enforces minimum group-size threshold `k >= 5` before displaying any cohort metrics.
6. **Verified Email Requirement**: All authenticated writes require `request.auth.token.email_verified == true`.

## 2. "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation**: Creating `/users/attackerUid` with `{ role: "welfare_officer" }` as a non-admin user -> `PERMISSION_DENIED`.
2. **Profile Role Mutation**: Updating `/users/attackerUid` changing `role` from `"personnel"` to `"welfare_officer"` -> `PERMISSION_DENIED`.
3. **Admin Snooping on Private Assessment**: Bootstrapped welfare officer calling `get` or `list` on `/voluntary_assessments` for another user's `userId` -> `PERMISSION_DENIED`.
4. **Admin Snooping on Private Journal**: Bootstrapped welfare officer calling `get` or `list` on `/wellbeing_journals` for another user's `userId` -> `PERMISSION_DENIED`.
5. **Spoofed Owner on Assessment Create**: Creating `/voluntary_assessments/a1` with `userId: "victimUid"` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Creating `/wellbeing_journals/j1` with extra field `isFlagged: true` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Creating `/voluntary_assessments/a1` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
8. **Oversized Document ID Poisoning**: Creating `/wellbeing_journals/<200-char-id>` -> `PERMISSION_DENIED`.
9. **Oversized Payload DoW**: Creating `/wellbeing_journals/j1` with `entryText` > 2000 characters -> `PERMISSION_DENIED`.
10. **Support Request State Shortcutting**: Personnel creating `/support_requests/s1` directly with `status: "Completed"` -> `PERMISSION_DENIED`.
11. **Audit Log Tampering**: Welfare officer attempting `update` or `delete` on `/audit_logs/l1` -> `PERMISSION_DENIED`.
12. **Unfiltered List Scraping**: Signed-in personnel calling `list` on `/voluntary_assessments` without filtering to `userId == request.auth.uid` -> `PERMISSION_DENIED`.
