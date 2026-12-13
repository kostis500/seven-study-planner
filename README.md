<div align="center">
  <img src="./public/logo.svg" width="64" alt="">
  <h1>Seven</h1>
  <p>A student planner that turns homework, tests, and grades into a study week.</p>
  <p>
    <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16-111111?style=flat-square&amp;logo=nextdotjs" alt="Next.js 16"></a>
    <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-24%2B-26734D?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 24 or newer"></a>
    <a href="https://sqlite.org/"><img src="https://img.shields.io/badge/SQLite-local-2453D4?style=flat-square&amp;logo=sqlite&amp;logoColor=white" alt="Local SQLite storage"></a>
    <a href="#data-and-ai-access"><img src="https://img.shields.io/badge/AI-off%20by%20default-243CF1?style=flat-square" alt="External AI off by default"></a>
  </p>
  <p><a href="https://youtu.be/CNWee_l4TIE">Watch the 3-minute demo</a> · <a href="#run-seven">Run Seven</a> · <a href="#try-it">Try it</a> · <a href="#project-map">Project map</a></p>
  <a href="https://youtu.be/CNWee_l4TIE">
    <img src="./docs/assets/seven-demo-thumbnail.jpg" alt="Watch the Seven demo for Ryze Hacks 2026 on YouTube" width="960">
  </a>
</div>

## Run Seven

Requires **Node.js 24 or newer** and npm. From the repository directory, install the dependencies and start Seven.

```sh
npm ci
npm run dev
```

Open [localhost:7777](http://127.0.0.1:7777) and choose **Try Seven**. The sample workspace opens without an account and comes with classes, homework, grades, and tests. Open **Mathematics** in the sidebar, then ask Dot “I have a Mathematics test tomorrow” and approve the change. The demo uses built-in Dot and expires after two hours.

Choose **Start your study plan** to create your own account, add your subjects and study hours, and let Seven draft your first week.

For a production build on your computer, use `npm run build` followed by `npm start`.

## Try it

| Go to | Try this |
| --- | --- |
| **Homework** | Add a maths assignment, set a due date, and choose **Big** to split it across two study sessions. |
| **This week** | Open a scheduled session to move it, start it, or mark it done. |
| **Grades and Tests** | Record an assessment, try a grade what-if, and add an upcoming test. |
| **Subjects** | Open a subject from the sidebar to see its sessions, topics, and assessment notes. |
| **Dot** | Ask “What should I do now?” or choose **Practice by course** for subject-specific study guidance. |
| **Community** | View **Week Wrapped** or use two local accounts in separate browser profiles to try invitations and a shared focus timer. |

Find step-by-step guides in the app’s [handbook](http://127.0.0.1:7777/docs).

## Data and AI access

A standard run uses **no external AI**. Dot’s built-in planning, study guides, and rule-based homework parsing work without an API key or a Claude subscription.

The server binds to `127.0.0.1` and stores accounts and study data in `data/seven.db`. Account passwords are stored as salted hashes. Keep local databases and credentials outside Git. Set `SEVEN_DATA` to use a separate data directory or `PORT` to use a different local port.

<details>
<summary>Optional Claude Code integration for private use</summary>

Install [Claude Code](https://code.claude.com/docs/en/setup) 2.1.268 or newer on your own computer. Create a Seven account first, then replace `your-username` with the username or email you use to sign in to Seven.

```sh
node server/cli.mjs claude-login 'your-username'
SEVEN_DOT=local SEVEN_DOT_ACCOUNT='your-username' npm run dev
```

In the browser opened by the login command, sign in with **your own Claude subscription**. Then sign in to Seven with the account you selected. Use the same `SEVEN_DATA` setting in both commands if you keep your Seven database in a custom location.

Seven keeps this Claude Code login in a separate profile on your computer. Dot and the Homework Inbox verify that profile before using Claude. Other Seven accounts on the same instance continue to use built-in guidance. Keep the standard setup for shared demos.

</details>

## Project map

| Path | What lives there |
| --- | --- |
| [`pages/`](pages) and [`components/`](components) | Next.js Pages Router, dashboard, and in-app handbook |
| [`server/`](server) | SQLite storage, account management, homework parsing, and Dot |
| [`public/`](public) | Browser modules, styles, and animations |
| [`reports/`](reports) | Research behind [Dot’s study guidance](reports/Dot%20study%20skills.md) and [curriculum tracks](reports/Dot%20curriculum%20tracks.md) |

<details>
<summary>Local account administration</summary>

Run `node server/cli.mjs user your-username` to create an account or reset its password. A reset signs out its active sessions.

Run `node server/cli.mjs admin your-username` to grant admin access to an existing account. Use the same data directory as the running server. The **Admin panel** lets you reset an account’s study data and restart its setup.

</details>
