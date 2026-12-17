// auth.js: user authentication for sample 20 company testers.
let currentUser = null;

try {
  const saved = localStorage.getItem('prefux_user');
  if (saved) {
    currentUser = JSON.parse(saved);
    s.user = currentUser;
    s.p = currentUser.id;
    s.ag = currentUser.age;
  }
} catch(e) {}

function updateAuthUI() {
  const btn = $('btn-auth');
  const info = $('auth-info');
  const uName = $('user-name');
  if (currentUser) {
    if (btn) { btn.textContent = 'Sign out'; btn.title = 'Signed in as ' + currentUser.name + ' (' + currentUser.id + ')'; }
    if (info) { info.style.display = 'inline-flex'; }
    if (uName) { uName.textContent = currentUser.name; }
    if ($('pid')) { $('pid').textContent = currentUser.id; }
  } else {
    if (btn) { btn.textContent = 'Sign in'; btn.title = 'Sign in with sample company account'; }
    if (info) { info.style.display = 'none'; }
    if ($('pid')) { $('pid').textContent = '–'; }
  }
}

async function showLoginModal(onSuccess) {
  let users = [];
  try {
    const r = await fetch('/users');
    if (r.ok) {
      const j = await r.json();
      users = j.users || [];
    }
  } catch(e) {}

  const opts = users.map(u => '<option value="' + u.id + '">' + u.id + ' - ' + u.name + ' (' + u.dept + ', age ' + u.age + ')</option>').join('');

  ov('<h2>Company Tester Sign In</h2>' +
     '<p class="mu">Sign in to test the user interfaces and view your performance analytics.</p>' +
     '<label>Demo Quick-Select (Sample 20 Users)' +
       '<select id="l_qp"><option value="">-- Choose employee account --</option>' + opts + '</select>' +
     '</label>' +
     '<div style="display:flex;gap:10px">' +
       '<label style="flex:1">Employee ID<input id="l_id" placeholder="e.g. E1001" autocomplete="username"></label>' +
       '<label style="flex:1">Password<input id="l_pass" type="password" placeholder="Pass@ID or PrefUX2026" autocomplete="current-password"></label>' +
     '</div>' +
     '<p class="mu" style="font-size:11px">Passwords: <b>Pass@&lt;ID&gt;</b> (e.g. <code>Pass@1001</code>) or master password <b><code>PrefUX2026</code></b>.</p>' +
     '<p id="l_err" hidden style="color:#f85149;margin:0"></p>' +
     '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px">' +
       '<button id="l_btn" class="pr">Sign In</button>' +
     '</div>');

  const qp = $('l_qp');
  if (qp) {
    qp.onchange = () => {
      if (qp.value) {
        $('l_id').value = qp.value;
        const num = qp.value.replace(/\D/g, '');
        $('l_pass').value = 'Pass@' + num;
      }
    };
  }

  $('l_btn').onclick = async () => {
    const id = ($('l_id').value || '').trim().toUpperCase();
    const password = $('l_pass').value || '';
    const errBox = $('l_err');
    errBox.hidden = true;

    if (!id) {
      errBox.textContent = 'Please enter an Employee ID.';
      errBox.hidden = false;
      return;
    }

    $('l_btn').disabled = true;
    try {
      const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password })
      });
      const data = await res.json();
      if (!res.ok) {
        errBox.textContent = data.error || 'Authentication failed.';
        errBox.hidden = false;
        $('l_btn').disabled = false;
        return;
      }

      currentUser = data.user;
      s.user = currentUser;
      s.p = currentUser.id;
      s.ag = currentUser.age;
      try { localStorage.setItem('prefux_user', JSON.stringify(currentUser)); } catch(e) {}
      updateAuthUI();
      closeOv();
      if (onSuccess) onSuccess(currentUser);
      else setup();
    } catch(e) {
      errBox.textContent = 'Server connection error.';
      errBox.hidden = false;
      $('l_btn').disabled = false;
    }
  };
}

function logoutUser() {
  currentUser = null;
  s.user = null;
  s.p = '';
  s.ag = '';
  try { localStorage.removeItem('prefux_user'); } catch(e) {}
  updateAuthUI();
  showLoginModal();
}
