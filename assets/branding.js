(() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 260">
    <g fill="none" stroke="#d9ad49" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
      <path d="M205 87 260 38l55 49v75h-36v-48l-19-18-19 18v48h-36z"/>
    </g>
    <text x="260" y="205" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="38" font-weight="700" letter-spacing="7">EMERALD CITY</text>
    <text x="260" y="236" text-anchor="middle" fill="#d9ad49" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="8">INVESTORS</text>
  </svg>`;
  const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  document.querySelectorAll('img[src*="emerald-city-investors-logo"]').forEach(image => {
    image.src = source;
    image.removeAttribute('srcset');
    image.alt = 'Emerald City Investors';
    image.classList.add('emerald-brand-logo');
  });
})();
