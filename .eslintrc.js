'use strict';

const config = {
    extends: ['airbnb-base', 'prettier', 'plugin:jest/recommended'],
    env: {
        node: true
    },
    // overwrite airbnb-base to use commonjs instead of ES6 modules
    parserOptions: {
        ecmaVersion: 2021,
        sourceType: 'script',
        ecmaFeatures: {
            modules: false
        }
    },
    rules: {
        'prettier/prettier': ['error'],
        'linebreak-style': ['error', process.platform === 'win32' ? 'windows' : 'unix'],
        curly: ['error', 'all'],
        'jest/expect-expect': ['error'],
        // https://github.com/eslint/eslint/issues/8953#issuecomment-317697474
        strict: ['error', 'safe'],
        'import/extensions': ['off']
    },
    plugins: ['prettier'],
    overrides: [
        {
            // Cucumber behaviour tests and their debugging scripts: test-only code, so they can
            // use devDependencies such as @cucumber/cucumber and @playwright/test
            files: ['behaviours/**/*.js'],
            rules: {
                'import/no-extraneous-dependencies': ['error', {devDependencies: true}]
            }
        }
    ]
};

module.exports = config;
