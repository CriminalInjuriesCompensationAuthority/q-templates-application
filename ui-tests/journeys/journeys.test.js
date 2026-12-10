'use strict';

// Offline check (Jest, runs with `npm test`): walks each UI journey through q-router using the
// built template, so a template change that breaks a journey's route, section ids, question ids
// or task ids is caught in seconds, before the journey is run against a real environment.
// It checks routing and task statuses only; schema validation and the UI itself are covered by the
// Playwright journeys (*.e2e.js). State handling mirrors
// behaviours/tests/features/step_definitions/routerStepFunctions.js.

const router = require('q-router');
const templates = require('../../behaviours/tests/features/utils/templates');
const applicantAdultEmail = require('./data/applicant-adult-email');
const repSolicitorChild = require('./data/rep-solicitor-child');

const journeys = {
    'applicant-adult-email': applicantAdultEmail,
    'rep-solicitor-child': repSolicitorChild
};

function findPropertySchema(schema, questionId) {
    if (!schema || typeof schema !== 'object') {
        return undefined;
    }
    if (schema.properties && schema.properties[questionId]) {
        return schema.properties[questionId];
    }
    return (schema.allOf || [])
        .map(subSchema => findPropertySchema(subSchema, questionId))
        .find(Boolean);
}

// Converts a UI answer (as typed or selected on the page) to the value the router stores
function toRouterValue(propertySchema, value) {
    const type = propertySchema && propertySchema.type;
    if (type === 'boolean') {
        return value === 'true';
    }
    if (type === 'integer' || type === 'number') {
        return Number(value);
    }
    if (type === 'array') {
        return [value];
    }
    if (propertySchema && propertySchema.format === 'date-time') {
        const parts = value.split(' ');
        const [day, month, year] = parts.length === 3 ? parts : ['01', ...parts];
        return `${year}-${month}-${day}T00:00:00.000Z`;
    }
    return value;
}

describe.each(Object.entries(journeys))('UI journey "%s"', (name, steps) => {
    it('follows a valid route through the template to confirmation', () => {
        let questionnaire = templates['sexual-assault']('ui-journey-check');
        questionnaire.answers = {};
        const qRouter = router(questionnaire);

        steps.forEach((step, index) => {
            // Wrapping values with `where` makes a failure say which step broke
            const where = `step ${index} (${step.task || step.section})`;

            if (step.task) {
                expect({where, onPage: questionnaire.currentSectionId}).toEqual({
                    where,
                    onPage: 'p-task-list'
                });
                const taskState = questionnaire.routes.states[step.task];
                expect({where, taskExists: !!taskState}).toEqual({where, taskExists: true});
                const nextState = qRouter.current(taskState.initial);
                expect({where, taskAvailable: !!nextState}).toEqual({
                    where,
                    taskAvailable: true
                });
                questionnaire = nextState.context;
                return;
            }

            expect({where, onPage: questionnaire.currentSectionId}).toEqual({
                where,
                onPage: step.section
            });
            const {schema} = questionnaire.sections[step.section];
            const answers = Object.fromEntries(
                Object.entries(step.answers || {}).map(([questionId, value]) => {
                    const propertySchema = findPropertySchema(schema, questionId);
                    expect({where, questionId, exists: !!propertySchema}).toEqual({
                        where,
                        questionId,
                        exists: true
                    });
                    return [questionId, toRouterValue(propertySchema, value)];
                })
            );
            const nextState = qRouter.next(answers, qRouter.current().id);
            questionnaire = nextState.context;

            if (step.expectTaskCompleted) {
                expect({
                    where,
                    status:
                        questionnaire.attributes.q__statuses[
                            `${step.expectTaskCompleted}__completion-status`
                        ]
                }).toEqual({where, status: 'completed'});
            }
        });

        // The last step is the declaration; submitting it reaches confirmation
        expect(questionnaire.currentSectionId).toBe('p--confirmation');
    });
});
