module.exports = (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).end();
  }
  const url = process.env.STACK_ORDERS_SUPABASE_URL;
  const key = process.env.STACK_ORDERS_SUPABASE_PUBLISHABLE_KEY;
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url || '') || !key?.startsWith('sb_publishable_')) {
    return response.status(503).json({ error: 'Orders backend is not configured' });
  }
  return response.status(200).json({ url, key });
};
