// Vercel Serverless Function: retourne la position approximative du visiteur depuis les en-tetes Vercel.
module.exports = (req, res) => {
  const h = req.headers;
  const num = (v) => {
    if (v === undefined || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const city = h['x-vercel-ip-city']
    ? decodeURIComponent(h['x-vercel-ip-city'])
    : null;

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    lat: num(h['x-vercel-ip-latitude']),
    lon: num(h['x-vercel-ip-longitude']),
    city,
    country: h['x-vercel-ip-country'] || null
  });
};
