(() => {
  const state = { pin: sessionStorage.getItem('emerald_admin_pin') || '', leads: [], stats: {} };
  const $ = (selector) => document.querySelector(selector);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const formatDate = (value) => new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(value));

  async function load() {
    $('#loading').hidden = false;
    $('#admin-error').hidden = true;
    const response = await fetch('/api/leads', { headers: { 'x-admin-pin': state.pin } });
    if (response.status === 401) throw new Error('Invalid admin PIN.');
    if (!response.ok) throw new Error('Could not load lead data.');
    const data = await response.json();
    state.leads = data.leads || [];
    state.stats = data.stats || {};
    render();
    $('#loading').hidden = true;
  }

  function contact(lead) {
    return `<strong>${escapeHtml(lead.full_name)}</strong><a href="tel:${escapeHtml(lead.phone)}">${escapeHtml(lead.phone)}</a>${lead.email ? `<a href="mailto:${escapeHtml(lead.email)}">${escapeHtml(lead.email)}</a>` : ''}`;
  }

  function render() {
    $('#stat-total').textContent = state.stats.total ?? 0;
    $('#stat-new').textContent = state.stats.new_count ?? 0;
    $('#stat-today').textContent = state.stats.today ?? 0;
    $('#stat-week').textContent = state.stats.week ?? 0;
    $('#recent-leads').innerHTML = state.leads.slice(0, 6).map(lead => `<article class="lead-row"><div>${contact(lead)}</div><div><strong>${escapeHtml(lead.property_address)}</strong><span>${lead.listed_with_agent == null ? 'Listing status unknown' : lead.listed_with_agent ? 'Currently agent-listed' : 'Not agent-listed'}</span></div><div><span class="badge">${escapeHtml(lead.status)}</span><time>${formatDate(lead.created_at)}</time></div></article>`).join('') || '<div class="empty">No leads yet. New form submissions will appear here.</div>';
    renderTable(state.leads);
  }

  function renderTable(leads) {
    $('#leads-body').innerHTML = leads.map(lead => `<tr><td>${contact(lead)}</td><td><strong>${escapeHtml(lead.property_address)}</strong><span>${escapeHtml(lead.source)}</span></td><td>${lead.listed_with_agent == null ? '—' : lead.listed_with_agent ? 'Yes' : 'No'}</td><td><span class="${lead.informational_consent ? 'consent' : ''}">Info: ${lead.informational_consent ? 'Yes' : 'No'}</span><span class="${lead.marketing_consent ? 'consent' : ''}">Marketing: ${lead.marketing_consent ? 'Yes' : 'No'}</span></td><td>${formatDate(lead.created_at)}</td></tr>`).join('');
    $('#empty').hidden = leads.length > 0;
  }

  function showDashboard() {
    $('#login').hidden = true;
    $('#dashboard').hidden = false;
    load().catch(error => {
      if (error.message.includes('PIN')) return logout(error.message);
      $('#loading').hidden = true;
      $('#admin-error').textContent = error.message;
      $('#admin-error').hidden = false;
    });
  }

  function route() {
    const view = location.hash === '#leads' ? 'leads' : 'overview';
    document.querySelectorAll('.view').forEach(el => el.hidden = el.id !== `${view}-view`);
    document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    $('#page-title').textContent = view === 'leads' ? 'Leads' : 'Overview';
    $('.sidebar').classList.remove('open');
  }

  function logout(message = '') {
    sessionStorage.removeItem('emerald_admin_pin');
    state.pin = '';
    $('#dashboard').hidden = true;
    $('#login').hidden = false;
    $('#pin').value = '';
    $('#login-error').textContent = message;
    $('#pin').focus();
  }

  $('#pin-form').addEventListener('submit', async event => {
    event.preventDefault();
    state.pin = $('#pin').value.trim();
    sessionStorage.setItem('emerald_admin_pin', state.pin);
    showDashboard();
  });
  $('#logout').addEventListener('click', () => logout());
  $('#refresh').addEventListener('click', () => load());
  $('#menu').addEventListener('click', () => $('.sidebar').classList.toggle('open'));
  $('#search').addEventListener('input', event => {
    const q = event.target.value.toLowerCase();
    renderTable(state.leads.filter(lead => [lead.full_name,lead.phone,lead.email,lead.property_address].some(value => String(value || '').toLowerCase().includes(q))));
  });
  window.addEventListener('hashchange', route);
  route();
  if (state.pin) showDashboard();
})();
