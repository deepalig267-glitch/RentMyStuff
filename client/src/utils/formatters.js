export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="540" viewBox="0 0 800 540">
      <rect width="800" height="540" fill="#EDF2F7"/>
      <rect x="290" y="160" width="220" height="160" rx="18" fill="#CBD5E1"/>
      <circle cx="355" cy="215" r="22" fill="#94A3B8"/>
      <path d="M315 295l65-58 45 40 35-28 30 46H315z" fill="#64748B"/>
      <text x="400" y="372" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="#1D3557">Rent My Stuff</text>
      <text x="400" y="402" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#64748B">No photo uploaded</text>
    </svg>`
  );

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
};

export const getImageUrl = (imagePath) => {
  if (!imagePath) return PLACEHOLDER_IMAGE;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  const base = import.meta.env.VITE_UPLOADS_BASE_URL || '';
  return `${base}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};
