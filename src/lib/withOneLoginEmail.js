'use strict';

function withOneLoginEmail(definition, emailField, standalone = false) {
    const {section} = definition;
    const {schema} = section;
    schema.options = schema.options || {};
    schema.options.properties = schema.options.properties || {};
    const missingEmail = 'Your One Login email is not available. Try signing in again.';
    const hasVerifiedEmail = [
        'and',
        ['==', '$.answers.owner.one-login-email-eligible', true],
        '$.answers.owner.one-login-verified-email'
    ];
    const whenVerified = (verified, manual) => ['|cond', hasVerifiedEmail, verified, true, manual];
    const emailOnly = [
        'and',
        ['==', '$.answers.owner.one-login-email-eligible', true],
        ['==', '$.answers.owner.is-authenticated', true]
    ];
    const whenEmailOnly = (authenticated, manual) => [
        '|cond',
        emailOnly,
        authenticated,
        true,
        manual
    ];

    section.l10n = {
        vars: {lng: 'en', ns: 'one-login-email'},
        translations: [
            {
                language: 'en',
                namespace: 'one-login-email',
                resources: {
                    explanation:
                        '<p class="govuk-body">Where possible, we’ll use the email address linked to your One Login account to contact you about your application.</p>',
                    emailOnly:
                        '<p class="govuk-body">Where possible, we’ll use the email address linked to your One Login account</p>',
                    missingEmail: `<p class="govuk-body">${missingEmail}</p>`,
                    empty: ''
                }
            }
        ]
    };

    if (standalone) {
        const field = schema.properties[emailField];
        field.title = whenVerified('Your One Login email address', field.title);
        field.description = whenVerified('', field.description);
    } else {
        const field = schema.properties[emailField];
        field.title = whenEmailOnly('How we’ll contact you', field.title);
        field.description = whenEmailOnly('', field.description || '');
        const preferenceField = Object.keys(schema.properties).find(fieldName =>
            fieldName.endsWith('-contact-preference')
        );
        schema.definitions[`if-email-then-${emailField}-is-required`].then.errorMessage.required[
            emailField
        ] = whenEmailOnly(missingEmail, 'Enter an email address');
        schema.options.oneLoginEmailOnly = true;
        schema.options.outputOrder = whenEmailOnly([emailField], schema.options.outputOrder);
        schema.options.properties[preferenceField].options.conditionalComponentMap = whenEmailOnly(
            schema.options.properties[preferenceField].options.conditionalComponentMap.filter(
                mapping => !mapping.componentIds.includes(emailField)
            ),
            schema.options.properties[preferenceField].options.conditionalComponentMap
        );
    }

    const fieldOptions = schema.options.properties;
    fieldOptions[emailField] = fieldOptions[emailField] || {options: {}};
    fieldOptions[emailField].options.macroOptions = {
        ...fieldOptions[emailField].options.macroOptions,
        type: standalone ? whenVerified('hidden', 'email') : whenEmailOnly('hidden', 'email'),
        label: {
            classes: ''
        },
        inputWrapper: {
            classes: standalone
                ? whenVerified('govuk-!-display-block govuk-body govuk-!-font-weight-bold', '')
                : whenEmailOnly('govuk-!-display-block govuk-body govuk-!-font-weight-bold', '')
        },
        formGroup: {
            beforeInput: {
                html: standalone
                    ? ['|l10nt', hasVerifiedEmail, 'explanation', true, 'empty']
                    : [
                          '|l10nt',
                          ['and', emailOnly, hasVerifiedEmail],
                          'emailOnly',
                          emailOnly,
                          'missingEmail',
                          true,
                          'empty'
                      ]
            },
            afterInput: {
                text: standalone
                    ? whenVerified('||/answers/owner/one-login-verified-email||', '')
                    : whenEmailOnly('||/answers/owner/one-login-verified-email||', '')
            }
        }
    };

    return definition;
}

module.exports = withOneLoginEmail;
