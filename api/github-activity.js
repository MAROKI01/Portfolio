import { getActivity } from '../lib/github-activity.js';

// Shared Vercel edge cache avoids hitting GitHub for every visitor.
export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({error:'Method not allowed'});
  }
  try {
    const result = await getActivity();
    response.setHeader('Cache-Control','public, max-age=300, s-maxage=1800, stale-while-revalidate=86400');
    return response.status(200).json(result);
  } catch {
    response.setHeader('Cache-Control','public, max-age=30, s-maxage=60');
    return response.status(503).json({items:[], error:'Activity temporarily unavailable'});
  }
}
