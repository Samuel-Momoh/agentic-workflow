import { Runner } from "@openai/agents";
import {
    selectDomain,
    createQuizOutline,
    quizPreviewQuery,
    quizExecutionAgent,
    createCourseOutline,
    coursePreviewQuery,
    courseExecutionAgent,
} from "./agents.js";
import { WorkflowState } from "./types.js";

const runner = new Runner();
export const workflows = new Map<string, WorkflowState>();

export async function runStep(state: WorkflowState) {


    switch (state.stage) {
        case "select-domain": {
            const res = await runner.run(selectDomain, state.history);
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${JSON.stringify(res.finalOutput)}`,
            });
            state.stage =
                res.finalOutput.domain === "quiz"
                    ? "quiz-outline"
                    : res.finalOutput.domain === "course"
                        ? "course-outline"
                        : "done";
            return runStep(state);
        }

        case "quiz-outline": {
            const res = await runner.run(createQuizOutline, state.history);
            state.outline = res.finalOutput;
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${state.outline}`,
            });
            return state.outline;
        }

        case "quiz-preview": {
            const res = await runner.run(quizPreviewQuery, state.history);
            state.preview = res.finalOutput;
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${state.preview}`,
            });
            return res.finalOutput;
        }

        case "quiz-execution": {
            const res = await runner.run(quizExecutionAgent, state.history);
            state.result = res.finalOutput;
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${JSON.stringify(state.result)}`,
            });
            state.stage = "done";
            return res.finalOutput;
        }

        case "course-outline": {
            const res = await runner.run(createCourseOutline, state.history);
            state.outline = res.finalOutput;
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${state.outline}`,
            });
            return state.outline;
        }

        case "course-preview": {
            const res = await runner.run(coursePreviewQuery, state.history);
            state.preview = res.finalOutput;
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${state.preview}`,
            });
            return res.finalOutput;
        }

        case "course-execution": {
            const res = await runner.run(courseExecutionAgent, state.history);
            state.result = res.finalOutput;
            state.history.push({
                role: "user",
                content: `[Assistant Output]: ${JSON.stringify(state.result)}`,
            });
            state.stage = "done";
            return res.finalOutput;
        }
    }
}
