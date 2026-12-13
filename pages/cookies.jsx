import InformationPage from '../components/InformationPage';

export default function Cookies() {
  return (
    <InformationPage
      title="Cookie Policy"
      description="How Seven keeps you signed in and remembers this browser’s settings."
      current="cookies"
      updated
    >
      <section id="session">
        <h2>Sign-in cookie</h2>
        <p>
          Seven sets one first-party cookie called <code>seven</code> when you sign in or create an account.
          It holds a random session token that lets the local server recognize your account.
        </p>
        <p>
          By default, the cookie lasts for the browser session and the server session expires after one day.
          If you choose <strong>Keep me logged in on this device</strong>, both can last for up to 30 days.
          Logging out ends the current session and clears the cookie.
        </p>
      </section>
      <section id="browser-storage">
        <h2>Local storage</h2>
        <p>
          Seven uses local storage for your appearance and sidebar preferences and for up to 12 recent Dot
          chats. Older copies of Seven may leave study records in this browser that the current dashboard can
          import.
        </p>
        <p>
          These entries stay in your browser until you clear them or Seven replaces or removes them. Seven
          uses neither advertising nor analytics cookies in this version.
        </p>
      </section>
      <section id="clear">
        <h2>Manage what this browser saves</h2>
        <p>
          Log out to end your session. To remove browser preferences and saved conversations, clear site data
          for this Seven address in your browser. You can also clear conversations from{' '}
          <strong>Earlier chats</strong> in Dot. Clearing site data leaves your server-side study records in
          place.
        </p>
        <p>
          If you block the sign-in cookie, Seven will be unable to keep you logged in. See the{' '}
          <a href="/privacy.html">Privacy Policy</a> for ways to manage your account and study records.
        </p>
      </section>
    </InformationPage>
  );
}
