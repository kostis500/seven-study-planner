import InformationPage from '../components/InformationPage';

export default function Terms() {
  return (
    <InformationPage
      title="Terms of Use"
      description="The terms for using Seven to organize your studies."
      current="terms"
      updated
    >
      <section id="service">
        <h2>Using Seven</h2>
        <p>
          Seven is a study planner for students at school, in the IB, and preparing for exams. You can use it
          to record your own grades, plan study sessions, and keep track of upcoming assessments.
        </p>
        <p>
          Check your deadlines, grades, and exam requirements against your school’s records and guidance. You
          decide which study recommendations to follow and which changes to confirm in Dot.
        </p>
      </section>
      <section id="account">
        <h2>Your account</h2>
        <p>
          Keep your password private and log out when you finish on a shared device. If you need help getting
          back into your account, see <a href="/help.html#password">password help</a>.
        </p>
        <p>
          Use Seven for information you have permission to enter. Respect other people’s accounts and data,
          and avoid actions that interfere with their use of Seven.
        </p>
      </section>
      <section id="records">
        <h2>Your study records</h2>
        <p>
          You retain any rights you have in the content you enter. Seven uses it to provide the features
          described in the <a href="/privacy.html">Privacy Policy</a>.
        </p>
        <p>
          Availability depends on the computer running your installation and the condition of its local data.
          You can save a copy of your records using <strong>Download study data</strong> in{' '}
          <a href="/dashboard.html#settings">Settings</a>.
        </p>
      </section>
      <section id="questions">
        <h2>Questions about these terms</h2>
        <p>
          Use <a href="/help.html#contact">Help</a> to reach the person who runs your installation. Any rights
          you have under applicable law still apply.
        </p>
      </section>
    </InformationPage>
  );
}
