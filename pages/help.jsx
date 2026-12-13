import InformationPage from '../components/InformationPage';

export default function Help() {
  return (
    <InformationPage
      title="Help"
      description="Get back into your account, manage your study data, or report a problem."
      current="help"
    >
      <section id="password">
        <h2>Reset your password</h2>
        <p>
          Ask the person who runs your Seven installation to reset your password. If you run Seven yourself,
          open a terminal in the project folder and run <code>node server/cli.mjs user your-username</code>{' '}
          using the same data directory as the running server. Enter the new password when prompted. A
          password reset signs that account out of all active sessions.
        </p>
      </section>
      <section id="study-data">
        <h2>Manage your study records</h2>
        <p>
          Go to <a href="/dashboard.html#settings">Settings</a> to update your subjects and study hours, or
          choose <strong>Download study data</strong> to save a copy of your records. For step-by-step guides
          to planning, grades, tests, and Dot, visit <a href="/docs">Seven Docs</a>.
        </p>
        <p>
          To start over, ask your Seven admin about a study-data reset. For account deletion or other privacy
          requests, <a href="#contact">contact the person who runs the installation</a>.
        </p>
      </section>
      <section id="contact">
        <h2>Contact your Seven operator</h2>
        <p>
          If someone set up Seven for you, contact them through the channel they used to share it. The
          operator is the person who runs the Seven server and manages its local data. If you started Seven
          from a terminal on your own computer, you run that installation.
        </p>
        <p>
          When reporting a problem, include the page address, what you were trying to do, and any error
          message. Keep passwords and private study records out of the report.
        </p>
      </section>
    </InformationPage>
  );
}
