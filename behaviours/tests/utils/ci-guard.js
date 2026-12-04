'use strict';

// Debugging options that must never be active in a CI pipeline. Each is only safe on a developer's
// own machine: DEBUG_PORT hands control of the browser to anything that can reach the port, and
// IGNORE_HTTPS_ERRORS turns off TLS certificate checking.
const LOCAL_ONLY_OPTIONS = [
    {name: 'DEBUG_PORT', isSet: env => Boolean(env.DEBUG_PORT)},
    {name: 'IGNORE_HTTPS_ERRORS', isSet: env => env.IGNORE_HTTPS_ERRORS === 'true'}
];

// GitHub Actions sets CI=true and GITHUB_ACTIONS=true. CI is matched case-insensitively.
function isCi(env = process.env) {
    return String(env.CI).toLowerCase() === 'true' || env.GITHUB_ACTIONS === 'true';
}

function findForbiddenOptions(env = process.env) {
    if (!isCi(env)) {
        return [];
    }
    return LOCAL_ONLY_OPTIONS.filter(option => option.isSet(env)).map(option => option.name);
}

// Throws when running in CI with any local-only debugging option set.
function assertNoDebugOptionsInCi(env = process.env) {
    const forbidden = findForbiddenOptions(env);
    if (forbidden.length > 0) {
        const names = forbidden.join(', ');
        throw new Error(
            `Refusing to run in CI with local-only debugging option(s) set: ${names}. Remove them from the workflow or environment.`
        );
    }
}

module.exports = {isCi, findForbiddenOptions, assertNoDebugOptionsInCi};
