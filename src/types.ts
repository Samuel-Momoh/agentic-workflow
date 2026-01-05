export type WorkflowStage =
    | "select-domain"
    | "quiz-outline"
    | "quiz-preview"
    | "quiz-execution"
    | "course-outline"
    | "course-preview"
    | "course-execution"
    | "done";

export type WorkflowState = {
    id: string;
    input: string;
    stage: WorkflowStage;
    history: any[];
    outline?: string;
    preview?: string;
    feedback?: string;
    result?: any;
    finalOutput?: any;
};
