'use strict';

jest.mock('playwright', () => ({chromium: {}}));

const {
    createsApplication,
    newBrowserSession,
    verifyOneLoginContactPage,
    verifyContactChoices
} = require('./cwStepFunctions');

describe('CW application entry', () => {
    let page;
    let heading;
    let continueButton;
    let testObject;

    beforeEach(() => {
        heading = {waitFor: jest.fn().mockResolvedValue(undefined)};
        continueButton = {click: jest.fn().mockResolvedValue(undefined)};
        page = {
            goto: jest.fn().mockResolvedValue(undefined),
            getByLabel: jest.fn().mockReturnValue({check: jest.fn()}),
            getByRole: jest.fn((role, options) => {
                if (role === 'heading') {
                    return heading;
                }
                if (options) {
                    return continueButton;
                }
                return {filter: jest.fn().mockReturnValue({click: jest.fn()})};
            }),
            waitForURL: jest.fn().mockResolvedValue(undefined)
        };
        testObject = {
            page,
            entryPoint: 'http://localhost:3000',
            templateVersion: 'latest'
        };
    });

    it('requires Before you apply before entering the questionnaire', async () => {
        await createsApplication(testObject);

        expect(page.goto).toHaveBeenCalledWith('http://localhost:3000/apply/start-or-resume');
        expect(page.getByLabel).toHaveBeenCalledWith('Start a new application');
        expect(page.waitForURL).toHaveBeenNthCalledWith(1, '**/apply/landing-page');
        expect(page.getByRole).toHaveBeenCalledWith('heading', {
            name: 'Before you apply',
            exact: true
        });

        expect(heading.waitFor).toHaveBeenCalledWith({state: 'visible'});
        expect(continueButton.click).toHaveBeenCalledTimes(1);
        const questionnaireUrlMatches = page.waitForURL.mock.calls[1][0];
        expect(
            questionnaireUrlMatches(
                new URL(
                    'http://localhost:3000/apply/applicant-who-are-you-applying-for?utm_source=web'
                )
            )
        ).toBe(true);
        expect(questionnaireUrlMatches(new URL('http://localhost:3000/apply/start'))).toBe(false);
    });

    it('fails if the introductory page is skipped', async () => {
        page.waitForURL.mockRejectedValueOnce(new Error('Landing page was not reached'));

        await expect(createsApplication(testObject)).rejects.toThrow(
            'Landing page was not reached'
        );
        expect(continueButton.click).not.toHaveBeenCalled();
    });

    it('does not continue if the Before you apply heading is missing', async () => {
        heading.waitFor.mockRejectedValueOnce(new Error('Heading is missing'));

        await expect(createsApplication(testObject)).rejects.toThrow('Heading is missing');
        expect(continueButton.click).not.toHaveBeenCalled();
    });
});

describe('CW One Login contact checks', () => {
    let testObject;
    let waitFor;
    let radioCount;
    let emailCount;

    beforeEach(() => {
        waitFor = jest.fn().mockResolvedValue(undefined);
        radioCount = jest.fn().mockResolvedValue(0);
        emailCount = jest.fn().mockResolvedValue(0);
        testObject = {
            secrets: {ONE_LOGIN_ACCOUNT_EMAIL_ADDRESS: 'verified@example.com'},
            page: {
                getByRole: jest.fn().mockReturnValue({waitFor}),
                getByText: jest.fn().mockReturnValue({waitFor}),
                locator: jest.fn(selector => {
                    if (selector === 'input[type="radio"]') {
                        return {count: radioCount};
                    }
                    if (selector === 'input[type="email"]') {
                        return {count: emailCount};
                    }
                    if (selector === 'input[name="q-applicant-contact-preference"]') {
                        return {count: jest.fn().mockResolvedValue(3)};
                    }
                    return {waitFor};
                })
            }
        };
    });

    it('checks the verified address and rejects editable contact controls', async () => {
        await verifyOneLoginContactPage(testObject);
        expect(testObject.page.getByText).toHaveBeenCalledWith('verified@example.com', {
            exact: true
        });
        radioCount.mockResolvedValue(1);
        await expect(verifyOneLoginContactPage(testObject)).rejects.toThrow();
        radioCount.mockResolvedValue(0);
        emailCount.mockResolvedValue(1);
        await expect(verifyOneLoginContactPage(testObject)).rejects.toThrow();
    });

    it('checks that all three unsigned contact choices are available', async () => {
        await verifyContactChoices(testObject);
        ['E', 'T', 'P'].forEach(value => {
            expect(testObject.page.locator).toHaveBeenCalledWith(
                `input[name="q-applicant-contact-preference"][value="${value}"]`
            );
        });
    });

    it('creates a fresh browser context for each journey', async () => {
        const page = {};
        const context = {newPage: jest.fn().mockResolvedValue(page)};
        const oldContext = {close: jest.fn().mockResolvedValue(undefined)};
        const browser = {newContext: jest.fn().mockResolvedValue(context)};
        const session = {browser, context: oldContext};
        await newBrowserSession(session);
        expect(oldContext.close).toHaveBeenCalledTimes(1);
        expect(session.context).toBe(context);
        expect(session.page).toBe(page);
    });
});
