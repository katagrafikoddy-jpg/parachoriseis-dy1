/* === 1. ΒΑΛΕ ΕΔΩ ΤΑ ΠΡΑΓΜΑΤΙΚΑ ΚΛΕΙΔΙΑ ΤΟΥ FIREBASE PROJECT ΣΟΥ === */
const firebaseConfig = {
  apiKey: "AIzaSyA-8_Ztwp69awHgJk0G9XU_iFp2ke_Ot3I",
  authDomain: "katagrafikoparaxwrhsewn.firebaseapp.com",
  projectId: "katagrafikoparaxwrhsewn",
  storageBucket: "katagrafikoparaxwrhsewn.firebasestorage.app",
  messagingSenderId: "953119887568",
  appId: "1:953119887568:web:9e1b359e5511eaf1288ed5",
  measurementId: "G-NDJ5EZ5MLT"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
db.enablePersistence().catch(() => {});

const K_S = 'dy_s_firebase_v2';

const DEF_U = [
  { username: 'admin', password: '1234', fullName: 'Γεωργίου Απόστολος', role: 'Διαχειριστής', department: 'Διοίκηση', email: '', phone: '' },
  { username: 'politismos', password: '1234', fullName: 'Γραφείο Πολιτισμού', role: 'Χρήστης', department: 'Τμήμα Πολιτισμού', email: '', phone: '' },
  { username: 'athlitismos', password: '1234', fullName: 'Γραφείο Αθλητισμού', role: 'Χρήστης', department: 'Τμήμα Αθλητισμού', email: '', phone: '' }
];

const DEF_B = [
  { id: 'b1', name: 'Δημαρχείο Δάφνης-Υμηττού (Αμφιθέατρο)', area: 'ΔΑΦΝΗ', address: 'Έλληνος Στρατιώτου 2, Δάφνη', capacity: 130, department: 'Διοικητικές Υπηρεσίες', equipment: 'Οπτικοακουστικά, Κλιματισμός', status: 'ΕΝΕΡΓΟ' },
  { id: 'b2', name: 'Πολιτιστικό Κέντρο Δάφνης', area: 'ΔΑΦΝΗ', address: 'Ηλία Ηλιού & Ελ. Βενιζέλου, Δάφνη', capacity: 180, department: 'Τμήμα Πολιτισμού', equipment: 'Μικροφωνική, Προτζέκτορας', status: 'ΕΝΕΡΓΟ' },
  { id: 'b3', name: 'Δημοτική Βιβλιοθήκη Δάφνης-Υμηττού', area: 'ΔΑΦΝΗ', address: 'Ελ. Βενιζέλου & Ηλία Ηλιού, Δάφνη', capacity: 60, department: 'Τμήμα Πολιτισμού', equipment: 'Αναγνωστήριο, Wi-Fi', status: 'ΕΝΕΡΓΟ' },
  { id: 'b4', name: 'Κλειστό Γυμναστήριο Δάφνης «Μ. Μουρούτσος»', area: 'ΔΑΦΝΗ', address: 'Αλ. Παπαναστασίου 31, Δάφνη', capacity: 450, department: 'Τμήμα Αθλητισμού', equipment: 'Πίνακας, Αποδυτήρια', status: 'ΕΝΕΡΓΟ' },
  { id: 'b5', name: 'Πολιτιστικό Κέντρο Υμηττού (Πρώην Δημαρχείο)', area: 'ΥΜΗΤΤΟΣ', address: 'Πλ. Ηρώων Πολυτεχνείου 1, Υμηττός', capacity: 160, department: 'Τμήμα Πολιτισμού', equipment: 'Ηχητική εγκατάσταση, Πιάνο', status: 'ΕΝΕΡΓΟ' },
  { id: 'b6', name: 'Θέατρο Βράχων «Μελίνα Μερκούρη»', area: 'ΥΜΗΤΤΟΣ', address: 'Τέρμα Αλκίφρονος & Ανδρούτσου, Υμηττός', capacity: 1500, department: 'Τμήμα Πολιτισμού', equipment: 'Ανοιχτό θέατρο, Καμαρίνια', status: 'ΕΝΕΡΓΟ' },
  { id: 'b7', name: 'Κλειστό Γυμναστήριο Υμηττού «Πυρκάλ»', area: 'ΥΜΗΤΤΟΣ', address: 'Ηλιουπόλεως & Χρ. Σμύρνης, Υμηττός', capacity: 400, department: 'Τμήμα Αθλητισμού', equipment: 'Αποδυτήρια, Φωτισμός', status: 'ΕΝΕΡΓΟ' },
  { id: 'b8', name: 'Δημοτικό Στάδιο Υμηττού', area: 'ΥΜΗΤΤΟΣ', address: 'Αμισού & Ανδρούτσου, Υμηττός', capacity: 600, department: 'Τμήμα Αθλητισμού', equipment: 'Στίβος, Χλοοτάπητας', status: 'ΕΝΕΡΓΟ' }
];

let users = [];
let buildings = [];
let bookings = [];
let globalChat = [];
let curUser = null;
let calDate = new Date();
let activeThreadBkId = null;
let cloudConnected = false;

try {
  const s = sessionStorage.getItem(K_S);
  if (s) curUser = JSON.parse(s);
} catch (e) {}

const isAdm = () => curUser && curUser.role === 'Διαχειριστής';

function setSyncStatus(ok, msg) {
  cloudConnected = ok;
  const badge = document.getElementById('uBadge');
  if (!badge || !curUser) return;
  const dot = ok ? '🟢' : '🔴';
  badge.textContent = `${dot} ${curUser.fullName} (${isAdm() ? 'Διαχειριστής' : 'Χρήστης'})${msg ? ' • ' + msg : ''}`;
}

function handleFirebaseError(err) {
  console.error('Firebase Error:', err);
  setSyncStatus(false, 'Σφάλμα συγχρονισμού Cloud');
}

/* --- REAL-TIME ΣΥΓΧΡΟΝΙΣΜΟΣ ΜΕ FIRESTORE --- */
function initFirebaseSync() {
  db.collection('users').onSnapshot(async snap => {
    setSyncStatus(true);
    if (snap.empty) {
      for (const u of DEF_U) await db.collection('users').doc(u.username).set(u);
      return;
    }
    users = snap.docs.map(d => d.data());
    if (curUser) {
      const updated = users.find(u => u.username === curUser.username);
      if (updated) {
        curUser = updated;
        sessionStorage.setItem(K_S, JSON.stringify(curUser));
      }
      renderUsers();
      renderGlobalChat();
    }
  }, handleFirebaseError);

  db.collection('buildings').onSnapshot(async snap => {
    setSyncStatus(true);
    if (snap.empty) {
      for (const b of DEF_B) await db.collection('buildings').doc(b.id).set(b);
      return;
    }
    buildings = snap.docs.map(d => d.data());
    if (curUser) {
      syncSelects();
      renderBuildings();
      renderBookings();
      renderCal();
    }
  }, handleFirebaseError);

  db.collection('bookings').onSnapshot(snap => {
    setSyncStatus(true);
    bookings = snap.docs.map(d => d.data());
    bookings.sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
    if (curUser) {
      renderBookings();
      renderCal();
      renderProfile();
      if (activeThreadBkId) renderBkThreadMessages();
    }
  }, handleFirebaseError);

  db.collection('global_chat').orderBy('id', 'asc').onSnapshot(snap => {
    globalChat = snap.docs.map(d => d.data());
    if (curUser) renderGlobalChat();
  }, handleFirebaseError);
}

initFirebaseSync();

/* --- ΩΡΕΣ ΕΛΛΑΔΑΣ (Π.Μ. / Μ.Μ.) --- */
function formatTimeGR(t24) {
  if (!t24 || !t24.includes(':')) return t24 || '';
  const [hStr, mStr] = t24.split(':');
  let h = parseInt(hStr, 10);
  const suffix = h >= 12 ? 'μ.μ.' : 'π.μ.';
  h = h % 12;
  if (h === 0) h = 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${suffix}`;
}

function populateGreekTimeSelects() {
  let opts = '<option value="">-- Ώρα --</option>';
  for (let h = 0; h < 24; h++) {
    for (let m of ['00', '15', '30', '45']) {
      const val = `${String(h).padStart(2, '0')}:${m}`;
      opts += `<option value="${val}">${formatTimeGR(val)}</option>`;
    }
  }
  document.getElementById('bkStart').innerHTML = opts;
  document.getElementById('bkEnd').innerHTML = opts;
}

function nowStamp() {
  const d = new Date();
  return d.toLocaleDateString('el-GR', { timeZone: 'Europe/Athens' }) + ' ' +
    d.toLocaleTimeString('el-GR', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hour12: true });
}

/* --- ΓΡΗΓΟΡΟ LOGIN --- */
document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const u = document.getElementById('uIn').value.trim().toLowerCase();
  const p = document.getElementById('pIn').value.trim();
  const err = document.getElementById('loginErr');
  err.style.display = 'none';

  try {
    let found = users.find(x => String(x.username).trim().toLowerCase() === u);
    if (!found) {
      const docSnap = await db.collection('users').doc(u).get();
      if (docSnap.exists) {
        found = docSnap.data();
      } else if (u === 'admin') {
        for (const defU of DEF_U) await db.collection('users').doc(defU.username).set(defU);
        found = DEF_U[0];
      }
    }

    if (!found || String(found.password).trim() !== p) {
      err.textContent = 'Λάθος όνομα χρήστη ή κωδικός πρόσβασης.';
      err.style.display = 'block';
      return;
    }

    curUser = found;
    sessionStorage.setItem(K_S, JSON.stringify(found));
    startApp();
  } catch (ex) {
    err.textContent = 'Σφάλμα σύνδεσης με το Firebase (' + ex.message + '). Ελέγξτε τα κλειδιά και τους κανόνες Firestore.';
    err.style.display = 'block';
  }
});

function logout() {
  sessionStorage.removeItem(K_S);
  curUser = null;
  document.getElementById('loginForm').reset();
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
}

function startApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  setSyncStatus(cloudConnected);
  document.getElementById('btnTabUsr').style.display = isAdm() ? 'inline-block' : 'none';
  document.getElementById('btnTabBld').style.display = isAdm() ? 'inline-block' : 'none';
  document.getElementById('bFormTitle').textContent = isAdm() ? 'ΝΕΑ ΚΑΤΑΧΩΡΗΣΗ / ΕΓΚΡΙΣΗ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ ΠΑΡΑΧΩΡΗΣΗΣ';
  document.getElementById('bkBtn').textContent = isAdm() ? 'ΚΑΤΑΧΩΡΗΣΗ ΠΑΡΑΧΩΡΗΣΗΣ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ';
  document.getElementById('stWrap').style.display = isAdm() ? 'block' : 'none';

  populateGreekTimeSelects();
  syncSelects();
  renderBuildings();
  renderBookings();
  renderCal();
  renderProfile();
  renderUsers();
  renderGlobalChat();
}

function goTab(id, btn) {
  hideTooltip();
  document.querySelectorAll('.tab-sec').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (btn) btn.classList.add('active');
  if (id === 'tCal') renderCal();
  if (id === 'tProf') renderProfile();
  if (id === 'tChat') renderGlobalChat();
}

/* --- ΓΕΝΙΚΟ CHAT --- */
function renderGlobalChat() {
  document.getElementById('chatMembersList').innerHTML = users.map(u => `
    <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:8px 10px;border-radius:8px;font-size:.82rem;">
      <strong>${u.fullName}</strong><br>
      <span style="color:#64748b;font-size:.75rem;">${u.role}${u.department ? ' • ' + u.department : ''}</span>
    </div>
  `).join('');

  const box = document.getElementById('globalChatBox');
  if (!globalChat.length) {
    box.innerHTML = '<div style="text-align:center;color:#64748b;margin:auto;font-size:.84rem;">Δεν υπάρχουν ακόμα μηνύματα.</div>';
    return;
  }

  box.innerHTML = globalChat.map(m => {
    const mine = m.uName === curUser.username;
    return `
      <div class="msg-item ${mine ? 'mine' : ''}">
        <div class="msg-meta"><strong>${m.sender} (${m.role})</strong><span>${m.time}</span></div>
        <div class="msg-text">${m.text}</div>
      </div>
    `;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

document.getElementById('globalChatForm').addEventListener('submit', async e => {
  e.preventDefault();
  const inp = document.getElementById('globalChatInput');
  const txt = inp.value.trim();
  if (!txt) return;
  const msgId = Date.now();
  await db.collection('global_chat').doc(String(msgId)).set({
    id: msgId, uName: curUser.username, sender: curUser.fullName,
    role: isAdm() ? 'Διαχειριστής' : 'Χρήστης', time: nowStamp(), text: txt
  });
  inp.value = '';
});

/* --- ΣΥΖΗΤΗΣΗ ΕΞΕΛΙΞΗΣ --- */
function openBkThread(bkId) {
  const bk = bookings.find(b => b.id === bkId);
  if (!bk) return;
  activeThreadBkId = bkId;
  document.getElementById('bkThreadTitle').textContent = 'ΕΞΕΛΙΞΗ: ' + bk.applicant;
  document.getElementById('bkThreadSummary').innerHTML =
    `<strong>Κτήριο:</strong> ${bNameById(bk.buildingId)} | <strong>Ημ/νία:</strong> ${bk.date.split('-').reverse().join('/')} (${formatTimeGR(bk.startTime)} - ${formatTimeGR(bk.endTime)}) | <strong>Κατάσταση:</strong> ${bk.status}`;
  renderBkThreadMessages();
  document.getElementById('bkThreadModal').style.display = 'flex';
}

function closeBkThread() {
  activeThreadBkId = null;
  document.getElementById('bkThreadModal').style.display = 'none';
}

function renderBkThreadMessages() {
  const bk = bookings.find(b => b.id === activeThreadBkId);
  const listEl = document.getElementById('bkThreadList');
  if (!bk || !bk.comments || !bk.comments.length) {
    listEl.innerHTML = '<div style="text-align:center;color:#64748b;padding:24px 0;font-size:.83rem;">Δεν υπάρχουν ακόμα ενημερώσεις εξέλιξης.</div>';
    return;
  }
  listEl.innerHTML = bk.comments.map(c => {
    const mine = c.uName === curUser.username;
    return `
      <div class="msg-item ${mine ? 'mine' : ''}">
        <div class="msg-meta"><strong>${c.sender} (${c.role})</strong><span>${c.time}</span></div>
        <div class="msg-text">${c.text}</div>
      </div>
    `;
  }).join('');
  listEl.scrollTop = listEl.scrollHeight;
}

document.getElementById('bkThreadForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!activeThreadBkId) return;
  const bk = bookings.find(b => b.id === activeThreadBkId);
  if (!bk) return;
  const inp = document.getElementById('bkThreadInput');
  const txt = inp.value.trim();
  if (!txt) return;
  const updatedComments = Array.isArray(bk.comments) ? [...bk.comments] : [];
  updatedComments.push({
    id: Date.now(), uName: curUser.username, sender: curUser.fullName,
    role: isAdm() ? 'Διαχειριστής' : 'Χρήστης', time: nowStamp(), text: txt
  });
  await db.collection('bookings').doc(String(bk.id)).update({ comments: updatedComments });
  inp.value = '';
});

/* --- ΠΡΟΦΙΛ --- */
function renderProfile() {
  if (!curUser) return;
  document.getElementById('prUser').value = curUser.username;
  document.getElementById('prRole').value = curUser.role;
  document.getElementById('prName').value = curUser.fullName || '';
  document.getElementById('prDept').value = curUser.department || '';
  document.getElementById('prMail').value = curUser.email || '';
  document.getElementById('prTel').value = curUser.phone || '';
  const mine = bookings.filter(b => b.uName === curUser.username);
  document.getElementById('myTot').textContent = mine.length;
  document.getElementById('myApp').textContent = mine.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ').length;
  document.getElementById('myPen').textContent = mine.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ').length;
}

document.getElementById('profForm').addEventListener('submit', async e => {
  e.preventDefault();
  const updates = {
    fullName: document.getElementById('prName').value.trim(),
    department: document.getElementById('prDept').value.trim(),
    email: document.getElementById('prMail').value.trim(),
    phone: document.getElementById('prTel').value.trim()
  };
  await db.collection('users').doc(curUser.username).update(updates);
  curUser = { ...curUser, ...updates };
  sessionStorage.setItem(K_S, JSON.stringify(curUser));
  setSyncStatus(cloudConnected);
  const ok = document.getElementById('prOk'); ok.textContent = 'Το προφίλ ενημερώθηκε.'; ok.style.display = 'block';
  setTimeout(() => ok.style.display = 'none', 3000);
});

document.getElementById('passForm').addEventListener('submit', async e => {
  e.preventDefault();
  const o = document.getElementById('oldPw').value, n = document.getElementById('newPw').value, c = document.getElementById('cnfPw').value;
  const err = document.getElementById('pwErr'), ok = document.getElementById('pwOk');
  err.style.display = ok.style.display = 'none';
  if (o !== curUser.password) { err.textContent = 'Λάθος τρέχων κωδικός.'; err.style.display = 'block'; return; }
  if (n !== c) { err.textContent = 'Οι νέοι κωδικοί δεν ταιριάζουν.'; err.style.display = 'block'; return; }
  await db.collection('users').doc(curUser.username).update({ password: n });
  curUser.password = n;
  sessionStorage.setItem(K_S, JSON.stringify(curUser));
  e.target.reset();
  ok.textContent = 'Ο κωδικός άλλαξε επιτυχώς!'; ok.style.display = 'block';
});

/* --- ΧΡΗΣΤΕΣ --- */
document.getElementById('usrForm').addEventListener('submit', async e => {
  e.preventDefault();
  const un = document.getElementById('nuUser').value.trim().toLowerCase();
  if (users.some(u => u.username.toLowerCase() === un)) return alert('Το username υπάρχει ήδη.');
  await db.collection('users').doc(un).set({
    fullName: document.getElementById('nuName').value.trim(), username: un,
    password: document.getElementById('nuPass').value.trim(), role: document.getElementById('nuRole').value,
    department: '', email: '', phone: ''
  });
  e.target.reset();
  const ok = document.getElementById('uOk'); ok.textContent = 'Ο χρήστης δημιουργήθηκε.'; ok.style.display = 'block';
});

async function delUser(un) {
  if (un === 'admin' || !confirm('Διαγραφή χρήστη;')) return;
  await db.collection('users').doc(un).delete();
}

function renderUsers() {
  document.getElementById('usrTbl').innerHTML = users.map(u => `<tr><td><b>${u.fullName}</b></td><td>${u.username}</td><td>${u.role}</td><td>${u.username !== 'admin' ? `<button class="btn-del btn-sm" onclick="delUser('${u.username}')">Διαγραφή</button>` : '-'}</td></tr>`).join('');
}

/* --- ΚΤΗΡΙΑ --- */
function syncSelects() {
  const act = buildings.filter(b => b.status === 'ΕΝΕΡΓΟ');
  document.getElementById('bkBld').innerHTML = '<option value="">-- Επιλογή Κτηρίου --</option>' + act.map(b => `<option value="${b.id}">${b.name} (${b.area})</option>`).join('');
  document.getElementById('fltBld').innerHTML = '<option value="">Όλα τα κτήρια</option>' + buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  const calSel = document.getElementById('calBld'), prev = calSel.value;
  calSel.innerHTML = buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  if (prev && buildings.some(b => b.id === prev)) calSel.value = prev;
}

document.getElementById('bldForm').addEventListener('submit', async e => {
  e.preventDefault();
  const id = document.getElementById('edBldId').value || 'b_' + Date.now();
  const obj = {
    id: id, name: document.getElementById('bName').value.trim(), area: document.getElementById('bArea').value,
    address: document.getElementById('bAddr').value.trim(), capacity: document.getElementById('bCap').value || '-',
    department: document.getElementById('bDept').value, equipment: document.getElementById('bEq').value.trim() || '-', status: document.getElementById('bAct').value
  };
  await db.collection('buildings').doc(id).set(obj);
  resetBldForm();
  const ok = document.getElementById('bldOk'); ok.textContent = 'Αποθηκεύτηκε στη βάση!'; ok.style.display = 'block';
  setTimeout(() => ok.style.display = 'none', 3000);
});

function editBld(id) {
  const b = buildings.find(x => x.id === id); if (!b) return;
  document.getElementById('edBldId').value = b.id; document.getElementById('bName').value = b.name; document.getElementById('bArea').value = b.area;
  document.getElementById('bAddr').value = b.address; document.getElementById('bCap').value = b.capacity === '-' ? '' : b.capacity;
  document.getElementById('bDept').value = b.department; document.getElementById('bEq').value = b.equipment === '-' ? '' : b.equipment; document.getElementById('bAct').value = b.status;
  document.getElementById('bldFormTitle').textContent = 'ΕΠΕΞΕΡΓΑΣΙΑ ΚΤΗΡΙΟΥ'; document.getElementById('canBldBtn').style.display = 'block';
}

async function delBld(id) {
  if (!isAdm()) return;
  const b = buildings.find(x => x.id === id);
  if (!b || !confirm(`Οριστική διαγραφή του κτηρίου "${b.name}";`)) return;
  await db.collection('buildings').doc(id).delete();
  if (document.getElementById('edBldId').value === id) resetBldForm();
}

function resetBldForm() {
  document.getElementById('bldForm').reset(); document.getElementById('edBldId').value = '';
  document.getElementById('bldFormTitle').textContent = 'ΠΡΟΣΘΗΚΗ ΚΤΗΡΙΟΥ'; document.getElementById('canBldBtn').style.display = 'none';
}

function renderBuildings() {
  document.getElementById('bldTbl').innerHTML = buildings.length ? buildings.map(b => `
    <tr>
      <td><b>${b.name}</b></td><td>${b.address}</td><td>${b.capacity}</td><td>${b.department}</td>
      <td><span class="badge ${b.status === 'ΕΝΕΡΓΟ' ? 'st-ok' : 'st-no'}">${b.status}</span></td>
      <td style="white-space:nowrap;">
        <button class="btn-ed btn-sm" onclick="editBld('${b.id}')">Επεξ.</button>
        <button class="btn-ac btn-sm" onclick="openCal('${b.id}')">Ημερολ.</button>
        <button class="btn-del btn-sm" onclick="delBld('${b.id}')">Διαγρ.</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b">Δεν υπάρχουν καταχωρημένα κτήρια.</td></tr>';
}

function openCal(id) {
  document.getElementById('calBld').value = id;
  goTab('tCal', document.querySelectorAll('.tab-btn')[1]);
}

const bNameById = id => (buildings.find(b => b.id === id) || { name: 'Διαγραμμένο Κτήριο' }).name;

/* --- ΑΙΤΗΜΑΤΑ & ΕΓΚΡΙΣΕΙΣ --- */
document.getElementById('bookForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('bErr'), ok = document.getElementById('bOk');
  err.style.display = ok.style.display = 'none';
  const s = document.getElementById('bkStart').value, en = document.getElementById('bkEnd').value;
  if (s >= en) { err.textContent = 'Η ώρα λήξης πρέπει να είναι μετά την ώρα έναρξης.'; err.style.display = 'block'; return; }
  const st = isAdm() ? document.getElementById('bkStat').value : 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ';
  const newId = Date.now();
  const item = {
    id: newId, buildingId: document.getElementById('bkBld').value, applicant: document.getElementById('bkApp').value.trim(),
    purpose: document.getElementById('bkPurp').value.trim(), date: document.getElementById('bkDate').value, startTime: s, endTime: en,
    protocol: document.getElementById('bkProt').value.trim() || '-', status: st, notes: document.getElementById('bkNote').value.trim(),
    createdBy: curUser.fullName, uName: curUser.username, comments: []
  };
  if (st !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' && bookings.some(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' && b.buildingId === item.buildingId && b.date === item.date && s < b.endTime && en > b.startTime)) {
    err.textContent = 'Υπάρχει ήδη εγκεκριμένη παραχώρηση αυτές τις ώρες!'; err.style.display = 'block'; return;
  }
  await db.collection('bookings').doc(String(newId)).set(item);
  e.target.reset();
  ok.textContent = isAdm() ? 'Καταχωρήθηκε και συγχρονίστηκε!' : 'Το αίτημά σας στάλθηκε προς έγκριση.'; ok.style.display = 'block';
});

async function setBkStat(id, st) {
  if (!isAdm()) return;
  const it = bookings.find(b => b.id === id); if (!it) return;
  if (st === 'ΕΓΚΕΚΡΙΜΕΝΗ' && bookings.some(b => b.id !== id && b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' && b.buildingId === it.buildingId && b.date === it.date && it.startTime < b.endTime && it.endTime > b.startTime)) {
    return alert('Υπάρχει ήδη εγκεκριμένη παραχώρηση την ίδια ώρα!');
  }
  const updatedComments = Array.isArray(it.comments) ? [...it.comments] : [];
  updatedComments.push({
    id: Date.now(), uName: curUser.username, sender: curUser.fullName, role: 'Διαχειριστής',
    time: nowStamp(), text: 'Η κατάσταση άλλαξε σε: ' + st
  });
  await db.collection('bookings').doc(String(id)).update({ status: st, comments: updatedComments });
}

async function delBk(id) {
  if (!confirm('Διαγραφή;')) return;
  await db.collection('bookings').doc(String(id)).delete();
}

function renderBookings() {
  document.getElementById('stTot').textContent = bookings.length;
  document.getElementById('stPen').textContent = bookings.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ').length;
  document.getElementById('stApp').textContent = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ').length;
  document.getElementById('stRej').textContent = bookings.filter(b => b.status === 'ΑΠΟΡΡΙΦΘΕΙΣΑ').length;

  const q = document.getElementById('srchIn').value.toLowerCase(), fb = document.getElementById('fltBld').value, fs = document.getElementById('fltSt').value;
  const list = bookings.filter(b => (!fb || b.buildingId === fb) && (!fs || b.status === fs) && (!q || b.applicant.toLowerCase().includes(q) || b.purpose.toLowerCase().includes(q)));
  document.getElementById('bkTbl').innerHTML = list.length ? list.map(b => {
    const cls = b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? 'st-ok' : b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? 'st-p' : 'st-no';
    const cCount = Array.isArray(b.comments) ? b.comments.length : 0;
    const chatBtn = `<button class="btn-chat btn-sm" onclick="openBkThread(${b.id})">Συζήτηση (${cCount})</button> `;
    let act = isAdm()
      ? `${chatBtn}${b.status !== 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `<button class="btn-ok btn-sm" onclick="setBkStat(${b.id},'ΕΓΚΕΚΡΙΜΕΝΗ')">✔</button> ` : ''}${b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' ? `<button class="btn-del btn-sm" onclick="setBkStat(${b.id},'ΑΠΟΡΡΙΦΘΕΙΣΑ')">✖</button> ` : ''}<button class="btn-del btn-sm" onclick="delBk(${b.id})">Διαγρ.</button>`
      : `${chatBtn}${b.uName === curUser.username && b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? `<button class="btn-del btn-sm" onclick="delBk(${b.id})">Ακύρωση</button>` : ''}`;
    return `<tr><td><b>${b.date.split('-').reverse().join('/')}</b><br><small>${formatTimeGR(b.startTime)} - ${formatTimeGR(b.endTime)}</small></td><td>${bNameById(b.buildingId)}</td><td><b>${b.applicant}</b><br><small>${b.purpose}</small></td><td><span class="badge ${cls}">${b.status}</span></td><td><small>${b.createdBy || '-'}</small></td><td>${act}</td></tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b">Δεν υπάρχουν καταχωρήσεις.</td></tr>';
}

/* --- ΗΜΕΡΟΛΟΓΙΟ & ΣΥΝΝΕΦΑΚΙ ΠΡΟΕΠΙΣΚΟΠΗΣΗΣ --- */
function chMonth(d) { calDate.setMonth(calDate.getMonth() + d); renderCal(); }

function showTooltip(e, id) {
  const ev = bookings.find(b => b.id === id);
  if (!ev) return;
  const tt = document.getElementById('eventTooltip');
  const stColor = ev.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? '#15803d' : '#b45309';
  const lastComment = (Array.isArray(ev.comments) && ev.comments.length) ? ev.comments[ev.comments.length - 1] : null;

  tt.innerHTML = `
    <div class="tt-title">${ev.applicant}</div>
    <div class="tt-row"><strong>ΕΚΔΗΛΩΣΗ:</strong> ${ev.purpose}</div>
    <div class="tt-row"><strong>ΩΡΑΡΙΟ:</strong> ${formatTimeGR(ev.startTime)} - ${formatTimeGR(ev.endTime)}</div>
    <div class="tt-row"><strong>ΚΑΤΑΣΤΑΣΗ:</strong> <span style="color:${stColor};font-weight:700">${ev.status}</span></div>
    <div class="tt-row"><strong>ΠΡΩΤΟΚΟΛΛΟ:</strong> ${ev.protocol || '-'}</div>
    ${ev.notes ? `<div class="tt-row"><strong>ΣΗΜΕΙΩΣΕΙΣ:</strong> ${ev.notes}</div>` : ''}
    ${lastComment ? `<div class="tt-row" style="background:#f8fafc;padding:4px 6px;border-radius:4px;margin-top:5px;"><strong>ΤΕΛΕΥΤΑΙΑ ΕΞΕΛΙΞΗ:</strong> ${lastComment.text} <em>(${lastComment.sender})</em></div>` : ''}
    <div class="tt-row" style="margin-top:5px;padding-top:4px;border-top:1px solid #e2e8f0;font-size:.73rem;color:#64748b">Καταχώρηση: ${ev.createdBy || '-'}</div>
  `;
  tt.style.display = 'block';
  moveTooltip(e);
}

function moveTooltip(e) {
  const tt = document.getElementById('eventTooltip');
  if (tt.style.display !== 'block') return;
  const rect = tt.getBoundingClientRect();
  let left = e.clientX - 24;
  let top = e.clientY - rect.height - 14;
  if (left + rect.width > window.innerWidth - 12) left = window.innerWidth - rect.width - 12;
  if (left < 12) left = 12;
  if (top < 12) top = e.clientY + 18;
  tt.style.left = left + 'px';
  tt.style.top = top + 'px';
}

function hideTooltip() {
  document.getElementById('eventTooltip').style.display = 'none';
}

function renderCal() {
  const bid = document.getElementById('calBld').value, b = buildings.find(x => x.id === bid);
  if (b) {
    document.getElementById('calInfo').innerHTML = `<div><strong>ΕΝΟΤΗΤΑ</strong>${b.area}</div><div><strong>ΔΙΕΥΘΥΝΣΗ</strong>${b.address}</div><div><strong>ΧΩΡΗΤΙΚΟΤΗΤΑ</strong>${b.capacity}</div><div><strong>ΤΜΗΜΑ</strong>${b.department}</div><div><strong>ΕΞΟΠΛΙΣΜΟΣ</strong>${b.equipment}</div>`;
  } else {
    document.getElementById('calInfo').innerHTML = '<div>Δεν υπάρχει επιλεγμένο κτήριο.</div>';
  }
  const y = calDate.getFullYear(), m = calDate.getMonth(), mn = ['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
  document.getElementById('calLbl').textContent = mn[m] + ' ' + y;
  const fd = new Date(y, m, 1).getDay(), off = fd === 0 ? 6 : fd - 1, dim = new Date(y, m + 1, 0).getDate(), tod = new Date().toISOString().slice(0, 10);
  let h = ['ΔΕΥ','ΤΡΙ','ΤΕΤ','ΠΕΜ','ΠΑΡ','ΣΑΒ','ΚΥΡ'].map(d => `<div class="cal-dn">${d}</div>`).join('') + '<div class="cal-c emp"></div>'.repeat(off);
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const evs = bookings.filter(x => x.buildingId === bid && x.date === ds && x.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ').map(ev =>
      `<div class="cal-ev ${ev.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? 'pend' : ''}" onmouseenter="showTooltip(event, ${ev.id})" onmousemove="moveTooltip(event)" onmouseleave="hideTooltip()">${formatTimeGR(ev.startTime)} ${ev.applicant}</div>`
    ).join('');
    h += `<div class="cal-c ${ds === tod ? 'tod' : ''}"><b>${d}</b>${evs}</div>`;
  }
  document.getElementById('calGrid').innerHTML = h;
}

function exportCSV() {
  if (!bookings.length) return alert('Δεν υπάρχουν δεδομένα.');
  const rows = [['Ημερομηνία','Έναρξη','Λήξη','Κτήριο','Φορέας','Σκοπός','Κατάσταση'].join(';'), ...bookings.map(b => [b.date, formatTimeGR(b.startTime), formatTimeGR(b.endTime), bNameById(b.buildingId), b.applicant, b.purpose, b.status].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'))];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' })); a.download = 'parachoriseis.csv'; a.click();
}

if (curUser && curUser.username) startApp();
