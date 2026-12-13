export const config = { api: { bodyParser: false } };

export default async function api(req, res) {
  const { handleApi } = await import('../../server/server.mjs');
  await handleApi(req, res, req.query.endpoint);
}
