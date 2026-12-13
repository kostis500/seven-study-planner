/* Quick study guidance for when Claude is unavailable. These replies work without
   generating questions, assessing student work, or writing to the plan. */
globalThis.SevenDotStudy = (() => {
  const overview = 'How should I study?';
  const quiz = 'Quiz me';
  const topics = [
    {
      ask: quiz,
      match: /^(?:(?:please )?quiz me|test my memory|make (?:me )?(?:some )?flashcards|give me (?:a )?(?:practice question|self quiz))\b/,
      say: 'Try a self-quiz with your class material. Turn one heading into a question, answer it with your notes closed, then check what you missed and try again later.',
    },
    {
      ask: 'How do I space out reviews?',
      match: /^(?:how (?:do|can|should) i (?:space (?:out )?(?:my )?reviews?|use spaced repetition|mix (?:my )?practice)|spaced (?:review|repetition)|active recall)\b/,
      say: 'Recall the same topic on different available days. Bring the next review closer if you needed help, and make the gap longer once you can answer on your own.',
    },
    {
      ask: 'How do I practise problems?',
      match: /^(?:how (?:do|can|should) i (?:practi[cs]e (?:problems|problem solving)|use worked examples)|worked examples?)\b/,
      say: 'Find a worked example and explain why each key step works. Cover it, try a similar problem on your own, then compare your steps and fix the first spot where you got stuck.',
    },
    {
      ask: 'How do I study from notes?',
      match: /^(?:how (?:do|can|should) i (?:take notes|(?:study|revise) (?:from|with) (?:my )?notes)|turn (?:my )?notes into questions)\b/,
      say: 'Turn a heading into a question. Read the section once, close it and recall the main idea and one example. Open it again to spot what you missed.',
    },
    {
      ask: 'How do I prepare for an exam?',
      match: /^(?:how (?:do|can|should) i (?:prepare|study|revise) for (?:an? |the |my )?.*\b(?:test|exam|mock|quiz)\b|(?:help me )?prepare for (?:an? |the |my )?.*\b(?:test|exam|mock|quiz)\b|exam prep\b)/,
      say: 'Try a few questions from the actual topics without notes. Correct one important gap, then try a fresh question. With more than one day left, spread those checks across your free days.',
    },
    {
      ask: 'How do I learn from mistakes?',
      match: /^(?:how (?:do|can|should) i (?:learn from (?:my )?mistakes|review (?:my )?mistakes|revise (?:my |an? )?(?:essay|draft))|(?:check|review) my (?:answer|essay|draft))\b/,
      say: 'Compare your work with the answer key or rubric and find one specific gap. Write the correction in your own words, then try a fresh question or revise the relevant part of your draft.',
    },
    {
      ask: 'How do I plan my study time?',
      match: /^(?:how (?:do|can|should) i (?:plan|organize|organise|structure) (?:my )?study(?: time| session| week)?|how should i (?:use|spend) my study time)\b/,
      say: 'Pick one result you can check, like solving three problems unaided. Start with a short recall check, use most of your time on the gap it reveals, then choose when to revisit it.',
    },
    {
      ask: 'Help me focus',
      match: /^(?:help me focus|i (?:cant|cannot|can not) focus|how (?:do|can) i (?:focus|get started))\b/,
      say: 'Pick one thing you can start now, like opening a practice question and writing the first step. Try it for a few minutes, then decide whether to keep going or take a break.',
    },
  ];
  const tap = (text) => ({ text, ask: true });
  const menu = () => ({
    say: 'Pick one topic, try to recall it with your notes closed, then use what you missed to choose your next practice.',
    more: topics.map(({ ask }) => tap(ask)),
  });
  const guide = { text: overview, reply: menu };

  function reply(text) {
    if (/^(?:how (?:do|can|should) i study|study skills|study methods|help me study)[?.!]*$/.test(text)) return menu();
    const topic = topics.find(({ match }) => match.test(text));
    if (!topic) return null;
    return { say: topic.say, more: [guide, 'When am I free?'] };
  }

  return { guide, quiz, tap, reply };
})();
