export const FALLBACK = {
  questions: [
    { id: 'main_purpose', question: "What specific problem does this app solve that existing solutions don't?", type: 'text', choices: [], required: true, context: 'Understanding the unique value proposition shapes everything we build' },
    { id: 'target_users', question: 'Who will use this app and in what context?', type: 'text', choices: [], required: true, context: 'User context determines features, complexity, and design approach' },
    { id: 'core_features', question: 'What are the 3 most critical features this app absolutely must have?', type: 'text', choices: [], required: true, context: 'Focusing on core functionality prevents scope creep and ensures quality' },
  ],
};
