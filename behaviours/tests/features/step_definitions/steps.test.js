'use strict';

/* eslint-disable global-require */
jest.mock('@cucumber/cucumber', () => ({
    Given: jest.fn(),
    When: jest.fn(),
    Then: jest.fn(),
    Before: jest.fn(),
    After: jest.fn(),
    BeforeAll: jest.fn(),
    AfterAll: jest.fn(),
    setDefaultTimeout: jest.fn(),
    defineParameterType: jest.fn()
}));
jest.mock('../utils/templates', () => ({'sexual-assault': jest.fn(() => ({sections: []}))}));
jest.mock('../utils/stateTracker', () => ({}));
jest.mock('../utils/fixtureComparer', () => ({}));
jest.mock('./routerStepFunctions', () => ({}));
jest.mock('./dcsStepFunctions', () => ({}));
jest.mock('./cwStepFunctions', () => ({before: jest.fn(), takeScreenshot: jest.fn()}));
jest.mock('../../../env/default/test.secrets', () => jest.fn(() => ({})), {virtual: true});

describe('failure inspection hook', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        jest.resetModules();
        process.env = {...originalEnv};
        delete process.env.PAUSE_ON_FAILURE;
        delete process.env.PAUSE_ON_FAILURE_MINUTES;
        delete process.env.CI;
        delete process.env.GITHUB_ACTIONS;
    });

    afterEach(() => {
        process.env = originalEnv;
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it.each([
        [{}, 60000],
        [{PAUSE_ON_FAILURE: 'true', CI: 'true'}, 60000],
        [{PAUSE_ON_FAILURE: 'true', PAUSE_ON_FAILURE_MINUTES: '2'}, 180000]
    ])('sets a bounded timeout for %j', (env, expectedTimeout) => {
        Object.assign(process.env, env);
        const {After} = require('@cucumber/cucumber');
        require('./steps');

        expect(After.mock.calls[0][0]).toEqual({timeout: expectedTimeout});
    });

    it('rejects a pause duration too large for Node timers', () => {
        process.env.PAUSE_ON_FAILURE = 'true';
        process.env.PAUSE_ON_FAILURE_MINUTES = 'Infinity';

        expect(() => require('./steps')).toThrow('PAUSE_ON_FAILURE_MINUTES is too large');
    });

    it('pauses even if the screenshot fails, then reports that failure', async () => {
        process.env.PAUSE_ON_FAILURE = 'true';
        process.env.PAUSE_ON_FAILURE_MINUTES = '1';
        jest.useFakeTimers();
        let notifyPause;
        const paused = new Promise(resolve => {
            notifyPause = resolve;
        });
        jest.spyOn(console, 'log').mockImplementation(message => {
            if (message.includes('Paused on failure at http://localhost/failed')) {
                notifyPause();
            }
        });
        const {BeforeAll, After} = require('@cucumber/cucumber');
        const cwSteps = require('./cwStepFunctions');
        const page = {url: () => 'http://localhost/failed'};
        const screenshotError = new Error('Screenshot failed');
        cwSteps.before.mockImplementation(async testObject => {
            Object.assign(testObject, {page});
        });
        cwSteps.takeScreenshot.mockRejectedValue(screenshotError);
        require('./steps');
        await BeforeAll.mock.calls[0][0].call({parameters: {target: 'cw'}});

        const result = After.mock.calls[0][1]({
            result: {status: 'FAILED'},
            pickle: {uri: 'journey.feature', name: 'failed page'}
        });
        const caught = result.catch(error => error);
        const didPause = await Promise.race([paused.then(() => true), caught.then(() => false)]);
        expect(didPause).toBe(true);
        expect(cwSteps.takeScreenshot).toHaveBeenCalledWith(page, 'page');
        expect(jest.getTimerCount()).toBe(1);
        jest.runAllTimers();
        expect(await caught).toBe(screenshotError);
    });
});
