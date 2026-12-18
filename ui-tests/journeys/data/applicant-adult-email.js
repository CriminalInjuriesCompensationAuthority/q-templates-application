'use strict';

// J1 journey data: an adult applying for themselves, unauthenticated, email contact.
// Based on behaviours/tests/features/feature_files/applicant/applicant-adult-email.feature.

const {TEST_EMAIL_ADDRESS, TEST_TELEPHONE_NUMBER, dateDaysAgo} = require('../../support/test-data');

module.exports = [
    {
        section: 'p-applicant-who-are-you-applying-for',
        answers: {'q-applicant-who-are-you-applying-for': 'myself'}
    },
    {
        section: 'p-applicant-are-you-18-or-over',
        answers: {'q-applicant-are-you-18-or-over': 'true'}
    },
    {
        section: 'p--was-the-crime-reported-to-police',
        answers: {'q--was-the-crime-reported-to-police': 'true'}
    },
    {section: 'p--context-crime-ref-no'},
    {section: 'p-applicant-fatal-claim', answers: {'q-applicant-fatal-claim': 'false'}},
    {
        section: 'p-applicant-applied-before-for-this-crime',
        answers: {'q-applicant-applied-before-for-this-crime': 'false'}
    },
    {
        section: 'p-applicant-someone-else-applied-before-for-this-crime',
        answers: {'q-applicant-someone-else-applied-before-for-this-crime': 'dont-know'}
    },
    {
        section: 'p--new-application',
        answers: {'q-new-application': 'continue'},
        expectTaskCompleted: 't-about-application'
    },

    {task: 't_applicant_personal-details'},
    {section: 'p--context-applicant-details'},
    {
        section: 'p-applicant-enter-your-name',
        answers: {
            'q-applicant-title': 'Mx',
            'q-applicant-first-name': 'Test',
            'q-applicant-last-name': 'UiAutomation'
        }
    },
    {
        section: 'p-applicant-have-you-been-known-by-any-other-names',
        answers: {'q-applicant-have-you-been-known-by-any-other-names': 'false'}
    },
    {
        section: 'p-applicant-enter-your-date-of-birth',
        answers: {'q-applicant-enter-your-date-of-birth': '01 01 1990'}
    },
    {
        section: 'p-applicant-contact-preference',
        answers: {
            'q-applicant-contact-preference': 'E',
            'q-applicant-enter-your-email-address': TEST_EMAIL_ADDRESS
        }
    },
    {
        section: 'p-applicant-enter-your-address',
        answers: {
            'q-applicant-building-and-street': '10 Test Street',
            'q-applicant-town-or-city': 'Glasgow',
            'q-applicant-postcode': 'G1 1AA'
        }
    },
    {
        section: 'p-applicant-enter-your-telephone-number',
        answers: {'q-applicant-enter-your-telephone-number': TEST_TELEPHONE_NUMBER},
        expectTaskCompleted: 't_applicant_personal-details'
    },

    {task: 't_applicant_residency-and-nationality'},
    {section: 'p--context-residency-and-nationality'},
    {
        section: 'p-applicant-british-citizen',
        answers: {'q-applicant-british-citizen': 'true'},
        expectTaskCompleted: 't_applicant_residency-and-nationality'
    },

    {task: 't_applicant_about-the-crime'},
    {section: 'p--before-you-continue'},
    {
        section: 'p-applicant-did-the-crime-happen-once-or-over-time',
        answers: {'q-applicant-did-the-crime-happen-once-or-over-time': 'once'}
    },
    {
        section: 'p-applicant-when-did-the-crime-happen',
        // Relative dates keep the crime within the 2-year time limit as time passes
        answers: {'q-applicant-when-did-the-crime-happen': dateDaysAgo(60)}
    },
    {
        section: 'p-applicant-where-did-the-crime-happen',
        answers: {'q-applicant-where-did-the-crime-happen': 'wales'}
    },
    {
        section: 'p-applicant-where-in-wales-did-it-happen',
        answers: {
            'q-applicant-welsh-town-or-city': 'Cardiff',
            'q-applicant-welsh-location': 'Central'
        }
    },
    {
        section: 'p--when-was-the-crime-reported-to-police',
        answers: {'q--when-was-the-crime-reported-to-police': dateDaysAgo(59)}
    },
    {
        section: 'p--which-police-force-is-investigating-the-crime',
        answers: {'q-police-force-id': '10000140'}
    },
    {
        section: 'p--whats-the-crime-reference-number',
        answers: {'q--whats-the-crime-reference-number': 'CR123456'}
    },
    {section: 'p-applicant-incident-type', answers: {'q-applicant-incident-type': 'PHYS'}},
    {
        section: 'p-applicant-describe-incident',
        answers: {'q-applicant-describe-incident': 'false'},
        expectTaskCompleted: 't_applicant_about-the-crime'
    },

    {task: 't_offender_about-the-offender'},
    {section: 'p--context-offender'},
    {
        section: 'p-offender-do-you-know-the-name-of-the-offender',
        answers: {'q-offender-do-you-know-the-name-of-the-offender': 'false'},
        expectTaskCompleted: 't_offender_about-the-offender'
    },

    {task: 't_applicant_about-injuries'},
    {section: 'p--context-physical-injuries'},
    {
        section: 'p-applicant-are-you-claiming-for-physical-injuries',
        answers: {'q-applicant-are-you-claiming-for-physical-injuries': 'true'}
    },
    {section: 'p-applicant-physical-injury', answers: {'q-applicant-physical-injury': 'upper'}},
    {
        section: 'p-applicant-physical-injury-upper',
        answers: {'q-applicant-physical-injury-upper': 'head'}
    },
    {
        section: 'p-applicant-physical-injury-upper-head',
        answers: {'q-applicant-physical-injuries': 'phyinj-146'}
    },
    {section: 'p-applicant-infections', answers: {'q-applicant-infections': 'no'}},
    {section: 'p--context-pregnancy'},
    {section: 'p-applicant-pregnancy-loss', answers: {'q-applicant-pregnancy-loss': 'no'}},
    {section: 'p--context-dmi-details'},
    {
        section: 'p-applicant-do-you-have-disabling-mental-injury',
        answers: {'q-applicant-do-you-have-disabling-mental-injury': 'true'}
    },
    {
        section: 'p-applicant-mental-injury-duration',
        answers: {'q-applicant-mental-injury-duration': 'true'},
        expectTaskCompleted: 't_applicant_about-injuries'
    },

    {task: 't_applicant_impact-of-injuries'},
    {section: 'p--context-crime-impact'},
    {
        section: 'p-applicant-job-when-crime-happened',
        answers: {'q-applicant-job-when-crime-happened': 'true'}
    },
    {section: 'p-applicant-unable-to-work', answers: {'q-applicant-unable-to-work': 'false'}},
    {
        section: 'p-applicant-affect-on-daily-life-dmi',
        answers: {
            'q-applicant-affect-on-daily-life-dmi': 'UI test: how the injuries have affected me'
        },
        expectTaskCompleted: 't_applicant_impact-of-injuries'
    },

    {task: 't_applicant_about-treatment'},
    {section: 'p--context-treatment'},
    {
        section: 'p-applicant-treatment-for-physical-injuries',
        answers: {
            'q-applicant-treatment-for-physical-injuries': 'UI test: physical injury treatment'
        }
    },
    {
        section: 'p-applicant-select-treatments',
        answers: {'q-applicant-select-treatments-dmi': 'cbt'}
    },
    {
        section: 'p-applicant-has-your-treatment-finished-dmi',
        answers: {'q-applicant-has-your-treatment-finished-dmi': 'true'}
    },
    {
        section: 'p-applicant-are-you-registered-with-gp',
        answers: {'q-applicant-are-you-registered-with-gp': 'true'}
    },
    {
        section: 'p-applicant-have-you-seen-a-gp',
        answers: {'q-applicant-have-you-seen-a-gp': 'true'}
    },
    {
        section: 'p-gp-enter-your-address',
        answers: {
            'q-gp-organisation-name': 'Test GP Practice',
            'q-gp-building-and-street': '1 Surgery Road',
            'q-gp-town-or-city': 'Glasgow',
            'q-gp-postcode': 'G1 1AB'
        }
    },
    {section: 'p-applicant-dentist-visited', answers: {'q-applicant-dentist-visited': 'true'}},
    {
        section: 'p-applicant-dentist-address',
        answers: {
            'q-applicant-dentist-organisation-name': 'Test Dental Practice',
            'q-applicant-dentist-address-building-and-street': '2 Dental Road',
            'q-applicant-dentist-address-town-or-city': 'Glasgow',
            'q-applicant-dentist-address-postcode': 'G1 1AC'
        }
    },
    {section: 'p-applicant-medical-help', answers: {'q-applicant-medical-help': 'true'}},
    {
        section: 'p-applicant-treatment-address',
        answers: {
            'q-applicant-treatment-organisation-name': 'Test Hospital',
            'q-applicant-treatment-building-and-street': '3 Hospital Road',
            'q-applicant-treatment-town-or-city': 'Glasgow',
            'q-applicant-treatment-postcode': 'G1 1AD'
        },
        expectTaskCompleted: 't_applicant_about-treatment'
    },

    {task: 't_applicant_other-compensation'},
    {section: 'p--context-compensation'},
    {
        section: 'p-applicant-have-you-applied-to-us-before',
        answers: {'q-applicant-have-you-applied-to-us-before': 'false'}
    },
    {
        section: 'p-applicant-have-you-applied-for-or-received-any-other-compensation',
        answers: {'q-applicant-have-you-applied-for-or-received-any-other-compensation': 'false'}
    },
    {
        section: 'p-applicant-applied-for-other-compensation-briefly-explain-why-not',
        answers: {
            'q-applicant-applied-for-other-compensation-briefly-explain-why-not':
                'UI test: did not apply for other compensation'
        },
        expectTaskCompleted: 't_applicant_other-compensation'
    },

    {task: 't_applicant_additional-information'},
    {section: 'p--context-additional-info'},
    {
        section: 'p-applicant-provide-additional-information',
        answers: {'q-applicant-provide-additional-information': 'false'},
        expectTaskCompleted: 't_applicant_additional-information'
    },

    {task: 't-check-your-answers'},
    {section: 'p--check-your-answers'},
    {section: 'p--context-paying-awards'},
    {section: 'p-applicant-declaration', answers: {'q-applicant-declaration': 'i-agree'}}
];
