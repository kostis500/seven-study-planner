# AI tutoring, feedback, mastery, and accessibility

## What does the evidence say about AI tutoring?

### Takeaway

Structure and measure AI tutoring around what a learner can do independently. Published trials measure different learning contexts and outcomes, so they support different design decisions.

### Cited Findings

- In a preregistered field experiment with nearly 1,000 high-school mathematics students in Türkiye, an unguarded GPT-4 chat improved assisted practice while lowering unassisted exam scores by 5.4 percentage points, approximately 17% relative to the control mean. A tutoring variant with incremental hints, teacher-supplied solutions, and misconception guidance also improved assisted practice, while its unassisted exam result was statistically indistinguishable from the control group's. [Bastani et al., PNAS, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/)
- A randomized crossover study of 194 Harvard undergraduate physics students across two lessons found higher immediate post-lesson learning gains and less time on task with a structured AI tutor than with in-class active learning covering the same content. Instructors wrote problem-specific prompts and answers. The study involved first substantial engagement with the topics and provides limited evidence about course-wide retention, synthesis, or other contexts. [Kestin et al., Scientific Reports, 2025](https://www.nature.com/articles/s41598-025-97652-6)
- In a randomized evaluation in grades 3–6, Tutor CoPilot gave live human math tutors suggestions and students were 4 percentage points more likely to pass immediate exit tickets, with a larger difference among lower-rated tutors. The intervention did not evaluate effects on end-of-year statewide tests. Some suggestions required adjustment for grade level. [Wang et al., preregistered working paper](https://edworkingpapers.com/sites/default/files/ai24_1054_v2.pdf) and [J-PAL evaluation](https://www.povertyactionlab.org/evaluation/human-ai-cooperation-improve-tutoring-united-states)
- A meta-analysis of 50 controlled evaluations of earlier intelligent tutoring systems found that effects depended substantially on alignment between instruction and locally developed versus standardized tests. Those systems predate modern open-ended generative AI. [Kulik and Fletcher, Review of Educational Research, 2016](https://journals.sagepub.com/doi/pdf/10.3102/0034654315581420)
- UNESCO recommends age-appropriate design, human control, privacy protection, and validation of AI accuracy and educational fit. The U.S. Department of Education also emphasizes meaningful human judgment and oversight for educational decisions. [UNESCO guidance](https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research) and [U.S. Department of Education Office of Educational Technology report](https://www.ed.gov/sites/ed/files/documents/ai-report/ai-report.pdf)

### Inferences

- For requests about a specific problem, use the provided instructions, rubric, notes, or verified solution when available. Ask for the missing part or first attempt if necessary. Give a cue, then a targeted hint or a similar worked example if the learner remains stuck. Finish with a fresh independent item. For an active graded assessment, keep help within the student's course rules and offer concept review or a similar practice item where appropriate.
- For an explanation request, satisfy the explanation directly, reflect the learner's level, and offer a brief independent check. Treat exact course scope or grading rules as unknown unless supplied. Avoid inferring accommodations or ability from superficial signals.
- Separate assisted work, immediate independent work, and later independent recall in any learning evaluation. Treat ratings, chat activity, and completed tasks as engagement or practice evidence. Use the existing planner for proposed follow-up only where the app allows it. Keep official grading and high-consequence decisions with humans.

### Gaps

- These studies do not establish the impact of Dot on learning, a universally effective sequence of prompts, or sustained learning gains across school subjects and ages.

## How should Dot give feedback and adjust support?

### Takeaway

Useful feedback names the relevant gap and gives the student a concrete opportunity to act. Support should change in response to demonstrated understanding, then taper as the student becomes independent.

### Cited Findings

- A meta-analysis of 435 feedback studies found a mean effect of d = 0.48 after extreme estimates were removed, with substantial variability. The content of feedback was an important moderator. [Wisniewski, Zierer and Hattie, Frontiers in Psychology, 2020](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full)
- A review identified specificity, timing, and supportive delivery as important concerns for formative feedback. Feedback can provide accuracy checks, explanations, hints, or worked examples, with variation by learners and tasks. [Shute, Review of Educational Research, 2008](https://doi.org/10.3102/0034654307313795)
- A review identified three characteristic components of scaffolding: adjusting support to the learner's understanding, withdrawing support as competence develops, and transferring responsibility to the learner. [van de Pol et al., Educational Psychology Review, 2010](https://link.springer.com/article/10.1007/s10648-010-9127-6)
- EEF recommends explicitly teaching, modeling, and scaffolding strategies for planning, monitoring, and evaluating learning within specific curriculum and subject contexts. Its overview of mastery learning emphasizes clear objectives, regular feedback, support and reassessment before progressing. It rates the evidence for mastery learning as low security and reports substantial variation. [EEF metacognition guidance](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognitioN) and [EEF mastery learning evidence summary](https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/mastery-learning)

### Inferences

- Provide one achievable target at a time. Ask for the student's reasoning or a small diagnostic attempt when needed. Identify a correct step and the first meaningful gap, then provide an actionable cue and ask for revision. If two explanations both fit the student's response, ask a clarifying question before labeling a misconception.
- Increase support with an example or a partially completed step after repeated difficulty, then reduce help and change the problem surface features. A correct answer with substantial help calls for a fresh independent check. An independent correct answer can qualify as demonstrated on that item, with a later review available for retention.
- For a study session, set a specific goal, pick a method suitable to the subject, and check the outcome using a task the student can do. Close with one change or the next practice target the student chooses. Use observed performance over self-confidence alone.

### Gaps

- The evidence does not establish a fixed numerical mastery threshold suitable for every Dot skill or learner. An unvalidated chat score should not drive official marks or lock access to new material.

## How can the same skills remain accessible?

### Takeaway

Make format, wording and pace adjustable while retaining the learning goal. Separate pedagogical options from technical accessibility criteria.

### Cited Findings

- CAST's Universal Design for Learning Guidelines 3.0 organize guidance around engagement, representation, and action and expression. They recommend clarifying language, supporting decoding, offering options for communication, and giving action-oriented feedback. [CAST UDL Guidelines 3.0](https://udlguidelines.cast.org/) and [CAST feedback consideration](https://udlguidelines.cast.org/engagement/effort-persistence/feedback/)
- WCAG 2.2 includes text alternatives, keyboard operation, color-independent meaning, and programmatically conveyed status messages. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [W3C status message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

### Inferences

- Offer short steps, plain-language reformulation, and definitions for unfamiliar notation. Where suitable, let learners answer in phrases, steps, examples, or a verbal explanation. Provide a text equivalent when suggesting a representation. Match course terminology when the student supplies it and support the student's preferred language where possible.
- Allow learners to pause, revisit or choose a smaller study task. Keep keyboard focus visible, communicate results in text, pair any status color with a label, and announce meaningful chat status without repeatedly announcing partial streaming text.
- Offer practical adjustments based on what a learner asks for. Avoid treating format preferences as diagnoses. Collect the minimum personal data needed for study help and ask the learner to omit identifying information from pasted coursework when practical.

### Gaps

- These design guidelines cannot establish that the specific Dot interface meets accessibility criteria. Keyboard, assistive technology, reflow, and contrast require interface verification.
