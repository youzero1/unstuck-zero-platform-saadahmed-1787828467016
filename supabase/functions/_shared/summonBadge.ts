// "Built with SUMMON" badge, injected into generated HTML
// Subtle fixed badge in bottom-left corner, removable by users
export const SUMMON_BADGE = `
<!-- Built with SUMMON badge, remove this block to hide -->
<a href="https://summon.dev" target="_blank" rel="noopener" id="summon-badge" style="
  position: fixed; bottom: 12px; left: 12px; z-index: 9999;
  display: flex; align-items: center; gap: 6px;
  padding: 6px 12px; border-radius: 20px;
  background: rgba(0,0,0,0.75); backdrop-filter: blur(8px);
  color: #fff; font-family: Inter, system-ui, sans-serif;
  font-size: 11px; font-weight: 500; text-decoration: none;
  opacity: 0.7; transition: opacity 0.2s;
" onmouseenter="this.style.opacity='1'" onmouseleave="this.style.opacity='0.7'">
  <svg width="16" height="16" viewBox="0 0 14 18" fill="none" style="flex-shrink:0">
    <rect x="4" y="0" width="6" height="2" fill="#F97316"/>
    <rect x="2" y="2" width="10" height="2" fill="#F97316"/>
    <rect x="0" y="4" width="14" height="2" fill="#F97316"/>
    <rect x="0" y="6" width="14" height="2" fill="#F97316"/>
    <rect x="2" y="6" width="2" height="2" fill="#fff"/>
    <rect x="8" y="6" width="2" height="2" fill="#fff"/>
    <rect x="0" y="8" width="14" height="2" fill="#F97316"/>
    <rect x="4" y="10" width="6" height="2" fill="#F97316"/>
    <rect x="2" y="12" width="4" height="2" fill="#F97316"/>
    <rect x="8" y="12" width="4" height="2" fill="#F97316"/>
    <rect x="0" y="14" width="4" height="2" fill="#F97316"/>
    <rect x="10" y="14" width="4" height="2" fill="#F97316"/>
  </svg>
  Built with SUMMON
</a>`;

export function injectBadge(html: string): string {
  // Inject before </body> if it exists, otherwise before </html>
  const bodyClose = html.lastIndexOf('</body>');
  if (bodyClose >= 0) {
    return html.substring(0, bodyClose) + SUMMON_BADGE + '\n' + html.substring(bodyClose);
  }
  const htmlClose = html.lastIndexOf('</html>');
  if (htmlClose >= 0) {
    return html.substring(0, htmlClose) + SUMMON_BADGE + '\n' + html.substring(htmlClose);
  }
  return html + SUMMON_BADGE;
}
