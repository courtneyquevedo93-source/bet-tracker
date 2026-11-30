(() => {
  const STORAGE_KEY = 'personal-bet-ledger-v1';
  const CURRENCY_KEY = 'personal-bet-ledger-currency-v1';
  const GAMES_KEY = 'sports-game-log-v1';
  const $ = (selector) => document.querySelector(selector);
  const dialog = $('#betDialog');
  const confirmDialog = $('#confirmDialog');
  const form = $('#betForm');
  const state = { bets: loadBets(), games: loadGames(), filter: 'all', query: '', currency: loadCurrency(), confirm: null };
  const fields = ['event', 'sport', 'selection', 'stake', 'odds', 'status', 'placedAt', 'notes', 'gameLink'];
  const settledStatuses = BetLedger.SETTLED;
  let toastTimer;

  function loadBets() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter((bet) => bet && typeof bet.id === 'string') : [];
    } catch {
      return [];
    }
  }

  function loadGames() {
    try {
      const parsed = JSON.parse(localStorage.getItem(GAMES_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter((game) => game && typeof game.id === 'string') : [];
    } catch {
      return [];
    }
  }

  function loadCurrency() {
    try {
      const saved = localStorage.getItem(CURRENCY_KEY);
      return ['USD', 'CAD', 'GBP', 'EUR', 'AUD'].includes(saved) ? saved : 'USD';
    } catch {
      return 'USD';
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bets));
      $('#storageStatus').textContent = 'Stored in this browser only; not synced or encrypted.';
      return true;
    } catch {
      $('#storageStatus').textContent = 'Browser storage is unavailable. Export a CSV copy.';
      return false;
    }
  }

  function persistCurrency() {
    try { localStorage.setItem(CURRENCY_KEY, state.currency); } catch { /* Keep the selection for this session. */ }
  }

  function money(value) {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: state.currency }).format(Number(value) || 0);
  }

  function localDateValue(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function displayDate(value) {
    if (!value) return '—';
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function visibleBets() {
    const query = state.query.trim().toLowerCase();
    return [...state.bets]
      .filter((bet) => state.filter === 'all' || (state.filter === 'pending' ? bet.status === 'pending' : settledStatuses.has(bet.status)))
      .filter((bet) => {
        if (!query) return true;
        const linked = bet.gameId ? BetLedger.gameLabel(BetLedger.findGame(state.games, bet.gameId)) : '';
        return [bet.event, bet.sport, bet.selection, bet.notes, linked].some((value) => String(value || '').toLowerCase().includes(query));
      })
      .sort((a, b) => String(b.placedAt || '').localeCompare(String(a.placedAt || '')) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  function renderSummary() {
    const summary = BetLedger.summarizeBets(state.bets);
    const profit = $('#profitValue');
    profit.textContent = money(summary.profit);
    profit.classList.toggle('positive', summary.profit > 0);
    profit.classList.toggle('negative', summary.profit < 0);
    $('#openValue').textContent = money(summary.openStake);
    $('#openNote').textContent = `${summary.pending} open ${summary.pending === 1 ? 'bet' : 'bets'}`;
    $('#settledValue').textContent = money(summary.settledStake);
    $('#recordNote').textContent = `${summary.wins} ${summary.wins === 1 ? 'win' : 'wins'} · ${summary.losses} ${summary.losses === 1 ? 'loss' : 'losses'}`;
    $('#roiValue').textContent = summary.settledStake ? `${summary.roi.toFixed(1)}%` : '—';
    $('#roiNote').textContent = summary.settledStake ? 'Profit ÷ settled stake' : 'No settled stake yet';
    $('#roiValue').classList.toggle('positive', summary.roi > 0);
    $('#roiValue').classList.toggle('negative', summary.roi < 0);
    $('#countAll').textContent = state.bets.length;
    $('#countOpen').textContent = state.bets.filter((bet) => bet.status === 'pending').length;
    $('#countSettled').textContent = state.bets.filter((bet) => settledStatuses.has(bet.status)).length;
    $('#clearAll').disabled = state.bets.length === 0;
    const linked = BetLedger.summarizeLinked(state.bets, state.games);
    const linkedNote = $('#linkedNote');
    if (linked.bets) {
      linkedNote.textContent = `${linked.bets} ${linked.bets === 1 ? 'bet' : 'bets'} on logged ${linked.bets === 1 ? 'game' : 'games'} · ${money(linked.stake)} staked · ${linked.profit > 0 ? '+' : ''}${money(linked.profit)} · ${linked.roi.toFixed(1)}% ROI on those`;
    } else {
      linkedNote.textContent = 'Link bets to a logged game to see profitability by situation.';
    }
    linkedNote.hidden = false;
  }

  function resultOptions(current) {
    return [
      ['pending', 'Open'], ['won', 'Won'], ['lost', 'Lost'], ['push', 'Push'], ['void', 'Void']
    ].map(([value, label]) => `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`).join('');
  }

  function renderRows() {
    const list = visibleBets();
    const rows = $('#betRows');
    const empty = $('#emptyState');
    rows.innerHTML = list.map((bet) => {
      const result = BetLedger.settleBet(bet);
      const profitClass = result.profit > 0 ? 'pos' : result.profit < 0 ? 'neg' : 'neutral';
      const profitText = bet.status === 'pending' ? '—' : `${result.profit > 0 ? '+' : ''}${money(result.profit)}`;
      const note = bet.selection ? escapeHTML(bet.selection) : (bet.notes ? escapeHTML(bet.notes) : 'No pick added');
      const linkedGame = bet.gameId ? BetLedger.findGame(state.games, bet.gameId) : null;
      const linkedLine = linkedGame ? `<span class="subline link" title="Linked game">${escapeHTML(BetLedger.gameLabel(linkedGame))}</span>` : (bet.gameId ? '<span class="subline link dim" title="Logged game no longer in your log">Game no longer in log</span>' : '');
      return `<article class="bet-row" data-id="${escapeHTML(bet.id)}">
        <span class="date">${escapeHTML(displayDate(bet.placedAt))}</span>
        <span class="event" title="${escapeHTML(bet.event)}">${escapeHTML(bet.event)}<span class="subline">${note}</span>${linkedLine}</span>
        <span class="subline">${escapeHTML(bet.sport || '—')}</span>
        <span class="num">${escapeHTML(money(bet.stake))}</span>
        <span class="num">${escapeHTML(Number(bet.odds).toFixed(2))}</span>
        <span><select class="result-select" data-action="status" aria-label="Result for ${escapeHTML(bet.event)}">${resultOptions(bet.status)}</select></span>
        <span class="profit ${profitClass}">${escapeHTML(profitText)}</span>
        <button class="icon-btn" type="button" data-action="delete" aria-label="Delete ${escapeHTML(bet.event)}">×</button>
      </article>`;
    }).join('');

    const noBets = state.bets.length === 0;
    empty.hidden = list.length > 0;
    $('#tableWrap').classList.toggle('is-empty', list.length === 0);
    if (noBets) {
      empty.querySelector('h2').textContent = 'Your ledger starts here.';
      empty.querySelector('p').textContent = 'Add a bet to record its stake, decimal odds, and eventual result. Nothing is placed from this page.';
      $('#emptyAdd').hidden = false;
    } else {
      empty.querySelector('h2').textContent = state.query || state.filter !== 'all' ? 'No bets match this view.' : 'No bets to show.';
      empty.querySelector('p').textContent = state.query || state.filter !== 'all' ? 'Try a different search or filter.' : 'Add another bet whenever you want to keep a record.';
      $('#emptyAdd').hidden = true;
    }
  }

  function render() {
    $('#currency').value = state.currency;
    renderSummary();
    renderRows();
  }

  function populateGameOptions(selected) {
    const select = $('#gameLink');
    const games = [...state.games].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const options = games.map((game) => {
      const label = BetLedger.gameLabel(game);
      return `<option value="${escapeHTML(game.id)}"${game.id === selected ? ' selected' : ''}>${escapeHTML(label)}</option>`;
    }).join('');
    select.innerHTML = `<option value="">— none —</option>${options}`;
  }

  function openForm() {
    form.reset();
    state.games = loadGames();
    $('#formError').textContent = '';
    $('#placedAt').value = localDateValue();
    $('#status').value = 'pending';
    populateGameOptions('');
    render();
    dialog.showModal();
    setTimeout(() => $('#event').focus(), 0);
  }

  function closeForm() { dialog.close(); }

  function readForm() {
    const data = Object.fromEntries(new FormData(form).entries());
    return {
      event: String(data.event || '').trim(),
      sport: String(data.sport || '').trim(),
      selection: String(data.selection || '').trim(),
      stake: Number(data.stake),
      odds: Number(data.odds),
      status: data.status,
      placedAt: data.placedAt || localDateValue(),
      notes: String(data.notes || '').trim(),
      gameId: String(data.gameLink || '').trim(),
      createdAt: new Date().toISOString()
    };
  }

  function makeId() {
    return globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function saveNewBet(event) {
    event.preventDefault();
    const bet = readForm();
    const error = BetLedger.validateBet(bet);
    if (error) {
      $('#formError').textContent = error;
      return;
    }
    bet.id = makeId();
    if (!settledStatuses.has(bet.status) && bet.status !== 'pending') bet.status = 'pending';
    state.bets.push(bet);
    persist();
    render();
    closeForm();
    showToast('Bet saved to this browser.');
  }

  function requestConfirmation(action, betId = null) {
    state.confirm = { action, betId };
    const deleting = action === 'delete';
    $('#confirmTitle').textContent = deleting ? 'Delete this bet?' : 'Clear this ledger?';
    $('#confirmText').textContent = deleting ? 'This removes the selected entry from this browser.' : 'This removes all saved bets from this browser.';
    $('#confirmYes').textContent = deleting ? 'Delete bet' : 'Clear ledger';
    confirmDialog.showModal();
  }

  function confirmAction() {
    if (!state.confirm) return;
    if (state.confirm.action === 'delete') {
      state.bets = state.bets.filter((bet) => bet.id !== state.confirm.betId);
      persist();
      render();
      showToast('Bet deleted.');
    } else {
      state.bets = [];
      persist();
      render();
      showToast('Ledger cleared.');
    }
    state.confirm = null;
    confirmDialog.close();
  }

  function changeStatus(id, status) {
    if (!['pending', 'won', 'lost', 'push', 'void'].includes(status)) return;
    const bet = state.bets.find((item) => item.id === id);
    if (!bet || bet.status === status) return;
    bet.status = status;
    persist();
    render();
    showToast(`Result updated: ${status}.`);
  }

  function csvCell(value) {
    return `"${String(value ?? '').replaceAll('"', '""')}"`;
  }

  function exportCsv() {
    if (!state.bets.length) {
      showToast('Add a bet before exporting.');
      return;
    }
    const columns = ['event', 'sport', 'selection', 'stake', 'decimal_odds', 'status', 'placed_date', 'net_profit', 'notes', 'linked_game'];
    const lines = [columns.join(',')];
    for (const bet of state.bets) {
      const result = BetLedger.settleBet(bet);
      const linked = bet.gameId ? BetLedger.gameLabel(BetLedger.findGame(state.games, bet.gameId)) : '';
      lines.push([
        bet.event, bet.sport, bet.selection, bet.stake, bet.odds, bet.status,
        bet.placedAt, bet.status === 'pending' ? '' : result.profit, bet.notes, linked
      ].map(csvCell).join(','));
    }
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `bet-ledger-${localDateValue()}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported.');
  }

  $('#openForm').addEventListener('click', openForm);
  $('#emptyAdd').addEventListener('click', openForm);
  $('#closeForm').addEventListener('click', closeForm);
  $('#cancelForm').addEventListener('click', closeForm);
  form.addEventListener('submit', saveNewBet);
  $('#currency').addEventListener('change', (event) => {
    state.currency = event.target.value;
    persistCurrency();
    render();
  });
  $('#search').addEventListener('input', (event) => {
    state.query = event.target.value;
    renderRows();
  });
  document.querySelectorAll('.filter').forEach((button) => button.addEventListener('click', () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    renderRows();
  }));
  $('#betRows').addEventListener('change', (event) => {
    const select = event.target.closest('[data-action="status"]');
    if (select) changeStatus(select.closest('.bet-row').dataset.id, select.value);
  });
  $('#betRows').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="delete"]');
    if (button) requestConfirmation('delete', button.closest('.bet-row').dataset.id);
  });
  $('#clearAll').addEventListener('click', () => requestConfirmation('clear'));
  $('#confirmClose').addEventListener('click', () => { state.confirm = null; confirmDialog.close(); });
  $('#confirmCancel').addEventListener('click', () => { state.confirm = null; confirmDialog.close(); });
  $('#confirmYes').addEventListener('click', confirmAction);
  $('#exportCsv').addEventListener('click', exportCsv);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) closeForm(); });
  confirmDialog.addEventListener('click', (event) => {
    if (event.target === confirmDialog) { state.confirm = null; confirmDialog.close(); }
  });
  render();
})();
