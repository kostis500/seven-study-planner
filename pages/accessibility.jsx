import InformationPage from '../components/InformationPage';

export default function Accessibility() {
  return (
    <InformationPage
      title="Accessibility"
      description="Ways to use Seven and report anything that gets in your way."
      current="accessibility"
      updated
    >
      <section id="using-seven">
        <h2>Using Seven</h2>
        <p>
          We aim to make the Seven web app usable with a keyboard and assistive technology. These information
          pages have a skip link, visible keyboard focus, and headings for navigation.
        </p>
        <p>
          Use your browser’s zoom to enlarge text. In the dashboard, go to <strong>Settings</strong>, then{' '}
          <strong>Appearance</strong> to choose Light, Dark, or System.
        </p>
      </section>
      <section id="visual-tools">
        <h2>Study tools and visual views</h2>
        <p>
          Some parts of Seven use visual layouts, such as the weekly calendar and subject maps. If a view is
          difficult to use, try the task list in Today, the grade list in Grades, or the assessment list in
          Tests. Seven’s interactive study tools require JavaScript.
        </p>
      </section>
      <section id="feedback">
        <h2>Report an accessibility issue</h2>
        <p>
          If a page or action is difficult to use,{' '}
          <a href="/help.html#contact">contact the person who runs Seven</a>. Include the page, the action you
          tried, your browser, and any assistive technology you used. If you need the information in another
          format, include that in your request.
        </p>
      </section>
    </InformationPage>
  );
}
