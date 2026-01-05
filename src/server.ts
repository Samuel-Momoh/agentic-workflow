import express from "express";
import crypto from "crypto";
import { workflows, runStep } from "./workflow.js";
import { WorkflowState } from "./types.js";
import "dotenv/config";

const app = express();
app.use(express.json());

app.post("/chat", async (req, res) => {
    const { workflowId, input, action, feedback } = req.body;

    let state: WorkflowState | undefined;
    if (action === "start" || (!action && input && !workflowId)) {
        const id = crypto.randomUUID();
        state = {
            id,
            input: input,
            stage: "select-domain",
            history: [
                { role: "user", content: [{ type: "input_text", text: input }] },
            ],
        };
        workflows.set(id, state);
    } else {
        if (!workflowId) return res.status(400).json({ error: "Missing workflowId" });
        state = workflows.get(workflowId);
        if (!state) return res.status(404).json({ error: "Not found" });

        // Add user feedback to history if any
        if (action === "approve") {
            state.feedback = "";
        } else {
            // Treat as feedback/refinement
            const userMsg = input || feedback;
            if (!userMsg) {
                return res.status(400).json({ error: "Input required for feedback" });
            }

            state.history.push({
                role: "user",
                content: [{ type: "input_text", text: userMsg }]
            });
            state.feedback = userMsg;
        }

        if (action === "approve") {
            state.stage =
                state.stage === "quiz-outline"
                    ? "quiz-preview"
                    : state.stage === "quiz-preview"
                        ? "quiz-execution"
                        : state.stage === "course-outline"
                            ? "course-preview"
                            : state.stage === "course-preview"
                                ? "course-execution"
                                : state.stage;
        }
    }



    const output = await runStep(state);

    let actions: string[] = [];
    if (["quiz-outline", "quiz-preview", "course-outline", "course-preview"].includes(state.stage)) {
        actions = ["approve", "reject"];
    }

    res.json({ workflowId: state.id, output, stage: state.stage, actions });
});

app.listen(3000, () =>
    console.log("🚀 Server running on http://localhost:3000")
);
