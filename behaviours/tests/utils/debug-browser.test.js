'use strict';

jest.mock('@playwright/test', () => ({chromium: {launch: jest.fn()}}));

const {chromium} = require('@playwright/test');
const {main} = require('./debug-browser');

describe('debug browser startup', () => {
    let browser;
    let context;
    let page;
    let originalEnv;

    beforeEach(() => {
        originalEnv = process.env;
        process.env = {...originalEnv, CI: 'false', GITHUB_ACTIONS: 'false'};
        page = {goto: jest.fn().mockResolvedValue(undefined)};
        context = {newPage: jest.fn().mockResolvedValue(page)};
        browser = {
            newContext: jest.fn().mockResolvedValue(context),
            close: jest.fn().mockResolvedValue(undefined)
        };
        chromium.launch.mockResolvedValue(browser);
    });

    afterEach(() => {
        process.env = originalEnv;
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });

    it.each(['context', 'page', 'navigation'])(
        'closes the browser when %s setup fails',
        async stage => {
            const error = new Error(`${stage} failed`);
            if (stage === 'context') {
                browser.newContext.mockRejectedValue(error);
            } else if (stage === 'page') {
                context.newPage.mockRejectedValue(error);
            } else {
                page.goto.mockRejectedValue(error);
            }

            await expect(main()).rejects.toBe(error);
            expect(browser.close).toHaveBeenCalledTimes(1);
        }
    );

    it('reports a cleanup failure without hiding the startup failure', async () => {
        const startupError = new Error('Navigation failed');
        page.goto.mockRejectedValue(startupError);
        browser.close.mockRejectedValue(new Error('Close failed'));
        const log = jest.spyOn(console, 'error').mockImplementation(() => {});

        await expect(main()).rejects.toBe(startupError);
        expect(log).toHaveBeenCalledWith('Failed to close debug browser: Close failed');
    });
});
