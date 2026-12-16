import DashboardDialogs from '../components/dashboard/DashboardDialogs';
import CommunityView from '../components/dashboard/CommunityView';
import SettingsView from '../components/dashboard/SettingsView';
import WeekView from '../components/dashboard/WeekView';
import DashboardNavigation from '../components/dashboard/DashboardNavigation';
import { protectedPage } from '../server/page-access.mjs';
import DashboardData from '../components/DashboardData';
import TaskList from '../components/TaskList';
import HomeworkInbox from '../components/HomeworkInbox';

export default function Dashboard({ admin, data, forbidden }) {
  if (forbidden)
    return (
      <main className="wrap">
        <h1>Access is restricted.</h1>
      </main>
    );

  return (
    <>
      <DashboardData data={data} />
      <DashboardNavigation admin={admin} demo={data.demo} />
      <main className="db__main" id="main" tabIndex="-1" data-demo={data.demo || undefined}>
        {data.demo && (
          <aside className="db__demo" aria-label="Sample workspace">
            <p><strong>Sample workspace</strong> <span>Expires after two hours.</span></p>
            <a href="#subject/math">Explore Mathematics</a>
            <a href="#dot">Try a change with Dot</a>
          </aside>
        )}
        <h1 className="db__title" id="main-title">
          Today
        </h1>
        <div className="db__save" hidden>
          <span role="status" />{' '}
          <button type="button" hidden>
            Retry saving
          </button>{' '}
          <a href="" hidden>
            Reload dashboard
          </a>
        </div>

        <section className="td" data-page="today" aria-label="Today's plan">
          <p className="td__date" />
          <TaskList initialTasks={data.state.tasks} initialSubjects={data.state.subjects} />
          <div className="td__sheet">
            <div className="td__words">
              <p className="td__when" />
              <h2 className="td__title" />
              <p className="td__subject">
                <span className="sb__glyph" />
                <span />
              </p>
              <p className="td__why" />
              <p className="td__pickup" hidden />
              <form className="td__resume" hidden>
                <label htmlFor="study-next-step">Next step</label>
                <textarea id="study-next-step" name="nextStep" rows="2" maxLength={240} placeholder="Start question 5" />
                <button type="submit">Save next step</button>
                <span className="td__resume-status" role="status" />
              </form>
              <div className="td__acts">
                <button className="td__go" type="button">
                  Start
                </button>
                <button className="td__done" type="button" hidden>
                  Done
                </button>
                <span className="td__left" />
              </div>
            </div>

            <div className="td__clock" aria-hidden="true" />
          </div>
          <div className="td__feedback" hidden />
          <form className="td__resume td__finish-note" hidden>
            <label htmlFor="study-finish-note" />
            <textarea id="study-finish-note" name="nextStep" rows="2" maxLength={240} placeholder="What should you do when you come back?" />
            <button type="submit">Save next step</button>
            <span className="td__resume-status" role="status" />
          </form>
          <div className="td__plan">
            <h2 className="td__cap">All sessions</h2>
            <ol className="td__list" />
            <p className="td__tomorrow" />
          </div>
        </section>

        <section className="df ib" data-page="inbox" aria-label="Homework" hidden>
          <p className="ib__intro">
            Pick the lesson, write what the homework is and when it’s due. Seven adds it to your to-do list and fits
            study time for it into your plan before the due date.
          </p>
          <HomeworkInbox initialSubjects={data.state.subjects} />
        </section>
        <WeekView />
        <section className="gb" data-page="grades" aria-label="Your grades" hidden>
          <h2 className="gb__points" />
          <p className="gb__how" />
          <p>
            <a href="#new-grade">Add a grade</a>
          </p>
          <ul className="gb__list" />
        </section>
        <section className="df" data-page="new-grade" aria-label="Grade entry" hidden>
          <p id="grade-empty" hidden>
            <a href="#settings">Add a subject</a> before recording a grade.
          </p>
          <form className="df__form" id="grade-form">
            <label>
              Subject
              <select name="subject" required />
            </label>
            <label>
              Type
              <select name="kind" defaultValue="test">
                <option value="test">Test</option>
                <option value="exam">Exam</option>
                <option value="term">Term grade</option>
              </select>
            </label>
            <label>
              Assessment
              <input name="what" maxLength="120" placeholder="Unit 3 test" required />
            </label>
            <label>
              Date
              <input name="date" type="date" required />
            </label>
            <label>
              <span className="df__grade-label">Grade</span>
              <input name="grade" inputMode="decimal" autoComplete="off" required />
            </label>
            <label hidden>
              Grade
              <select name="letter" disabled />
            </label>
            <label className="df__full">
              Topics that cost marks <span>(optional, one per line)</span>
              <textarea name="topics" rows="3" maxLength="2000" />
            </label>
            <div className="df__actions">
              <button type="submit">Save grade</button>
              <a href="#grades">Cancel</a>
            </div>
            <p className="df__message" role="status" hidden />
          </form>
        </section>
        <SettingsView />
        <section className="ts" data-page="tests" aria-label="Your tests" hidden>
          <h2 className="ts__next" />
          <p className="ts__how" />
          <ul className="ts__list" />
          <button className="ts__add" type="button">
            <span className="sb__glyph" data-glyph="plus" />
            Add a test
          </button>
          <details className="df ts__past" hidden>
            <summary>Past tests</summary>
            <ul className="df__list" />
          </details>
        </section>

        <section className="sj" data-page="subject" aria-label="Your subject" hidden>
          <div className="sj__field">
            <canvas aria-hidden="true" />
            <div className="sj__top">
              <div className="sj__words">
                <p className="sj__name" aria-hidden="true" />
                <p className="sj__how" />
              </div>
              <div className="sj__facts">
                <a href="#grades">
                  <b />
                  <span>average</span>
                </a>
                <button className="sj__goal-fact" type="button" aria-controls="sj-goal">
                  <b />
                  <span />
                </button>
                <a href="#tests">
                  <b />
                  <span />
                </a>
              </div>
            </div>
            <div className="sj__scroll">
              <div className="sj__row" role="group" aria-label="Topics" />
            </div>
          </div>
          <p className="sj__pickup" hidden />
          <div className="sj__card" id="sj-card">
            <div>
              <h2 className="sj__topic" />
              <p className="sj__why" />
            </div>
            <div className="sj__do">
              <p className="sj__next">
                <span />
                <b />
              </p>
              <div className="sj__acts">
                <button className="sj__go" type="button" />
                <button className="sj__done" type="button" hidden>
                  Done
                </button>
                <span className="sj__left" />
              </div>
              <p className="sj__note" hidden>
                <span />
                <button type="button">Undo</button>
              </p>
            </div>
          </div>
          <section className="sj__goal" id="sj-goal" aria-labelledby="sj-goal-title">
            <div>
              <h2 id="sj-goal-title">Your goal</h2>
              <p className="sj__goal-how" />
            </div>
            <div className="sj__aims" role="group" aria-labelledby="sj-goal-title" />
            <div className="sj__goal-more">
              <form className="sj__other" hidden>
                <label>
                  <span>Another goal</span>
                  <input name="goal" inputMode="decimal" autoComplete="off" />
                </label>
                <button type="submit">Set</button>
              </form>
              <button className="sj__clear" type="button" hidden>
                Remove goal
              </button>
            </div>
          </section>
          <div className="sj__two">
            <div>
              <h2>Coming up</h2>
              <ul className="sj__soon" />
              <p className="sj__week" />
            </div>
            <div>
              <h2>Your grades</h2>
              <ul className="sj__grades" />
              <p className="sj__none">Your first grade will show up here.</p>
              <p>
                <a className="sj__add" href="#new-grade">
                  Add a test, exam or term grade
                </a>
              </p>
            </div>
          </div>
        </section>

        <CommunityView />
        <section className="dk" data-page="dot" aria-label="Ask Dot" hidden>
          <div className="dk__bar">
            <button className="dk__new" type="button" hidden>
              New chat
            </button>
            <button
              className="dk__earlier"
              type="button"
              aria-expanded="false"
              aria-controls="dk-chats"
              hidden
            >
              Earlier chats
            </button>
            <div className="dk__chats" id="dk-chats" hidden />
          </div>
          <div className="dk__log" hidden />
          <div className="dk__foot">
            <canvas aria-hidden="true" />
            <form className="dk__box">
              <textarea
                rows="1"
                maxLength="2000"
                aria-label="Ask Dot"
                placeholder="What do you need?"
                autoComplete="off"
                enterKeyHint="send"
              />
              <p>Dot always asks before it changes anything</p>
              <button className="dk__send" type="submit" aria-label="Ask">
                <span className="sb__glyph" />
              </button>
            </form>
            <ul className="dk__try" aria-label="Things to ask" />
          </div>
        </section>
      </main>
      <DashboardDialogs />
    </>
  );
}

export const getServerSideProps = protectedPage('dashboard');
