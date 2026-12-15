@authentication @one-login-contact-preference
Feature: Contact preferences when using GOV.UK One Login

  Background:
    Given the user starts a new anonymous browser session
    And the user authenticates with OIDC
    And the user creates an application for compensation
    And the user answers 'myself' to the question "q-applicant-who-are-you-applying-for"
    And the user continues
    And the user answers 'true' to the question "q-applicant-are-you-18-or-over"
    And the user continues
    And the user answers 'true' to the question "q--was-the-crime-reported-to-police"
    And the user continues
    And the user advances the application
    And the user answers 'false' to the question "q-applicant-fatal-claim"
    And the user continues
    And the user answers 'false' to the question "q-applicant-applied-before-for-this-crime"
    And the user continues
    And the user answers 'no' to the question "q-applicant-someone-else-applied-before-for-this-crime"
    And the user continues
    And the user answers 'continue' to the question "q-new-application"
    And the user continues
    And the user selects the task "t_applicant_personal-details"
    And the user advances the application
    And the user answers 'miss' to the question "q-applicant-title"
    And the user answers 'test' to the question "q-applicant-first-name"
    And the user answers 'testcase' to the question "q-applicant-last-name"
    And the user continues
    And the user answers 'false' to the question "q-applicant-have-you-been-known-by-any-other-names"
    And the user continues
    And the user answers "01 01 1990" to the question "q-applicant-enter-your-date-of-birth"
    And the user continues
    And the user is on page "p-applicant-contact-preference"

  Scenario: A user who has not signed in can choose how to be contacted
    Then the contact page offers email, text and post

  Scenario: A user signs in before choosing a contact preference
    When the user signs in with One Login
    And the user continues
    Then the user is on page "p-applicant-contact-preference"
    And the contact page shows the read-only One Login email
    When the user continues
    Then the user is on page "p-applicant-enter-your-address"

  Scenario: A user signs in after choosing post
    Given the user answers 'P' to the question "q-applicant-contact-preference"
    And the user continues
    And the user is on page "p-applicant-enter-your-address"
    When the user signs in with One Login
    Then the page contains "Your preferred contact method has changed to email"
    When the user continues
    Then the user is on page "p-applicant-contact-preference"
    And the contact page shows the read-only One Login email
    When the user continues
    And the user answers '10 bank st' to the question "q-applicant-building-and-street"
    And the user answers 'glasgow' to the question "q-applicant-town-or-city"
    And the user answers 'ma1' to the question "q-applicant-postcode"
    And the user continues
    Then the user is on page "p-applicant-enter-your-telephone-number"
    And the question "q-applicant-enter-your-telephone-number" contains ""

  Scenario: A user signs in after choosing text
    Given the user answers 'T' to the question "q-applicant-contact-preference"
    And the user answers '07700900123' to the question "q-applicant-enter-your-telephone-number"
    And the user continues
    And the user is on page "p-applicant-enter-your-address"
    When the user signs in with One Login
    Then the page contains "Your preferred contact method has changed to email"
    When the user continues
    Then the user is on page "p-applicant-contact-preference"
    And the contact page shows the read-only One Login email
    When the user continues
    And the user answers '10 bank st' to the question "q-applicant-building-and-street"
    And the user answers 'glasgow' to the question "q-applicant-town-or-city"
    And the user answers 'ma1' to the question "q-applicant-postcode"
    And the user continues
    Then the user is on page "p-applicant-enter-your-telephone-number"
    And the question "q-applicant-enter-your-telephone-number" contains "07700900123"

  Scenario: A user signs in after choosing a different email address
    Given the user answers 'E' to the question "q-applicant-contact-preference"
    And the user answers 'manual@example.com' to the question "q-applicant-enter-your-email-address"
    And the user continues
    And the user is on page "p-applicant-enter-your-address"
    When the user signs in with One Login
    And the user continues
    Then the user is on page "p-applicant-enter-your-address"
    When the user selects previous page
    Then the user is on page "p-applicant-contact-preference"
    And the contact page shows the read-only One Login email
