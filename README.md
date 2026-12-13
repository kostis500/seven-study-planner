# Seven dashboard

Seven helps students schedule homework and study sessions, track tests and grades, and practise with Dot. Run it locally with Node.js 24 or newer.

```sh
npm ci
SEVEN_DOT=off npm run dev
```

This quickstart uses Dot’s built-in study guidance and homework parsing, so it needs no external AI account. For a production build, run `npm run build` and then `SEVEN_DOT=off npm start`.

Seven uses the Next.js Pages Router. React pages and shared components live in `pages/` and `components/`. Next.js API routes in `pages/api/` use the SQLite stores in `server/`. The setup wizard, some dashboard features, and canvas animations still use the existing browser modules in `public/` so they can share the same study state and interactions. Existing `.html` addresses continue to work.

Open [Seven](http://localhost:7777) and choose **Start your study plan** to create an account. Setup takes five steps: you (country, what you study for, and Dot’s look), subjects, study hours, goals and exam dates, and a first week that Dot can plan for you. Your progress saves as you continue, and you can skip straight to the dashboard. Use **Log in** if you already have an account.

To create an account from the terminal or reset a local password, run `node server/cli.mjs user your-username`. Resetting a password signs out that account’s active sessions.

To grant admin access to an existing account, run `node server/cli.mjs admin your-username` using the same data directory as the running server. Open **Admin panel** from the account menu or visit [the admin panel](http://localhost:7777/admin.html). Search for an account, select it, and confirm **Reset study data** to clear its study records and restart the five-step guide. The user keeps their login and signs in again to start setup. When you reset your own account, **Start my setup** takes you straight to the guide.

Edit your study profile, subjects, and study hours in **Settings**. Use **Today** for tasks, **This week** for sessions and busy time, **New grade** to record grades, and **Tests** to manage upcoming assessments. Dot understands common study-planning requests and asks before saving an assessment or changing the plan.

Use **Homework** to add homework. Pick the lesson, write what the homework is and choose when it's due: **Tomorrow**, **Next lesson** (once Seven has seen which day that lesson's homework is usually due), **In a week**, or any date. Writing "for Friday" or "due 18/12" fills in the due date for you. Choose how big it is: **Quick** (15 minutes), **Normal** (your session length) or **Big** (two sessions on different days). Seven puts the homework on the To do list and fits study time for it into your first free study hours before the due date. It passes over days that already have three sessions while a lighter day is free. Homework that's already in is skipped, and **Undo** takes back any change.

**Still to do** lists your open homework as Late, Today and tomorrow, This week, Later and No due date, with how many days are left and when it's planned. Tick a piece off and its planned time that hasn't come yet is freed. **Fit it in** plans time for homework that has none; late homework gets the first free time today or tomorrow. A short line is read in the browser with built-in rules (`server/homework-rules.mjs`). A longer pasted message goes to Claude, like Dot, so a list of several tasks becomes separate homework. Text only, not photos or files.

Open **Dot** and try **Quiz me** or **How should I study?**. Dot can guide recall, spaced review, worked examples, active reading, exam preparation, feedback, planning, and getting started. With AI off, the same starters offer study instructions to follow on your own. The server loads the coaching instructions from `server/dot-skills/` at startup. See [the study research report](reports/Dot%20study%20skills.md) for the evidence behind them.

Use **Practice by course** and select a saved subject for a breakdown of what to study, how to practise it, and how to check your work. The breakdown also shows the topic starters in Seven for that level, when available. It works with AI off. Try “Study breakdown for IB Math AA HL” or “Study breakdown for SAT Standard English Conventions” to open a guide directly. Dot uses the same breakdown to guide questions and feedback. See [the curriculum research](reports/Dot%20curriculum%20tracks.md) for official sources and examples.

Each study system has an editable JSON guide in `server/dot-curricula/`. In `subjects`, use the exact title in Seven's catalog and provide `focus`, `practice`, and `check`. The catalog's language templates use `{language}` for the target language. Exams can add an optional `sections` table with the same fields. The guide also holds a summary, coaching steps, a sample request and source links. Use the existing track ID in `track` when adding a variant. Optional `match`, `priority`, `group`, and `levels` fields select the variant in chat or from saved subjects. Restart Seven after an edit so the server and dashboard load the same guidance.

Dot answers through Claude, using the Claude Code login on this computer (`claude -p`), so no API key is needed. Install Claude Code and log in once with `claude`. Each question takes a few seconds. If Claude Code isn't there or can't answer, Dot uses its built-in answers instead. Set `SEVEN_DOT_MODEL=opus` for a stronger model (default: `haiku`, the fastest), or `SEVEN_DOT=off` to turn the AI off. This is for you on your own computer: before other people use Dot, switch it to an Anthropic API key, because a Claude subscription can't power an app for other people.

The server listens on the local computer. Account data is stored in `data/seven.db`. Stop Seven before copying the data directory for a backup. Set `SEVEN_DATA` to use a different data directory, or `PORT` to use a different local port.

When an account opens the new dashboard on a browser with records from the previous version, Seven imports that account’s added tests and study sessions. Use the same hostname and port as before so the browser can find its old storage.
