import test from 'node:test';
import assert from 'node:assert/strict';
import {
    createSessionToken,
    hashPassword,
    isSessionTokenRevoked,
    revokeSessionToken,
    validateSignInInput,
    validateSignUpInput,
    verifyPassword,
    verifySessionToken,
} from "./authService.js";
test('hashPassword and verifyPassword authenticate correct password and reject wrong password', () => {
    const hash1 = hashPassword('SuperSecure!2026');
    const hash2 = hashPassword('SuperSecure!2026');
    assert.notEqual(hash1, hash2, 'Each password hash must use a unique random salt');
    assert.equal(verifyPassword('SuperSecure!2026', hash1), true);
    assert.equal(verifyPassword('WrongPassword!2026', hash1), false);
    assert.equal(verifyPassword('SuperSecure!2026', 'invalid-hash-format'), false);
});
test('createSessionToken and verifySessionToken validate signature and reject tampering or expiry', () => {
    const secret = 'unit-test-hmac-secret-key-2026';
    const token = createSessionToken('usr_123', 'alex@example.com', secret, 60_000);
    const valid = verifySessionToken(token, secret, Date.now());
    assert.ok(valid);
    assert.equal(valid.sub, 'usr_123');
    assert.equal(valid.email, 'alex@example.com');
    const tampered = `${token.slice(0, -2)}xx`;
    assert.equal(verifySessionToken(tampered, secret, Date.now()), null);
    assert.equal(verifySessionToken(token, 'wrong-secret', Date.now()), null);
    assert.equal(verifySessionToken(token, secret, Date.now() + 120_000), null);
});
test('revokeSessionToken marks Bearer token revoked until expiry', () => {
    const secret = 'unit-test-hmac-secret-key-2026';
    const token = createSessionToken('usr_999', 'revoke@example.com', secret, 60_000);
    assert.equal(isSessionTokenRevoked(token), false);
    const exp = Date.now() + 60_000;
    revokeSessionToken(token, exp);
    assert.equal(isSessionTokenRevoked(token, Date.now()), true);
    assert.equal(isSessionTokenRevoked(token, exp + 1000), false);
});
test('validateSignUpInput and validateSignInInput reject malformed emails and short passwords', () => {
    const badEmail = validateSignUpInput({
        fullName: 'Alex Chen',
        email: 'not-an-email',
        password: 'Password123!',
    });
    assert.equal(badEmail.ok, false);
    const shortPass = validateSignUpInput({
        fullName: 'Alex Chen',
        email: 'alex@example.com',
        password: 'short',
    });
    assert.equal(shortPass.ok, false);
    const valid = validateSignUpInput({
        fullName: '  Alex Chen ',
        email: 'ALEX@Example.com',
        password: 'StrongPassword99',
        preferredLanguage: 'cpp',
        dailyGoalMinutes: 60,
        selfReportedStrongAreas: ['arrays', 'not-a-topic'],
    });
    assert.equal(valid.ok, true);
    if (valid.ok) {
        assert.equal(valid.data.fullName, 'Alex Chen');
        assert.equal(valid.data.email, 'alex@example.com');
        assert.equal(valid.data.preferredLanguage, 'cpp');
        assert.deepEqual(valid.data.selfReportedStrongAreas, ['arrays']);
    }
    const badSignIn = validateSignInInput({ email: 'bad', password: '' });
    assert.equal(badSignIn.ok, false);
});
