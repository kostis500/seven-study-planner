export default function DashboardData({ data }) {
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');

  return <script id="dashboard-data" type="application/json" dangerouslySetInnerHTML={{ __html: json }} />;
}
