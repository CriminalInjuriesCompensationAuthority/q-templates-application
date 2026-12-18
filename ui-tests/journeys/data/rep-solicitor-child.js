'use strict';

// J2 journey data: a solicitor applying for a child aged 12 or over, unauthenticated, email contact.
// Based on behaviours/tests/features/feature_files/rep/solicitor/rep-solicitor-applicant-child-12-and-over-email.feature,
// changed to cover components J1 doesn't:
//   - crime over a period of time: month/year-only (partial) dates
//   - rep organisation address entered with the postcode lookup
//   - conditional reveals: shared responsibility name, care order authority, rep reference number
//   - rep-only pages and the download-your-answers page

const {
    TEST_EMAIL_ADDRESS,
    TEST_TELEPHONE_NUMBER,
    monthYearMonthsAgo,
    dayInMonthMonthsAgo,
    dateOfBirthForAge
} = require('../../support/test-data');

// The crime ran from 8 months ago until 6 months ago. A month/year stop date is stored as the 1st of
// that month, and reporting more than 2 days after the crime stopped routes to "reasons for the
// delay in reporting" (src/lib/resource/sections/when-was-the-crime-reported-to-police.js), so
// report it on the 2nd.
const CRIME_STARTED = monthYearMonthsAgo(8);
const CRIME_STOPPED = monthYearMonthsAgo(6);
const CRIME_REPORTED = dayInMonthMonthsAgo(6, 2);

// A public address with a line 1 under the 32-character limit (see the postcode lookup issue in
// behaviours/docs/ui-test-coverage-checklist.md)
const REP_ORGANISATION_LOOKUP = {
    postcode: 'SW1H 9GL',
    address: 'GOVERNMENT LEGAL DEPARTMENT, 102, PETTY FRANCE, LONDON, SW1H 9GL'
};

module.exports = [
    {
        section: 'p-applicant-who-are-you-applying-for',
        answers: {'q-applicant-who-are-you-applying-for': 'someone-else'}
    },
    {
        section: 'p-applicant-are-you-18-or-over',
        answers: {'q-applicant-are-you-18-or-over': 'false'}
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
        section: 'p-proxy-someone-else-applied-before-for-this-crime',
        answers: {'q-proxy-someone-else-applied-before-for-this-crime': 'false'}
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
            'q-applicant-first-name': 'Child',
            'q-applicant-last-name': 'UiAutomation'
        }
    },
    {
        section: 'p-applicant-have-you-been-known-by-any-other-names',
        answers: {'q-applicant-have-you-been-known-by-any-other-names': 'false'}
    },
    {
        section: 'p-applicant-enter-your-date-of-birth',
        // 15: under 18 and in the "12 and over" declaration route, regardless of when this runs
        answers: {'q-applicant-enter-your-date-of-birth': dateOfBirthForAge(15)}
    },
    {
        section: 'p-applicant-enter-your-address',
        answers: {
            'q-applicant-building-and-street': '10 Test Street',
            'q-applicant-town-or-city': 'Glasgow',
            'q-applicant-postcode': 'G1 1AA'
        },
        expectTaskCompleted: 't_applicant_personal-details'
    },

    {task: 't_applicant_residency-and-nationality'},
    {section: 'p--context-residency-and-nationality'},
    {
        section: 'p-applicant-british-citizen',
        answers: {'q-applicant-british-citizen': 'true'},
        expectTaskCompleted: 't_applicant_residency-and-nationality'
    },

    {task: 't_mainapplicant_authority'},
    {section: 'p--context-mainapplicant-details'},
    {section: 'p-mainapplicant-parent', answers: {'q-mainapplicant-parent': 'false'}},
    {
        section: 'p--has-parental-responsibility',
        answers: {'q--has-parental-responsibility': 'false'}
    },
    {section: 'p--context-authority'},
    {
        section: 'p-mainapplicant-enter-your-name',
        answers: {
            'q-mainapplicant-title': 'Mx',
            'q-mainapplicant-first-name': 'Guardian',
            'q-mainapplicant-last-name': 'UiAutomation'
        }
    },
    {
        section: 'p-mainapplicant-enter-your-address',
        answers: {
            'q-mainapplicant-building-and-street': '10 Test Street',
            'q-mainapplicant-town-or-city': 'Glasgow',
            'q-mainapplicant-postcode': 'G1 1AA'
        }
    },
    {
        section: 'p-mainapplicant-enter-your-telephone-number',
        answers: {'q-mainapplicant-enter-your-telephone-number': TEST_TELEPHONE_NUMBER}
    },
    {
        section: 'p-mainapplicant-relationship',
        answers: {'q-mainapplicant-relationship': 'mother'}
    },
    {
        section: 'p-mainapplicant-shared-responsibility',
        answers: {
            'q-mainapplicant-shared-responsibility': 'true',
            // conditional reveal
            'q-mainapplicant-shared-responsibility-name': 'Shared Guardian'
        }
    },
    {
        section: 'p-mainapplicant-care-order',
        answers: {
            'q-mainapplicant-care-order': 'true',
            // conditional reveal
            'q-mainapplicant-care-order-authority': 'Test Local Authority'
        },
        expectTaskCompleted: 't_mainapplicant_authority'
    },

    {task: 't_rep_details'},
    {section: 'p--context-rep-details'},
    {section: 'p-rep-type', answers: {'q-rep-type': 'SOLS'}},
    {
        section: 'p-rep-name',
        answers: {
            'q-rep-title': 'Mx',
            'q-rep-first-name': 'Solicitor',
            'q-rep-last-name': 'UiAutomation'
        }
    },
    {
        section: 'p-rep-contact-preference',
        answers: {'q-rep-contact-preference': 'E', 'q-rep-email-address': TEST_EMAIL_ADDRESS}
    },
    {section: 'p-rep-organisation-address', postcodeLookup: REP_ORGANISATION_LOOKUP},
    {
        section: 'p-rep-telephone-number',
        answers: {'q-rep-telephone-number': TEST_TELEPHONE_NUMBER}
    },
    {
        section: 'p-rep-reference-number',
        answers: {
            'q-rep-has-reference-number': 'true',
            // conditional reveal
            'q-rep-reference-number': 'UI-REF-01'
        },
        expectTaskCompleted: 't_rep_details'
    },

    {task: 't_applicant_about-the-crime'},
    {section: 'p--before-you-continue'},
    {
        section: 'p-applicant-did-the-crime-happen-once-or-over-time',
        answers: {'q-applicant-did-the-crime-happen-once-or-over-time': 'over-a-period-of-time'}
    },
    {
        // partial date: month and year only
        section: 'p-applicant-when-did-the-crime-start',
        answers: {'q-applicant-when-did-the-crime-start': CRIME_STARTED}
    },
    {
        section: 'p-applicant-when-did-the-crime-stop',
        answers: {'q-applicant-when-did-the-crime-stop': CRIME_STOPPED}
    },
    {
        section: 'p-applicant-where-did-the-crime-happen',
        answers: {'q-applicant-where-did-the-crime-happen': 'scotland'}
    },
    {
        section: 'p-applicant-where-in-scotland-did-it-happen',
        answers: {
            'q-applicant-scottish-town-or-city': 'Glasgow',
            'q-applicant-scottish-location': 'Central'
        }
    },
    {
        section: 'p--when-was-the-crime-reported-to-police',
        answers: {'q--when-was-the-crime-reported-to-police': CRIME_REPORTED}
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
        answers: {'q-applicant-do-you-have-disabling-mental-injury': 'false'},
        expectTaskCompleted: 't_applicant_about-injuries'
    },

    {task: 't_applicant_impact-of-injuries'},
    {section: 'p--context-crime-impact'},
    {section: 'p-applicant-over-16', answers: {'q-applicant-over-16': 'true'}},
    {
        section: 'p-applicant-job-when-crime-happened',
        answers: {'q-applicant-job-when-crime-happened': 'true'}
    },
    {section: 'p-applicant-unable-to-work', answers: {'q-applicant-unable-to-work': 'true'}},
    {
        section: 'p-applicant-unable-to-work-duration',
        answers: {'q-applicant-unable-to-work-duration': 'true'}
    },
    {section: 'p-applicant-future-work', answers: {'q-applicant-future-work': 'yes'}},
    {
        section: 'p-applicant-affect-on-daily-life-dmi',
        answers: {
            'q-applicant-affect-on-daily-life-dmi': 'UI test: how the injuries have affected them'
        }
    },
    {section: 'p--context-special-expenses'},
    {
        section: 'p-applicant-special-expenses',
        answers: {'q-applicant-special-expenses': 'true'},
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
    {
        section: 'p-applicant-medical-help',
        answers: {'q-applicant-medical-help': 'false'},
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
    {section: 'p--download-your-answers'},
    {section: 'p--context-paying-awards'},
    {
        section: 'p-rep-declaration-12-and-over',
        answers: {'q-rep-declaration': 'i-agree-12-and-over'}
    }
];
