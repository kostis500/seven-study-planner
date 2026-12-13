import InformationPage from '../components/InformationPage';

export default function Privacy() {
  return (
    <InformationPage
      title="Privacy Policy"
      description="What Seven saves, where it stays, and how to manage it."
      current="privacy"
      updated
    >
      <section id="scope">
        <h2>Which version this covers</h2>
        <p>
          This policy describes the Seven web app when it runs on your computer. The person who runs your
          installation manages its account database and any copies they make.
        </p>
      </section>
      <section id="collection">
        <h2>What Seven stores and why</h2>
        <p>
          Seven saves your username or email address, a password hash, and your account creation date to
          manage sign-in. It temporarily tracks failed login attempts in memory to limit repeated guesses.
        </p>
        <p>
          Seven stores the study information you enter, including your profile, subjects, grades, tests,
          tasks, available hours, busy times, and study sessions. It uses this information to save your
          progress and build your study plan.
        </p>
        <p>
          Try Seven creates a temporary sample workspace with no signup. Changes stay with that workspace.
          It expires after two hours and its records are removed when someone next starts a demo or when you
          choose Exit demo. Dot chats in the sample workspace are kept only while the page is open.
        </p>
        <p>
          Seven stores friend codes, requests, and connections. When you send or receive a request, the other
          person sees your first name and your username if you sign in with one. Accepted friends can also see
          your study level and study goal. You can manage requests and remove friends from the dashboard’s
          Friends panel.
        </p>
        <p>
          Dot answers in your browser using your study records. The browser keeps up to 12 recent chats on
          that device. If you confirm a change in Dot, Seven saves the resulting study record with your
          account.
        </p>
      </section>
      <section id="storage">
        <h2>Where your data stays</h2>
        <p>
          The local Seven server stores account and study records in a SQLite database. The person who
          operates the installation can access the database. Regular account records stay there until someone
          removes them. Copies may remain in backups made by the operator.
        </p>
        <p>
          Seven uses browser storage for sign-in and preferences. Older versions can also leave study records
          in the browser for import. The <a href="/cookies.html">Cookie Policy</a> explains what stays in your
          browser and how to clear it.
        </p>
        <p>
          Your browser requests the Geist typeface from Google Fonts. Google receives the information needed
          to serve the font, including your IP address. See{' '}
          <a href="https://fonts.googleblog.com/2022/11/your-privacy-and-google-fonts.html">
            Google’s explanation of font requests
          </a>
          .
        </p>
      </section>
      <section id="controls">
        <h2>View, correct, or remove your data</h2>
        <p>
          Open <a href="/dashboard.html#settings">Settings</a> to update your study profile or choose{' '}
          <strong>Download study data</strong> to save a JSON copy of your study records. You can edit or
          remove individual records in the dashboard.
        </p>
        <p>
          To request account access, correction, or deletion,{' '}
          <a href="/help.html#contact">contact the person who runs your installation</a>. A study-data reset
          clears the dashboard and restarts setup while keeping the login. To remove local conversations, open{' '}
          <strong>Earlier chats</strong> in Dot and choose <strong>Delete all chats</strong>.
        </p>
      </section>
    </InformationPage>
  );
}
