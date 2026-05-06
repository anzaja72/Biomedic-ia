# Security Specification - SIGEB Biomedical Management

## 1. Data Invariants
- A user must have a profile document in `/users/{uid}` with a valid `role`.
- Every `Equipment` asset must have a unique `series` and a valid `status`.
- `MaintenanceSchedule` must be linked to a valid `equipmentId`.
- `MaintenanceRecord` must be linked to a valid `equipmentId` and `techId` (the tech who performed it).
- Checklist templates are reference data and should only be modified by admins.

## 2. The "Dirty Dozen" Payloads

### Identity Spoofing
1. **P1 (User Spoofing):** Attempt to create a user profile with a different `uid` than the authenticated user.
2. **P2 (Admin Escalation):** Attempt to update own `role` from 'tech' to 'admin'.

### Integrity Violations
3. **P3 (Shadow Fields):** Create an equipment document with an extra field `isSystemVerified: true`.
4. **P4 (Invalid Status):** Update equipment status to `broken_beyond_repair` (not in enum).
5. **P5 (Gigantic Payload):** Attempt to save a 2MB string in the `notes` field of a maintenance record.

### Path Variable Hardening
6. **P6 (ID Injection):** Attempt to access `/equipment/%2E%2E%2Fusers%2FadminID` (traversal attempt).
7. **P7 (Junk ID):** Attempt to create a document with a 2KB junk string as ID.

### Relational Sync
8. **P8 (Orphaned Record):** Create a maintenance schedule for a non-existent `equipmentId`.
9. **P9 (Identity Mismatch):** Create a maintenance record where `techId` is NOT the `request.auth.uid`.

### State & Temporal
10. **P10 (Static Timestamp):** Attempt to set `createdAt` to a date in the past instead of `serverTimestamp()`.
11. **P11 (Immutable Violation):** Attempt to change the `originalOwnerId` or `acquisitionDate` after creation.

### PII Leakage
12. **P12 (Unauthorized PII Read):** Authenticated user (non-admin/non-owner) attempting to read another user's private data.

## 3. Test Runner Configuration (Summary)
The `firestore.rules.test.ts` (conceptual) will verify:
- `LIST` operations on `equipment` only return results if user is a member of the health organization team.
- `UPDATE` operations on `status` are restricted by role.
- `DELETE` is globally denied except for specific admin scenarios.
- `isValidEquipment()` is executed on every write.
