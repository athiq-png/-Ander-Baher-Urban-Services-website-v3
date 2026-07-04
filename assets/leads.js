(function () {
  var SUPABASE_URL = 'https://lymsxhrxbqqwhedhdnrv.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_kOksH7zvgbuCf7XelSnWFw_HBB1o4Mx';

  function insertRow(table, row) {
    return fetch(SUPABASE_URL + '/rest/v1/' + table, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(row)
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (text) {
          throw new Error(text || 'Request failed (' + res.status + ')');
        });
      }
    });
  }

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function wireNewsletterForms() {
    document.querySelectorAll('.newsletter').forEach(function (box) {
      if (box.dataset.wired) return;
      box.dataset.wired = '1';
      var input = box.querySelector('input[type="email"]');
      var btn = box.querySelector('button');
      if (!input || !btn) return;

      var note = document.createElement('p');
      note.style.cssText = 'font-size:.78rem;margin-top:6px;min-height:1em;color:var(--ink-soft)';
      box.insertAdjacentElement('afterend', note);

      function submit() {
        var email = input.value.trim();
        if (!isValidEmail(email)) {
          note.textContent = 'Enter a valid email.';
          note.style.color = '#B3261E';
          return;
        }
        btn.disabled = true;
        var original = btn.textContent;
        btn.textContent = '…';
        note.textContent = '';
        insertRow('newsletter_subscribers', { email: email, status: 'subscribed' })
          .then(function () {
            note.textContent = "You're subscribed.";
            note.style.color = '';
            input.value = '';
          })
          .catch(function (err) {
            if (/duplicate|already exists|23505/i.test(String(err.message))) {
              note.textContent = "You're already on the list.";
              note.style.color = '';
            } else {
              note.textContent = 'Could not subscribe — please try again.';
              note.style.color = '#B3261E';
            }
          })
          .finally(function () {
            btn.disabled = false;
            btn.textContent = original;
          });
      }

      btn.addEventListener('click', submit);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
      });
    });
  }

  window.AnderBaherLeads = { insertRow: insertRow, isValidEmail: isValidEmail };
  document.addEventListener('DOMContentLoaded', wireNewsletterForms);
})();
