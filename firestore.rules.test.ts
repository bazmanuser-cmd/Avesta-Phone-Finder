/**
 * Adversarial Security Rules Verification Specification for Avesta Phone Finder.
 * Verifies the Dirty Dozen payloads against firestore.rules expectations.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated Profile Read', path: '/users/user123', op: 'get', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-User Profile Read', path: '/users/userB', op: 'get', actor: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'User Collection Enumeration', path: '/users', op: 'list', actor: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Identity Spoofing on Create', path: '/users/userA', op: 'create', actor: 'userA', payload: { uid: 'userB' }, expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow Field Injection', path: '/users/userA', op: 'create', actor: 'userA', payload: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Client-Forged Timestamp', path: '/users/userA', op: 'create', actor: 'userA', payload: { createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Immutable Field Mutation', path: '/users/userA', op: 'update', actor: 'userA', payload: { uid: 'other' }, expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Orphan Report Creation', path: '/users/userA/reports/rep1', op: 'create', actor: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Cross-User Report Write', path: '/users/userB/reports/rep1', op: 'create', actor: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Oversized ID Poisoning', path: '/users/userA/reports/oversized_id', op: 'create', actor: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded Array Exhaustion', path: '/users/userA/reports/rep1', op: 'create', actor: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Type Poisoning in Results Array', path: '/users/userA/reports/rep1', op: 'create', actor: 'userA', payload: { results: ['invalid'] }, expected: 'PERMISSION_DENIED' },
] as const;
