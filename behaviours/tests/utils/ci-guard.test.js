'use strict';

const {isCi, findForbiddenOptions, assertNoDebugOptionsInCi} = require('./ci-guard');

describe('ci-guard', () => {
    describe('isCi', () => {
        it.each([
            [{CI: 'true'}],
            [{CI: 'TRUE'}],
            [{GITHUB_ACTIONS: 'true'}],
            [{CI: 'false', GITHUB_ACTIONS: 'true'}]
        ])('returns true for %j', env => {
            expect(isCi(env)).toBe(true);
        });

        it.each([[{}], [{CI: ''}], [{CI: 'false'}], [{CI: '1'}], [{GITHUB_ACTIONS: 'false'}]])(
            'returns false for %j',
            env => {
                expect(isCi(env)).toBe(false);
            }
        );
    });

    describe('findForbiddenOptions', () => {
        it('allows debugging options outside CI', () => {
            expect(findForbiddenOptions({DEBUG_PORT: '9222', IGNORE_HTTPS_ERRORS: 'true'})).toEqual(
                []
            );
        });

        it('lists every debugging option set in CI', () => {
            expect(
                findForbiddenOptions({CI: 'true', DEBUG_PORT: '9222', IGNORE_HTTPS_ERRORS: 'true'})
            ).toEqual(['DEBUG_PORT', 'IGNORE_HTTPS_ERRORS']);
        });

        it('ignores IGNORE_HTTPS_ERRORS unless it is "true"', () => {
            expect(findForbiddenOptions({CI: 'true', IGNORE_HTTPS_ERRORS: 'false'})).toEqual([]);
        });

        it('ignores an empty DEBUG_PORT', () => {
            expect(findForbiddenOptions({CI: 'true', DEBUG_PORT: ''})).toEqual([]);
        });
    });

    describe('assertNoDebugOptionsInCi', () => {
        it('throws naming the forbidden options', () => {
            expect(() =>
                assertNoDebugOptionsInCi({
                    GITHUB_ACTIONS: 'true',
                    DEBUG_PORT: '9222',
                    IGNORE_HTTPS_ERRORS: 'true'
                })
            ).toThrow(
                'Refusing to run in CI with local-only debugging option(s) set: DEBUG_PORT, IGNORE_HTTPS_ERRORS.'
            );
        });

        it('does not throw in CI when no debugging options are set', () => {
            expect(() => assertNoDebugOptionsInCi({CI: 'true'})).not.toThrow();
        });

        it('does not throw outside CI', () => {
            expect(() => assertNoDebugOptionsInCi({DEBUG_PORT: '9222'})).not.toThrow();
        });
    });
});
