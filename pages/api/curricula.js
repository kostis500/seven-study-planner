import { curriculumScript } from '../../server/dot-curricula.mjs';

export default function curricula(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Content-Length', Buffer.byteLength(curriculumScript));
  res.end(req.method === 'HEAD' ? undefined : curriculumScript);
}
