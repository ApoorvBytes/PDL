export type CurriculumTopic = { title: string; detail: string };

export type CurriculumWeekDetail = {
  week: number;
  focus: string;
  overview: string;
  topics: CurriculumTopic[];
  practice: string[];
  checkpoint: string;
};

export const CURRICULUM_DETAILS: CurriculumWeekDetail[] = [
  {
    week: 1,
    focus: "Build a solid foundation in how the browser structures and displays a page.",
    overview: "Start with the document, its semantics and the layout rules that shape a responsive interface. Use version control and browser tools as part of the everyday workflow.",
    topics: [
      { title: "Semantic HTML", detail: "Choose meaningful elements for page structure, forms, navigation and content. Learn how structure supports accessibility and maintainable code." },
      { title: "CSS foundations", detail: "Work with selectors, the cascade, box model, spacing, typography and reusable styling patterns." },
      { title: "Responsive layout", detail: "Use Flexbox, Grid and fluid sizing to adapt a layout across common screen sizes." },
      { title: "Git and browser DevTools", detail: "Track changes, inspect rendered UI, diagnose layout problems and iterate in small steps." },
    ],
    practice: ["Create a semantic multi-section page", "Rework the layout for a narrow screen", "Inspect and fix spacing or overflow issues with DevTools", "Save a clear sequence of changes with Git"],
    checkpoint: "A responsive page with clear structure and a readable change history. The exact assignment brief is subject to the final course plan.",
  },
  {
    week: 2,
    focus: "Use JavaScript to make interfaces respond to people and data.",
    overview: "Move from values and functions to events, browser APIs and asynchronous work. Practice reading errors and following data through an interactive feature.",
    topics: [
      { title: "Modern JavaScript", detail: "Practice variables, functions, arrays, objects, modules and the ES6+ syntax used in frontend code." },
      { title: "DOM and events", detail: "Select and update elements, respond to user input, and build behavior for forms and controls." },
      { title: "Asynchronous JavaScript", detail: "Understand promises, async/await, loading states and error paths in browser code." },
      { title: "APIs and debugging", detail: "Fetch data, inspect requests and responses, handle failures, and use breakpoints and logs to find defects." },
    ],
    practice: ["Build an interactive form or small browser tool", "Fetch and render data from an API", "Handle loading, empty and error states", "Trace and fix a bug using browser tools"],
    checkpoint: "An interactive feature that handles user input and asynchronous data. API choice and assignment scope are subject to course approval.",
  },
  {
    week: 3,
    focus: "Compose interfaces from reusable React components and reason about their state.",
    overview: "Learn how component boundaries, props, hooks and state shape a frontend application. Add TypeScript fundamentals to make the data and component contracts clearer.",
    topics: [
      { title: "Components and props", detail: "Break a page into focused UI pieces and pass data through explicit component interfaces." },
      { title: "State and hooks", detail: "Use state and common hooks to model interactions and keep the rendered UI in sync with application data." },
      { title: "Forms and collections", detail: "Render lists, manage keys and build controlled inputs with useful validation states." },
      { title: "TypeScript fundamentals", detail: "Add types for props, events and API data, and use editor feedback to catch mismatches earlier." },
    ],
    practice: ["Turn a static interface into a component-based React view", "Add stateful interactions and form behavior", "Render a collection from structured data", "Type key props and data shapes"],
    checkpoint: "A small React interface with reusable components and typed data. Final project requirements are subject to course approval.",
  },
  {
    week: 4,
    focus: "Bring the pieces together, test the experience and explain your implementation.",
    overview: "Use a practical application to rehearse the development cycle: refine the interface, check important behavior, debug, deploy and review the role of AI tools in the workflow.",
    topics: [
      { title: "Application structure", detail: "Connect components, state and data into a coherent small frontend application." },
      { title: "Testing and quality", detail: "Check core user flows and edge states; use focused tests and manual checks to catch regressions." },
      { title: "Debugging and deployment", detail: "Review console and network output, address common defects and prepare a build for deployment." },
      { title: "AI-assisted development and interview practice", detail: "Use AI to explore or review code while checking its output. Practice explaining concepts, implementation choices and trade-offs." },
    ],
    practice: ["Refine an application across responsive states", "Check a core interaction and its failure states", "Prepare a short walkthrough of the code and decisions", "Review AI-generated suggestions before using them"],
    checkpoint: "A proposed end-to-end application walkthrough. Deployment target, assessment and interview-preparation format will be confirmed by PDL.",
  },
];
