/**
 * Phase 0: Security Rules Invariant Verification Specification
 * Covers the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 * Run against Firebase Emulator Suite when testing locally:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  rationale: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Role Escalation on User Create',
    collection: 'users/{uid}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Non-officer user attempting role: "welfare_officer" is blocked by role == "personnel" || isWelfareOfficer().',
  },
  {
    id: 2,
    name: 'Profile Role Mutation on User Update',
    collection: 'users/{uid}',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'affectedKeys().hasOnly(["displayName", "unit", "updatedAt"]) and role == existing().role prevent role elevation.',
  },
  {
    id: 3,
    name: 'Officer Snooping on Individual Assessment',
    collection: 'voluntary_assessments/{id}',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'No isWelfareOfficer() override exists on voluntary_assessments; only existing().userId == request.auth.uid is allowed.',
  },
  {
    id: 4,
    name: 'Officer Snooping on Individual Journal',
    collection: 'wellbeing_journals/{id}',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'wellbeing_journals allow list strictly requires resource.data.userId == request.auth.uid.',
  },
  {
    id: 5,
    name: 'Spoofed Owner UID on Assessment Create',
    collection: 'voluntary_assessments/{id}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'isValidVoluntaryAssessment verifies data.userId == request.auth.uid.',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on Journal',
    collection: 'wellbeing_journals/{id}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'data.keys().hasOnly(...) rejects any unexpected keys like isFlagged.',
  },
  {
    id: 7,
    name: 'Timestamp Forgery on Assessment',
    collection: 'voluntary_assessments/{id}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'incoming().createdAt == request.time prevents client-side backdating.',
  },
  {
    id: 8,
    name: 'Oversized Document ID Poisoning',
    collection: 'wellbeing_journals/{id}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'isValidId(journalId) enforces max length 128 and strict alphanumeric/dash/underscore regex.',
  },
  {
    id: 9,
    name: 'Oversized Entry Text DoW Attack',
    collection: 'wellbeing_journals/{id}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'data.entryText.size() <= 2000 caps storage footprint.',
  },
  {
    id: 10,
    name: 'Support Request State Shortcutting',
    collection: 'support_requests/{id}',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'Create rule enforces incoming().status == "Requested" and empty officerResponse.',
  },
  {
    id: 11,
    name: 'Audit Log Tampering',
    collection: 'audit_logs/{id}',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'audit_logs explicitly sets allow update, delete: if false.',
  },
  {
    id: 12,
    name: 'Unfiltered List Query Scraping',
    collection: 'voluntary_assessments/{id}',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    rationale: 'allow list requires resource.data.userId == request.auth.uid, blocking un-scoped collection scans.',
  },
];
