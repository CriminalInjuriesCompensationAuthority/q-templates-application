'use strict';

const withOneLoginEmail = require('./withOneLoginEmail');

describe('withOneLoginEmail', () => {
    it('sets up the email-only contact preference without losing the manual choices', () => {
        const email = 'q-applicant-enter-your-email-address';
        const preference = 'q-applicant-contact-preference';
        const choices = [
            {itemValue: 'E', componentIds: [email]},
            {itemValue: 'T', componentIds: ['phone']}
        ];
        const definition = {
            section: {
                schema: {
                    properties: {[email]: {title: 'Email'}, [preference]: {}},
                    definitions: {
                        [`if-email-then-${email}-is-required`]: {
                            then: {errorMessage: {required: {[email]: 'Enter an email address'}}}
                        }
                    },
                    options: {
                        outputOrder: [preference],
                        properties: {
                            [preference]: {options: {conditionalComponentMap: choices}}
                        }
                    }
                }
            }
        };

        withOneLoginEmail(definition, email);

        const {schema} = definition.section;
        const emailOnly = [
            'and',
            ['==', '$.answers.owner.one-login-email-eligible', true],
            ['==', '$.answers.owner.is-authenticated', true]
        ];
        expect(schema.options.oneLoginEmailOnly).toBe(true);
        expect(schema.options.outputOrder).toEqual([
            '|cond',
            emailOnly,
            [email],
            true,
            [preference]
        ]);
        expect(schema.options.properties[preference].options.conditionalComponentMap).toEqual([
            '|cond',
            emailOnly,
            [choices[1]],
            true,
            choices
        ]);
    });

    it('makes a standalone email read-only only when an eligible verified email exists', () => {
        const email = 'q-applicant-enter-your-email-address';
        const definition = {section: {schema: {properties: {[email]: {title: 'Email'}}}}};

        withOneLoginEmail(definition, email, true);

        const options = definition.section.schema.options.properties[email].options.macroOptions;
        expect(options.type).toEqual([
            '|cond',
            [
                'and',
                ['==', '$.answers.owner.one-login-email-eligible', true],
                '$.answers.owner.one-login-verified-email'
            ],
            'hidden',
            true,
            'email'
        ]);
    });
});
