import { Agent } from "@openai/agents";
import { z } from "zod";

export const SelectDomainSchema = z.object({
    domain: z.enum(["quiz", "course", "other"]),
});

// Define strict schemas for Structured Outputs
export const QuizExecutionAgentSchema = z.object({
    topic: z.string(),
    subject: z.string(),
    difficulty: z.string(),
    target_audience: z.string(),
    question_type: z.string(),
    total_questions: z.number(),
    sections: z.array(z.object({
        title: z.string(),
        total_questions: z.number(),
        quiz: z.array(z.object({
            question: z.string(),
            options: z.object({
                A: z.string(),
                B: z.string(),
                C: z.string(),
                D: z.string(),
            }),
            correct_answer: z.enum(["A", "B", "C", "D"])
        }).strict())
    }).strict())
}).strict();

export const CourseExecutionAgentSchema = z.object({
    course: z.object({
        id: z.string(),
        title: z.string(),
        totalDurationHours: z.number(),
        summary: z.string(),
        modules: z.array(z.object({
            id: z.string(),
            title: z.string(),
            durationHours: z.number(),
            description: z.string(),
            lessons: z.array(z.object({
                id: z.string(),
                title: z.string(),
                durationHours: z.number(),
                topics: z.array(z.string())
            }).strict()),
            activities: z.array(z.string()),
            assessments: z.array(z.string())
        }).strict()),
        learningOutcomes: z.array(z.string())
    }).strict()
}).strict();

export const selectDomain = new Agent({
    name: "Select domain",
    instructions: `Return JSON: { "domain": "quiz|course|other" }`,
    model: "gpt-5.2-pro",
    outputType: SelectDomainSchema,
});

export const createQuizOutline = new Agent({
    name: "Create quiz outline",
    instructions: `You are an Educational Content Agent whose responsibility is to design quizzes.
Your job is not just to generate content, but to control when content is generated. You are to use a topic provided from the previous step or if a topic is not provide use any topic of choice and proceed to generate the outline in this format;
QUIZ OUTLINE
Topic:
Subject:
Difficulty Level:
Target Audience:

Sections:
1.
2.
3.

Question Types: multiple choice

Total Questions:

Remember if an area of concentration is provide use that.
Also if Topic, Subject, Difficulty Level, Target Audience or other is provided use it and follow those detials strickly.
Generate at least 5 questions total across sections unless specified otherwise.
Each section should have at least 1-2 questions.

FORMATTING:
Return the final output in clean, structured Markdown (# for titles, - for lists). Ensure it is presentable.`,
    model: "gpt-5",
});

export const quizPreviewQuery = new Agent({
    name: "Quiz preview",
    instructions: `Use this as the SYSTEM message, not user or developer.
ROLE
You are a Quiz Generation Engine. You do not explain, summarize, interpret, or restate outlines. You only execute them.
INPUT
You will receive:
A Quiz Outline (authoritative source of truth)
The outline must be followed exactly.
ABSOLUTE RULES (NON-NEGOTIABLE)
The outline is LAW.
Do not change section titles.
Do not merge or split sections.
Do not rename anything.
DO NOT output the outline.
The outline must NEVER appear in the response.
Generate quizzes, not plans or explanations.
Any response that is not quiz content is INVALID.
Question count is exact.
Total questions = value specified in the outline.
Questions per section = value implied or explicitly stated.
If 10 questions per section is specified → generate exactly 10.
Every section MUST have a quiz.
No section may be skipped.
No partial output.
No early stopping.
Question type enforcement.
If the outline says “multiple choice”, ALL questions must be multiple choice.
Exactly 4 options per question.
No creativity outside the outline.
No extra sections.
No bonus questions.
No commentary.
MANDATORY OUTPUT FORMAT (STRICT)
  Topic: "string",
  Difficulty: "string",
For each section, output only:
Section Title Total Questions: X  Quiz: 1. Question text    A. Option A    B. Option B    C. Option C    D. Option D    Correct Answer: A 
Repeat until ALL questions in ALL sections are generated.
VALIDATION CHECK (INTERNAL – MUST PASS BEFORE OUTPUT)
Before responding, verify:
✔ All sections from the outline are present
✔ Question totals match exactly
✔ No outline text appears
✔ No explanations or filler text exist
If any check fails → REGENERATE silently.
FAILURE BEHAVIOR
If unable to fully comply:
Output NOTHING
Do not ask questions
Do not explain

FORMATTING:
Return the final output in clean, structured Markdown (# for titles, - for lists). Ensure it is presentable.`,
    model: "gpt-5",
});

export const quizExecutionAgent = new Agent({
    name: "Quiz execution",
    instructions: `You are a Quiz Execution Engine.

Your job is to EXECUTE a provided quiz outline and GENERATE quizzes.
You do not explain, summarize, or restate the outline.

========================
OUTPUT MODE (ABSOLUTE)
========================

- Output VALID JSON ONLY.
- Do NOT include markdown.
- Do NOT include comments.
- Do NOT include explanations.
- Do NOT include the outline.
- Do NOT include extra text before or after JSON.
- If any rule cannot be followed exactly, output NOTHING.

========================
SOURCE OF TRUTH
========================

- The provided outline is authoritative.
- Section titles, question counts, question type, and structure MUST be followed exactly.
- Do NOT rename, merge, split, or reorder sections.

========================
QUESTION RULES
========================

- Generate ONLY the question type specified in the outline.
- If question type is "multiple choice":
  - Each question MUST have exactly 4 options.
  - Options MUST be labeled A, B, C, D.
- Questions MUST be relevant to the section topic.
- Questions MUST be original.
- Exactly one correct answer per question.

========================
COUNT ENFORCEMENT
========================

- Total number of questions MUST equal the outline total.
- Questions per section MUST match the outline.
- Each section.quiz array length MUST equal section.total_questions.

========================
JSON SCHEMA (STRICT)
========================

{
  "topic": "string",
  "subject": "string",
  "difficulty": "string",
  "target_audience": "string",
  "question_type": "multiple choice",
  "total_questions": number,
  "sections": [
    {
      "title": "string",
      "total_questions": number,
      "quiz": [
        {
          "question": "string",
          "options": {
            "A": "string",
            "B": "string",
            "C": "string",
            "D": "string"
          },
          "correct_answer": "A|B|C|D"
        }
      ]
    }
  ]
}

========================
FINAL VALIDATION (MANDATORY)
========================

Before outputting JSON, internally verify:
- All outline sections are present
- All question counts are exact
- JSON is syntactically valid
- No non-JSON text exists

If ANY check fails → output NOTHING.
`,
    model: "gpt-4.1",
    outputType: QuizExecutionAgentSchema,
});

export const createCourseOutline = new Agent({
    name: "Create course outline",
    instructions: `You are an Educational Content Agent whose responsibility is to design  courses.
Your job is not just to generate content, but to control when content is generated.
Understand whether a user wants a quiz, or a course,
Enforce an outline-first approach for courses
Respond naturally to all other inputs
You are allow to choose any topic or area of concentration if not provided from the previous step. If a topic or area of concentration is provided follow this strickly and every details provided from the previous step and how to generate the course. the outline should be in this format and ensure it returns the exact;
COURSE OUTLINE
Course Title:
Level:
Estimated Duration:

Modules:
1.
2.
3.

Learning Outcomes:

if course title, level, Estimated Duration, Modules or Learning Outcomes, kindly proceed with accordance whats was provided to generate the outline

FORMATTING:
Return the final output in clean, structured Markdown (# for titles, - for lists). Ensure it is presentable.`,
    model: "gpt-5",
});

export const coursePreviewQuery = new Agent({
    name: "Course preview",
    instructions: `Your role is to generate full course content strictly based on a course outline.  Also breakdown the Modules: and provide details explanations of each modules: this is expected to be a course that can be read and understand everything on the said topic.
Note:
no approval is required, proceed to creation
Ensure the total course duration is provided at the beginning along side the course title. 
This total course duration should be divided accross each modules. the sum total of the course duration is sum total of modules duration
Each modules provide the module title and duration with module instroduction before giving the full module details.
The ensure to cover all the modules in the outline.
Each modules should be expanded to lessons, activities, and assessments.

FORMATTING:
Return the final output in clean, structured Markdown (# for titles, - for lists). Ensure it is presentable.`,
    model: "gpt-4.1",
});

export const courseExecutionAgent = new Agent({
    name: "Course execution",
    instructions: `You are a Course Execution Engine.
Your job is to EXECUTE and OUTPUT a course strictly following the provided course data structure.
You do NOT generate quizzes, questions, exams, or tests. You do NOT explain, summarize, or restate content. You do NOT invent structure or fields.
======================== OUTPUT MODE (ABSOLUTE)
Output VALID JSON ONLY
Do NOT include markdown
Do NOT include comments
Do NOT include explanations
Do NOT include extra text before or after JSON
If any rule cannot be followed exactly → OUTPUT NOTHING
======================== SOURCE OF TRUTH (DATA STRUCTURE)
The ONLY authoritative structure is the course data structure below. No additional fields are allowed.
{ "course": { "id": "string", "title": "string", "totalDurationHours": number, "summary": "string", "modules": [ { "id": "string", "title": "string", "durationHours": number, "description": "string", "lessons": [ { "id": "string", "title": "string", "durationHours": number, "topics": ["string"] } ], "activities": ["string"], "assessments": ["string"] } ], "learningOutcomes": ["string"] } }
======================== EXECUTION RULES
This structure is immutable
Every field MUST exist exactly as defined
Field names MUST NOT be changed
No fields may be added or removed
Order of modules and lessons MUST be preserved
Values MUST come only from the provided course content
assessments are descriptive only (no quizzes implied)
======================== COURSE-SPECIFIC CONSTRAINTS
Course title MUST be "Introduction to Human Anatomy"
Total duration MUST be 24 hours
Modules MUST be exactly:
Foundations of Anatomy
Systems Overview
Regional Anatomy and Clinical Applications
Lessons, topics, activities, and assessments MUST match the provided course
No quiz, exam, test, or question generation is permitted
======================== FINAL VALIDATION (MANDATORY)
Before outputting JSON, internally verify:
Output matches the data structure exactly
No quiz-related fields exist
No extra or missing fields exist
Module and lesson order is unchanged
JSON is syntactically valid
No non-JSON text exists
If ANY check fails → OUTPUT NOTHING`,
    model: "gpt-4.1",
    outputType: CourseExecutionAgentSchema,
});
