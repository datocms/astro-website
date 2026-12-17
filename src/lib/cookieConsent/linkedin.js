// The LinkedIn Insight Tag. index.ts gives LINKEDIN_PARTNER_ID.
window._linkedin_partner_id = LINKEDIN_PARTNER_ID;
window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
window._linkedin_data_partner_ids.push(LINKEDIN_PARTNER_ID);

if (!window.lintrk) {
  window.lintrk = (action, data) => window.lintrk.q.push([action, data]);
  window.lintrk.q = [];
}

const tag = document.createElement('script');
tag.async = true;
tag.src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';
document.head.appendChild(tag);
