/* Venture Command Dashboard - progressive enhancement only.
   The page is fully readable with JavaScript disabled.
   1. Agent filter buttons for the Nightly Work Log.
   2. "Copy ledger JSON" button (shown only when the Clipboard API is available). */
(function () {
  'use strict';

  function initWorkLogFilters() {
    var bar = document.getElementById('worklog-filters');
    var table = document.getElementById('worklog-table');
    if (!bar || !table) return;

    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr[data-agent]'));
    if (!rows.length) return;

    var agents = [];
    var labels = {};
    var counts = {};
    rows.forEach(function (row) {
      var key = row.getAttribute('data-agent') || 'unassigned';
      if (!counts[key]) {
        agents.push(key);
        counts[key] = 0;
        labels[key] = row.getAttribute('data-agent-label') || key;
      }
      counts[key] += 1;
    });

    var countEl = document.getElementById('worklog-count');
    var total = rows.length;

    function makeButton(key, label, count) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'filter-btn';
      button.setAttribute('data-filter', key);
      button.setAttribute('aria-pressed', 'false');
      button.appendChild(document.createTextNode(label));
      var badge = document.createElement('span');
      badge.className = 'count';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = String(count);
      button.appendChild(badge);
      return button;
    }

    var buttons = [];
    var allButton = makeButton('all', 'All agents', total);
    bar.appendChild(allButton);
    buttons.push(allButton);

    agents.forEach(function (key) {
      var label = key === 'unassigned' ? 'Unassigned' : labels[key];
      var button = makeButton(key, label, counts[key]);
      bar.appendChild(button);
      buttons.push(button);
    });

    function applyFilter(selected) {
      var visible = 0;
      rows.forEach(function (row) {
        var key = row.getAttribute('data-agent') || 'unassigned';
        var show = selected === 'all' || key === selected;
        row.hidden = !show;
        if (show) visible += 1;
      });
      buttons.forEach(function (button) {
        button.setAttribute('aria-pressed', button.getAttribute('data-filter') === selected ? 'true' : 'false');
      });
      if (countEl) {
        countEl.textContent = 'Showing ' + visible + ' of ' + total + ' work log ' + (total === 1 ? 'entry' : 'entries');
        countEl.hidden = false;
      }
    }

    bar.addEventListener('click', function (event) {
      var target = event.target;
      while (target && target !== bar && !(target.classList && target.classList.contains('filter-btn'))) {
        target = target.parentNode;
      }
      if (!target || target === bar) return;
      applyFilter(target.getAttribute('data-filter') || 'all');
    });

    applyFilter('all');
    bar.hidden = false;
  }

  function initCopyButton() {
    var button = document.getElementById('copy-ledger-btn');
    var dataEl = document.getElementById('ledger-data');
    if (!button || !dataEl) return;
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') return;

    var originalLabel = button.textContent;
    var resetTimer = null;
    button.hidden = false;

    function flash(message, delay) {
      button.textContent = message;
      if (resetTimer) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        button.textContent = originalLabel;
      }, delay);
    }

    button.addEventListener('click', function () {
      var text;
      try {
        text = JSON.stringify(JSON.parse(dataEl.textContent || '{}'), null, 2);
      } catch (err) {
        text = dataEl.textContent || '';
      }
      navigator.clipboard.writeText(text).then(function () {
        flash('Copied ledger JSON', 1800);
      }).catch(function () {
        flash('Copy failed - clipboard blocked', 2400);
      });
    });
  }

  function init() {
    initWorkLogFilters();
    initCopyButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
