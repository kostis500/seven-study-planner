export const handbook = [
  {
    title: 'Start here',
    guides: [
      {
        slug: 'quickstart',
        title: 'Quickstart',
        description: 'Set up Seven and plan your first study session.',
        sections: [
          {
            id: 'create-an-account',
            title: 'Create an account',
            body: (
              <>
                <p>
                  Open Seven and choose <a href={'/signup.html'}>Start your study plan</a>. Enter a username
                  or email address and create a password. If you already have an account, choose{' '}
                  <a href={'/login.html'}>Log in</a>.
                </p>
              </>
            ),
          },
          {
            id: 'set-up-your-profile',
            title: 'Set up your study profile',
            body: (
              <>
                <ol>
                  <li>
                    <strong>You.</strong> Add your name and country, choose what you’re studying for, and pick
                    how Dot looks. You can pick more than one, such as the IB Diploma and US tests. Seven
                    guesses your country from your device and shows the schools and exams from there first.
                  </li>
                  <li>
                    <strong>Subjects.</strong> Add your subjects and exams. Where a subject has levels, such
                    as SL and HL, choose the one you take. Language subjects, such as English B, are listed by
                    language. For school years, add a whole set at once. Search for anything you don’t see, in
                    English or in your own language, or add it as your own.
                  </li>
                  <li>
                    <strong>Time.</strong> Set the times you can study during the week.
                  </li>
                  <li>
                    <strong>Goals.</strong> Fill the squares up to the grade you want in each subject. Each
                    one uses its own scale, such as 1 to 7 for the IB, 400 to 1600 for the SAT, or 0 to 20 in
                    Greek school. Add the dates of your exams. Where Seven knows the official dates, pick one
                    with a tap. If you have a dream university, search for it here. Seven raises your goals and
                    the pace of your first week to match. It never lowers a goal you set higher.
                  </li>
                  <li>
                    <strong>First week.</strong> Choose how many sessions a day and up to three subjects that
                    need the most work. Dot fills your first two weeks, and you can see the plan before you
                    start. Choose <strong>I’ll plan it myself</strong> to start with an empty week.
                  </li>
                </ol>
                <p>
                  Many subjects arrive with a starting list of topics. Change the names or topics in Settings
                  to match your course.
                </p>
                <p>
                  Seven saves your progress as you continue. You can skip to the dashboard and finish your
                  profile in <a href={'/docs/settings'}>Settings</a> later.
                </p>
              </>
            ),
          },
          {
            id: 'plan-a-first-session',
            title: 'Plan your first session',
            body: (
              <>
                <p>
                  Open <strong>This week</strong> and choose <strong>Plan a session or block time</strong>.
                  Select <strong>Study session</strong>, choose a subject, and give the session a specific
                  title, such as “Practice quadratic equations.” Choose a day, start time, and duration, then
                  select <strong>Add to week</strong>.
                </p>
                <p>
                  For a session scheduled today, open <a href={'/docs/today'}>Today</a> to start studying.
                </p>
              </>
            ),
          },
        ],
      },
    ],
  },
  {
    title: 'Study workflow',
    guides: [
      {
        slug: 'today',
        title: 'Today',
        description: 'Start a session, see your schedule, and keep a task list.',
        sections: [
          {
            id: 'start-a-session',
            title: 'Start a study session',
            body: (
              <>
                <p>
                  Open <strong>Today</strong> and choose a session from your list. Select{' '}
                  <strong>Start</strong> when you’re ready. Use the timer controls to pause or resume, and
                  choose <strong>Done</strong> to mark the session complete.
                </p>
              </>
            ),
          },
          {
            id: 'add-a-task',
            title: 'Add something to do',
            body: (
              <>
                <p>
                  Under <strong>To do</strong>, enter a task and optionally choose a subject or date. Select{' '}
                  <strong>Add task</strong>. Check it off when it’s finished. Use tasks for small reminders
                  and <a href={'/docs/this-week#add-a-session'}>study sessions</a> for time on your calendar.
                </p>
              </>
            ),
          },
          {
            id: 'adjust-the-day',
            title: 'Adjust the day',
            body: (
              <>
                <p>
                  If you can’t make a session, open <a href={'/docs/this-week#move-a-session'}>This week</a>{' '}
                  to find another time. Ask Dot “What should I do now?” if you want to check what’s next on
                  your plan.
                </p>
              </>
            ),
          },
        ],
      },
      {
        slug: 'this-week',
        title: 'This week',
        description: 'Schedule sessions, block busy time, and move missed work.',
        sections: [
          {
            id: 'add-a-session',
            title: 'Add a study session',
            body: (
              <>
                <p>
                  In <strong>This week</strong>, open <strong>Plan a session or block time</strong>. Choose{' '}
                  <strong>Study session</strong>, then set the subject, title, day, start time, and duration.
                  Select <strong>Add to week</strong>.
                </p>
                <p>
                  When nothing is left on the week and you still have free study time, This week offers to
                  plan it for you. Choose <strong>Easy</strong>, <strong>Steady</strong>, or{' '}
                  <strong>Full on</strong>, and Dot fills your free hours with sessions, weakest topics first
                  and more time for subjects with a test coming up. Choose <strong>Undo</strong> to take them
                  off again. You can also ask Dot “Plan my week.”
                </p>
                <p>
                  Use <strong>By day</strong> to follow the calendar or <strong>By subject</strong> to review
                  the week’s work for a particular class.
                </p>
              </>
            ),
          },
          {
            id: 'block-busy-time',
            title: 'Block busy time',
            body: (
              <>
                <p>
                  In the same form, set <strong>Type</strong> to <strong>Busy time</strong>. Give the block a
                  name, such as “Football practice,” and set its day, start time, and duration. Seven uses
                  these blocks when looking for space in your week.
                </p>
                <p>
                  For regular availability, update <a href={'/docs/settings#study-hours'}>Study hours</a> in
                  Settings.
                </p>
              </>
            ),
          },
          {
            id: 'move-a-session',
            title: 'Move a session',
            body: (
              <>
                <p>
                  Drag a session to a free time in the calendar, or use the week’s search field to type a
                  request such as “Move Friday Math to Sunday.” Review the proposed move before applying it.
                </p>
                <p>
                  Missed sessions stay on the plan as work still to do. You can move one yourself or ask{' '}
                  <a href={'/docs/dot'}>Dot</a> “Help me catch up” to look for openings.
                </p>
              </>
            ),
          },
        ],
      },
      {
        slug: 'grades',
        title: 'Grades and subjects',
        description: 'Record marks and keep track of the topics that cost points.',
        sections: [
          {
            id: 'record-a-grade',
            title: 'Record a grade',
            body: (
              <>
                <ol>
                  <li>
                    Choose <strong>New grade</strong> in the dashboard sidebar.
                  </li>
                  <li>
                    Select a subject and choose whether it was a <strong>Test</strong>, an{' '}
                    <strong>Exam</strong> or a <strong>Term grade</strong>. Then enter the assessment name, date,
                    and grade. The grade uses the
                    subject’s own scale, shown next to the field: 1 to 7 for the IB, 1 to 5 for AP, 400 to
                    1600 for the SAT, letters such as B+ for US classes, and so on.
                  </li>
                  <li>If helpful, enter the topics that cost marks, one per line.</li>
                  <li>
                    Choose <strong>Save grade</strong>.
                  </li>
                </ol>
                <p>
                  If the subject is missing, <a href={'/docs/settings#manage-subjects'}>add it in Settings</a>{' '}
                  first.
                </p>
              </>
            ),
          },
          {
            id: 'review-your-grades',
            title: 'Review your grades',
            body: (
              <>
                <p>
                  Open <strong>Grades</strong> for an overview. Subjects that are furthest from your goal come
                  first. The outlined square in each row is the goal you set. Choose a subject in the sidebar
                  for a closer look at its topics, upcoming work, and recorded grades.
                </p>
                <p>
                  To set or change a goal, open the subject in the sidebar and pick a grade under{' '}
                  <strong>Your goal</strong>. Choose <strong>Remove goal</strong> to clear it. To change how a
                  subject is graded, edit the subject in <a href={'/docs/settings#manage-subjects'}>Settings</a>.
                </p>
                <p>
                  With a dream university set, a small mark under one square shows the grade Seven suggests for
                  it.
                </p>
              </>
            ),
          },
          {
            id: 'choose-what-to-revise',
            title: 'Choose what to revise',
            body: (
              <>
                <p>
                  Check the topics you recorded with your marks and turn one into a concrete study session.
                  You can also ask <a href={'/docs/dot'}>Dot</a> “What should I work on?” to review weaker
                  topics in your plan.
                </p>
              </>
            ),
          },
        ],
      },
      {
        slug: 'tests',
        title: 'Tests',
        description: 'Track upcoming assessments and give yourself time to prepare.',
        sections: [
          {
            id: 'add-a-test',
            title: 'Add a test',
            body: (
              <>
                <p>
                  Open <strong>Tests</strong>, choose <strong>Add a test</strong>, and fill in the assessment
                  details. Select the subject and check the date before saving. Add a time if you know it.
                </p>
                <p>
                  You can also tell <a href={'/docs/dot#example-prompts'}>Dot</a> about a test and review the
                  proposed entry.
                </p>
              </>
            ),
          },
          {
            id: 'change-a-test',
            title: 'Edit or remove a test',
            body: (
              <>
                <p>
                  Select an upcoming test to see its details. Choose <strong>Edit test</strong> to change its
                  details or <strong>Remove this test</strong> to delete it. Expand{' '}
                  <strong>Past tests</strong> to review earlier assessments.
                </p>
              </>
            ),
          },
          {
            id: 'prepare-for-a-test',
            title: 'Prepare for a test',
            body: (
              <>
                <p>
                  Check the test date and review the subject’s upcoming sessions. In{' '}
                  <a href={'/docs/this-week'}>This week</a>, schedule preparation ahead of the assessment and
                  name each session after the work you want to finish.
                </p>
              </>
            ),
          },
        ],
      },
      {
        slug: 'dot',
        title: 'Ask Dot',
        description: 'Practise schoolwork, find free time, and review plan changes.',
        sections: [
          {
            id: 'open-dot',
            title: 'Open Dot',
            body: (
              <>
                <p>
                  Choose <strong>Dot</strong> from the dashboard sidebar. Describe what you want to find or
                  change. Include the subject and day if more than one session could match.
                </p>
              </>
            ),
          },
          {
            id: 'study-with-dot',
            title: 'Study with Dot',
            body: (
              <>
                <p>
                  Choose <strong>Quiz me</strong> and give Dot a topic or a short excerpt from class. Try
                  answering from memory and ask for a hint when you’re stuck. Choose{' '}
                  <strong>How should I study?</strong> for help planning a session or reviewing for an exam.
                  Without AI, Dot gives study steps you can follow using your own material.
                </p>
              </>
            ),
          },
          {
            id: 'practice-by-course',
            title: 'Practise by course',
            body: (
              <>
                <p>
                  Choose <strong>Practice by course</strong> to pick from your saved subjects. You can also
                  ask directly, for example “Quiz me on SAT Math” or “Help me study for IB Math AA HL.”
                  Include the board, tier, exam route or sitting if it changes the type of question you want
                  to practise. Use the provider’s current materials for official papers and exam rules.
                </p>
              </>
            ),
          },
          {
            id: 'example-prompts',
            title: 'Try a prompt',
            body: (
              <>
                <ul className={'docs-prompts'}>
                  <li>
                    <q>What should I do now?</q>
                    <span>Find the next session on today’s plan.</span>
                  </li>
                  <li>
                    <q>When am I free on Friday?</q>
                    <span>Check for free study time.</span>
                  </li>
                  <li>
                    <q>Add 30 min Math on Sunday</q>
                    <span>Find a time for a session in a subject you’ve added.</span>
                  </li>
                  <li>
                    <q>I have a Math test on Friday</q>
                    <span>Draft a test for you to review.</span>
                  </li>
                  <li>
                    <q>I got 1350 on the SAT</q>
                    <span>Record a grade on the subject’s own scale.</span>
                  </li>
                  <li>
                    <q>Plan my week</q>
                    <span>Fill your free study time with sessions.</span>
                  </li>
                </ul>
              </>
            ),
          },
          {
            id: 'confirm-a-change',
            title: 'Review and confirm changes',
            body: (
              <>
                <p>
                  When Dot proposes a change, check the card and use its buttons to confirm or cancel. If Dot
                  can’t find a session, try including the subject, title, or day.
                </p>
              </>
            ),
          },
          {
            id: 'chat-history',
            title: 'Manage chat history',
            body: (
              <>
                <p>
                  Use <strong>New chat</strong> to start again or <strong>Earlier chats</strong> to reopen a
                  recent conversation. Chat history is stored in this browser. You can clear it from the
                  earlier chats menu with <strong>Delete all chats</strong>.
                </p>
              </>
            ),
          },
        ],
      },
    ],
  },
  {
    title: 'Settings and support',
    guides: [
      {
        slug: 'settings',
        title: 'Settings',
        description: 'Update your subjects, study hours, profile, and appearance.',
        sections: [
          {
            id: 'manage-subjects',
            title: 'Manage subjects',
            body: (
              <>
                <p>
                  Open <strong>Settings</strong> and find <strong>Subjects</strong>. Enter a subject name and
                  choose <strong>Add subject</strong>. Use the controls beside an existing subject to manage
                  it.
                </p>
                <p>
                  Use <strong>Graded</strong> to choose how a subject is marked, such as IB 1 to 7, percent,
                  letters, or an exam score, and <strong>Your goal</strong> to set the grade you’re aiming
                  for. Seven fills in the scale for subjects it knows. Once a subject has grades, its scale
                  stays fixed so the grades keep their meaning.
                </p>
              </>
            ),
          },
          {
            id: 'study-hours',
            title: 'Set your study hours',
            body: (
              <>
                <p>
                  Under <strong>Study hours</strong>, set the start and end times for each day you’re
                  available. Use <strong>Copy Monday to weekdays</strong> if those days share the same
                  schedule. Choose <strong>Save study hours</strong> to apply the change.
                </p>
              </>
            ),
          },
          {
            id: 'profile-and-appearance',
            title: 'Change your profile or appearance',
            body: (
              <>
                <p>
                  Update your details, goal, or country under <strong>Study profile</strong>, pick how Dot
                  looks under <strong>Dot’s look</strong>, and choose <strong>Save study profile</strong>.
                  Under <strong>Appearance</strong>, choose Light, Dark, or System to follow your device’s
                  setting. The theme is stored in this browser.
                </p>
                <p>
                  Under <strong>Dream university</strong>, search about 10,000 universities and pick yours.
                  Seven shows how hard it usually is to get in, which you can change, since it often depends on
                  the course. Before you save, you’ll see which goals and how much study pace it raises. Seven
                  never lowers anything you’ve set. Choose <strong>Remove</strong> to drop it. Your goals stay
                  as they are.
                </p>
              </>
            ),
          },
        ],
      },
      {
        slug: 'account',
        title: 'Account and data',
        description: 'Recover access, download study records, or get help with your account.',
        sections: [
          {
            id: 'reset-a-password',
            title: 'Reset your password',
            body: (
              <>
                <p>
                  Ask the person who runs your Seven installation to reset your password. If you run Seven
                  yourself, use the command in <a href={'/help.html#password'}>Reset your password</a>. A
                  reset signs out the account’s active sessions.
                </p>
              </>
            ),
          },
          {
            id: 'download-your-data',
            title: 'Download your study data',
            body: (
              <>
                <p>
                  Go to <strong>Settings</strong>, then <strong>Account</strong>, and choose{' '}
                  <strong>Download study data</strong>. Your browser saves a JSON file with a copy of your
                  study records. See the <a href={'/privacy.html'}>Privacy Policy</a> for how Seven stores
                  your data.
                </p>
              </>
            ),
          },
          {
            id: 'get-account-help',
            title: 'Get account help',
            body: (
              <>
                <p>
                  For a fresh study setup, ask your Seven admin about a study-data reset. For account deletion
                  or privacy requests, <a href={'/help.html#contact'}>contact your Seven operator</a>.
                </p>
              </>
            ),
          },
        ],
      },
      {
        slug: 'run-locally',
        title: 'Run Seven locally',
        description: 'Start the server on your computer and back up your installation.',
        sections: [
          {
            id: 'start-the-server',
            title: 'Start the server',
            body: (
              <>
                <p>Install Node.js 24 or newer. From the Seven project folder, run:</p>
                <pre>
                  <code>npm run dev</code>
                </pre>
                <p>
                  Open <code>http://localhost:7777</code> in your browser. The server listens on the local
                  computer. If the port is taken, choose a different one with{' '}
                  <code>PORT=7778 npm run dev</code>.
                </p>
              </>
            ),
          },
          {
            id: 'back-up-data',
            title: 'Back up installation data',
            body: (
              <>
                <p>
                  Seven stores accounts and study records in <code>data/seven.db</code> by default. Stop the
                  server before copying the data directory. If you configured <code>SEVEN_DATA</code>, copy
                  that directory instead.
                </p>
              </>
            ),
          },
          {
            id: 'manage-local-accounts',
            title: 'Manage local accounts',
            body: (
              <>
                <p>
                  Run <code>node server/cli.mjs user your-username</code> to create an account or reset its
                  password. Run <code>node server/cli.mjs admin your-username</code> to grant an existing
                  account admin access. Use the same data directory as the running server.
                </p>
                <p>
                  Admins can open <strong>Admin panel</strong> from the account menu to reset study data for
                  an account and restart its setup. The account keeps its login.
                </p>
              </>
            ),
          },
        ],
      },
    ],
  },
];
