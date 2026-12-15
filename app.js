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
  { username: 'dimarchos', password: '1234', fullName: 'Γραφείο Δημάρχου', role: 'Δήμαρχος', department: 'Δήμαρχος Δάφνης-Υμηττού', email: '', phone: '' },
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
let mayorAppts = [];
let globalChat = [];
let privateChat = [];
let activeChatTarget = 'ALL';
let curUser = null;
let calDate = new Date();
let mayorCalDate = new Date();
let mayorScheduleMode = 'list';
let activeThreadBkId = null;
let pendingDecision = null;
let pendingOverlapCallback = null;
let cloudConnected = false;
let mayorCurrentIdx = 0;

try {
  const s = sessionStorage.getItem(K_S);
  if (s) curUser = JSON.parse(s);
} catch (e) {}

const isAdm = () => curUser && curUser.role === 'Διαχειριστής';
const isSuperAdmin = () => curUser && String(curUser.username).trim().toLowerCase() === 'admin';
const isMayor = () => curUser && curUser.role === 'Δήμαρχος';
const isDeputyMayor = () => curUser && curUser.role === 'Αντιδήμαρχος';
const canApprove = () => isAdm() || isMayor();
const canSeeMayorProgram = () => isAdm() || isMayor() || isDeputyMayor();

function canEditBooking(b) {
  if (!curUser || !b) return false;
  if (isAdm()) return true;
  if (isDeputyMayor() && b.uName === curUser.username && b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ') return true;
  return false;
}

function getPairKey(u1, u2) {
  return [String(u1).trim().toLowerCase(), String(u2).trim().toLowerCase()].sort().join('__');
}

function setSyncStatus(ok, msg) {
  cloudConnected = ok;
  const badge = document.getElementById('uBadge');
  if (!badge || !curUser) return;
  const dot = ok ? '🟢' : '🔴';
  badge.textContent = `${dot} ${curUser.fullName} (${curUser.role})${msg ? ' • ' + msg : ''}`;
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
    // Αποθηκεύουμε και το πραγματικό docId κάθε χρήστη για σίγουρη διαγραφή
    users = snap.docs.map(d => ({ ...d.data(), _docId: d.id }));

    if (curUser) {
      const updated = users.find(u => u.username === curUser.username);
      if (updated) {
        curUser = updated;
        sessionStorage.setItem(K_S, JSON.stringify(curUser));
      }
      renderUsers();
      renderBookings();
      renderMayorSchedule();
      renderChatUI();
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
      renderMayorSchedule();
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
      renderMayorSchedule();
      if (activeThreadBkId) renderBkThreadMessages();
    }
  }, handleFirebaseError);

  db.collection('mayor_appointments').onSnapshot(snap => {
    setSyncStatus(true);
    mayorAppts = snap.docs.map(d => d.data());
    mayorAppts.sort((a, b) => ((a.date || '9999-12-31') + (a.startTime || '')).localeCompare((b.date || '9999-12-31') + (b.startTime || '')));
    if (curUser) {
      renderMayorSchedule();
    }
  }, handleFirebaseError);

  db.collection('global_chat').orderBy('id', 'asc').onSnapshot(snap => {
    globalChat = snap.docs.map(d => d.data());
    if (curUser) renderChatUI();
  }, handleFirebaseError);

  db.collection('private_chats').orderBy('id', 'asc').onSnapshot(snap => {
    privateChat = snap.docs.map(d => d.data());
    if (curUser) renderChatUI();
  }, handleFirebaseError);
}

initFirebaseSync();

/* --- ΕΛΕΓΧΟΣ ΣΥΜΠΤΩΣΕΩΝ ΩΡΑΡΙΟΥ --- */
function getOverlapsForBooking(ev) {
  if (!ev || ev.status === 'ΑΠΟΡΡΙΦΘΕΙΣΑ') return [];
  return bookings.filter(b =>
    b.id !== ev.id &&
    b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' &&
    b.buildingId === ev.buildingId &&
    b.date === ev.date &&
    ev.startTime < b.endTime &&
    ev.endTime > b.startTime
  );
}

function showConflictModal(conflicts, onProceed) {
  pendingOverlapCallback = onProceed;
  const body = document.getElementById('conflictListBody');
  body.innerHTML = conflicts.map(c => `
    <div class="cf-item">
      <div><strong>Φορέας:</strong> ${c.applicant} (${c.status})</div>
      <div><strong>Εκδήλωση:</strong> ${c.purpose}</div>
      <div><strong>Ημερομηνία & Ώρα:</strong> ${c.date.split('-').reverse().join('/')} • ${formatTime24(c.startTime)} - ${formatTime24(c.endTime)}</div>
      <div><strong>Κτήριο:</strong> ${bNameById(c.buildingId)}</div>
    </div>
  `).join('');
  document.getElementById('conflictModal').style.display = 'flex';
}

function closeConflictModal() {
  pendingOverlapCallback = null;
  document.getElementById('conflictModal').style.display = 'none';
}

async function proceedWithOverlap() {
  const cb = pendingOverlapCallback;
  closeConflictModal();
  if (typeof cb === 'function') await cb();
}

/* --- ΕΠΙΛΟΓΗ ΜΕΜΟΝΩΜΕΝΗΣ Ή ΕΤΗΣΙΑΣ ΠΑΡΑΧΩΡΗΣΗΣ --- */
function toggleRecurrence() {
  const type = document.getElementById('bkRecType').value;
  const endWrap = document.getElementById('endDateWrap');
  const endInp = document.getElementById('bkEndDate');
  const lblStart = document.getElementById('lblStartDate');

  if (type === 'yearly') {
    lblStart.textContent = 'ΑΠΟ ΗΜΕΡΟΜΗΝΙΑ *';
    endWrap.style.display = 'block';
    endInp.required = true;
    syncEndDateDefault();
  } else {
    lblStart.textContent = 'ΗΜΕΡΟΜΗΝΙΑ *';
    endWrap.style.display = 'none';
    endInp.required = false;
    endInp.value = '';
  }
}

function syncEndDateDefault() {
  const type = document.getElementById('bkRecType').value;
  const startVal = document.getElementById('bkDate').value;
  const endInp = document.getElementById('bkEndDate');
  if (type === 'yearly' && startVal && !endInp.value) {
    const [y, m, d] = startVal.split('-').map(Number);
    const nextYear = new Date(y + 1, m - 1, d);
    const yyyy = nextYear.getFullYear();
    const mm = String(nextYear.getMonth() + 1).padStart(2, '0');
    const dd = String(nextYear.getDate()).padStart(2, '0');
    endInp.value = `${yyyy}-${mm}-${dd}`;
  }
}

function getWeeklyDates(startStr, endStr) {
  const dates = [];
  const [sy, sm, sd] = startStr.split('-').map(Number);
  const [ey, em, ed] = endStr.split('-').map(Number);
  let cur = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);

  while (cur <= end) {
    const yyyy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, '0');
    const dd = String(cur.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
    cur.setDate(cur.getDate() + 7);
  }
  return dates;
}

/* --- 24ΩΡΟ ΣΥΣΤΗΜΑ ΩΡΑΣ (00:00 - 23:45) --- */
function formatTime24(t24) {
  if (!t24 || !t24.includes(':')) return t24 || '';
  const [hStr, mStr] = t24.split(':');
  return `${String(parseInt(hStr, 10)).padStart(2, '0')}:${mStr}`;
}

function buildTime24Options(emptyLabel) {
  let opts = `<option value="">${emptyLabel || '-- Ώρα (24ωρο) --'}</option>`;
  for (let h = 0; h < 24; h++) {
    for (let m of ['00', '15', '30', '45']) {
      const val = `${String(h).padStart(2, '0')}:${m}`;
      opts += `<option value="${val}">${val}</option>`;
    }
  }
  return opts;
}

function populate24HourSelects() {
  const reqOpts = buildTime24Options('-- Ώρα (24ωρο) --');
  const optOpts = buildTime24Options('-- Προς ορισμό --');
  ['bkStart', 'bkEnd', 'edBkStart', 'edBkEnd'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = reqOpts;
  });
  ['maStart', 'maEnd'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = optOpts;
  });
}

populate24HourSelects();

function nowStamp() {
  const d = new Date();
  return d.toLocaleDateString('el-GR', { timeZone: 'Europe/Athens' }) + ' ' +
    d.toLocaleTimeString('el-GR', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hour12: false });
}

/* --- ΑΝΑΘΕΣΗ ΕΠΙΣΚΕΨΗΣ ΣΕ ΑΝΤΙΔΗΜΑΡΧΟ --- */
function getDeputyMayors() {
  return users.filter(u => u.role === 'Αντιδήμαρχος');
}

function buildDeputyOptions(selectedUsername) {
  const deps = getDeputyMayors();
  let html = '<option value="">-- Χωρίς Ανάθεση (Δήμαρχος) --</option>';
  html += deps.map(d => `<option value="${d.username}" ${d.username === selectedUsername ? 'selected' : ''}>${d.fullName}${d.department ? ' (' + d.department + ')' : ''}</option>`).join('');
  return html;
}

function deputyNameByUsername(un) {
  if (!un) return '';
  const u = users.find(x => x.username === un);
  return u ? u.fullName : un;
}

async function assignDeputyToBooking(bkId, deputyUsername) {
  if (!canApprove()) return;
  const bk = bookings.find(b => b.id === bkId);
  if (!bk) return;

  const depName = deputyNameByUsername(deputyUsername);
  const stamp = nowStamp();
  const noteTxt = deputyUsername
    ? `Ανάθεση επίσκεψης / εκπροσώπησης στον Αντιδήμαρχο: ${depName}`
    : `Αφαίρεση ανάθεσης επίσκεψης Αντιδημάρχου`;

  const updatedComments = Array.isArray(bk.comments) ? [...bk.comments] : [];
  updatedComments.push({
    id: Date.now(),
    uName: curUser.username,
    sender: curUser.fullName,
    role: curUser.role,
    time: stamp,
    text: noteTxt
  });

  await db.collection('bookings').doc(String(bkId)).update({
    assignedDeputy: deputyUsername || '',
    assignedDeputyName: depName || '',
    comments: updatedComments
  });
}

async function assignDeputyToAppt(apptId, deputyUsername) {
  if (!canApprove()) return;
  const depName = deputyNameByUsername(deputyUsername);
  await db.collection('mayor_appointments').doc(String(apptId)).update({
    assignedDeputy: deputyUsername || '',
    assignedDeputyName: depName || ''
  });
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
      const qSnap = await db.collection('users').where('username', '==', u).get();
      if (!qSnap.empty) {
        found = { ...qSnap.docs[0].data(), _docId: qSnap.docs[0].id };
      } else if (u === 'admin') {
        await db.collection('users').doc('admin').set(DEF_U[0]);
        found = { ...DEF_U[0], _docId: 'admin' };
      }
    }

    if (!found || String(found.password).trim() !== p) {
      err.textContent = 'Λάθος όνομα χρήστη ή κωδικός πρόσβασης.';
      err.style.display = 'block';
      return;
    }

    curUser = found;
    activeChatTarget = 'ALL';
    mayorCurrentIdx = 0;
    sessionStorage.setItem(K_S, JSON.stringify(found));
    startApp();
  } catch (ex) {
    err.textContent = 'Σφάλμα σύνδεσης με το Firebase (' + ex.message + ').';
    err.style.display = 'block';
  }
});

function logout() {
  sessionStorage.removeItem(K_S);
  curUser = null;
  activeChatTarget = 'ALL';
  mayorCurrentIdx = 0;
  document.getElementById('loginForm').reset();
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
}

function startApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  setSyncStatus(cloudConnected);

  document.getElementById('btnTabUsr').style.display = isSuperAdmin() ? 'inline-block' : 'none';
  document.getElementById('btnTabBld').style.display = isAdm() ? 'inline-block' : 'none';
  document.getElementById('btnTabMayorCal').style.display = canSeeMayorProgram() ? 'inline-block' : 'none';

  if (isDeputyMayor()) {
    document.getElementById('btnTabMayorCal').textContent = 'ΟΙ ΑΝΑΘΕΣΕΙΣ ΜΟΥ & ΠΡΟΓΡΑΜΜΑ';
    document.getElementById('mayorSchedTitle').textContent = 'ΠΡΟΓΡΑΜΜΑ ΕΠΙΣΚΕΨΕΩΝ & ΑΝΑΘΕΣΕΙΣ ΑΝΤΙΔΗΜΑΡΧΟΥ';
    document.getElementById('btnPrintMayorSheet').style.display = 'none';
    document.getElementById('fltApptType').value = 'MY_ASSIGNED';
  } else {
    document.getElementById('btnTabMayorCal').textContent = 'ΠΡΟΓΡΑΜΜΑ & ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ';
    document.getElementById('mayorSchedTitle').textContent = 'ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΠΡΟΓΡΑΜΜΑ & ΦΥΛΛΟ ΕΓΚΡΙΣΗΣ ΔΗΜΑΡΧΟΥ';
    document.getElementById('btnPrintMayorSheet').style.display = 'inline-block';
    document.getElementById('fltApptType').value = 'ALL';
  }

  if (isAdm()) {
    document.getElementById('mayorApptFormCard').style.display = 'block';
    document.getElementById('mayorApptGrid').className = 'grid-2';
  } else {
    document.getElementById('mayorApptFormCard').style.display = 'none';
    document.getElementById('mayorApptGrid').className = 'grid-1';
  }

  if (isMayor()) {
    document.getElementById('btnTabBook').textContent = 'ΠΡΟΣ ΕΓΚΡΙΣΗ (ΔΗΜΑΡΧΟΣ)';
    document.getElementById('bookFormCard').style.display = 'none';
    document.getElementById('bookLayoutGrid').className = 'grid-1';
    document.getElementById('registryTitle').textContent = 'ΕΚΚΡΕΜΗ ΑΙΤΗΜΑΤΑ ΠΡΟΣ ΕΓΚΡΙΣΗ';
    document.getElementById('mayorViewWrap').style.display = 'block';
    document.getElementById('standardRegistryWrap').style.display = 'none';
    document.getElementById('myStatsCard').style.display = 'none';
  } else {
    document.getElementById('btnTabBook').textContent = 'ΑΙΤΗΜΑΤΑ & ΜΗΤΡΩΟ';
    document.getElementById('bookFormCard').style.display = 'block';
    document.getElementById('bookLayoutGrid').className = 'grid-2';
    document.getElementById('registryTitle').textContent = 'ΜΗΤΡΩΟ ΑΙΤΗΜΑΤΩΝ & ΠΑΡΑΧΩΡΗΣΕΩΝ';
    document.getElementById('mayorViewWrap').style.display = 'none';
    document.getElementById('standardRegistryWrap').style.display = 'block';
    document.getElementById('myStatsCard').style.display = 'block';
    document.getElementById('bFormTitle').textContent = isAdm() ? 'ΝΕΑ ΚΑΤΑΧΩΡΗΣΗ / ΕΓΚΡΙΣΗ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ ΠΑΡΑΧΩΡΗΣΗΣ';
    document.getElementById('bkBtn').textContent = isAdm() ? 'ΚΑΤΑΧΩΡΗΣΗ ΠΑΡΑΧΩΡΗΣΗΣ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ';
    document.getElementById('stWrap').style.display = isAdm() ? 'block' : 'none';
  }

  populate24HourSelects();
  syncSelects();
  renderBuildings();
  renderBookings();
  renderCal();
  renderMayorSchedule();
  renderProfile();
  renderUsers();
  renderChatUI();
}

function goTab(id, btn) {
  if (id === 'tUsr' && !isSuperAdmin()) return;
  if (id === 'tMayorCal' && !canSeeMayorProgram()) return;
  hideTooltip();
  document.querySelectorAll('.tab-sec').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if (btn) btn.classList.add('active');
  if (id === 'tCal') renderCal();
  if (id === 'tMayorCal') {
    if (!document.getElementById('maStart').options.length) populate24HourSelects();
    renderMayorSchedule();
  }
  if (id === 'tProf') renderProfile();
  if (id === 'tChat') {
    if (activeChatTarget !== 'ALL') markPrivateChatSeen(activeChatTarget);
    renderChatUI();
  }
  if (id === 'tUsr') renderUsers();
}

/* ==========================================================================
   ΠΡΟΓΡΑΜΜΑ & ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ (ΧΩΡΙΣ ΥΠΟΧΡΕΩΤΙΚΗ ΩΡΑ) + ΕΚΤΥΠΩΣΗ Α4
   ========================================================================== */
async function saveMayorAppointment() {
  const err = document.getElementById('mApptErr');
  const ok = document.getElementById('mApptOk');
  const saveBtn = document.getElementById('saveApptBtn');
  err.style.display = 'none';
  ok.style.display = 'none';

  if (!isAdm()) {
    err.textContent = 'Μόνο οι Διαχειριστές μπορούν να καταχωρήσουν ραντεβού.';
    err.style.display = 'block';
    return;
  }

  const title = document.getElementById('maTitle').value.trim();
  const person = document.getElementById('maPerson').value.trim();
  const location = document.getElementById('maLoc').value.trim() || 'Γραφείο Δημάρχου';
  const dateVal = document.getElementById('maDate').value;
  const s = document.getElementById('maStart').value;
  const en = document.getElementById('maEnd').value;
  const statusVal = document.getElementById('maStat').value;
  const notesVal = document.getElementById('maNotes').value.trim();

  if (!title) {
    err.textContent = 'Συμπληρώστε το πεδίο: Θέμα Ραντεβού / Υποχρέωσης.';
    err.style.display = 'block';
    document.getElementById('maTitle').focus();
    return;
  }
  if (!person) {
    err.textContent = 'Συμπληρώστε το πεδίο: Πρόσωπο / Φορέας / Υπηρεσία.';
    err.style.display = 'block';
    document.getElementById('maPerson').focus();
    return;
  }
  if (s && en && s >= en) {
    err.textContent = 'Η ώρα λήξης πρέπει να είναι μεταγενέστερη από την ώρα έναρξης.';
    err.style.display = 'block';
    return;
  }

  const edId = document.getElementById('edApptId').value;
  const existing = edId ? mayorAppts.find(x => x.id === Number(edId)) : null;
  const id = edId ? Number(edId) : Date.now();

  const obj = {
    id: id,
    title: title,
    person: person,
    location: location,
    date: dateVal || '',
    startTime: s || '',
    endTime: en || '',
    status: statusVal,
    notes: notesVal,
    assignedDeputy: existing ? (existing.assignedDeputy || '') : '',
    assignedDeputyName: existing ? (existing.assignedDeputyName || '') : '',
    createdBy: curUser.fullName
  };

  saveBtn.disabled = true;
  saveBtn.textContent = 'ΑΠΟΘΗΚΕΥΣΗ...';

  try {
    await db.collection('mayor_appointments').doc(String(id)).set(obj);

    const idx = mayorAppts.findIndex(x => x.id === id);
    if (idx >= 0) mayorAppts[idx] = obj;
    else mayorAppts.push(obj);
    mayorAppts.sort((a, b) => ((a.date || '9999-12-31') + (a.startTime || '')).localeCompare((b.date || '9999-12-31') + (b.startTime || '')));
    renderMayorSchedule();

    resetApptForm();
    ok.textContent = edId ? 'Το ραντεβού ενημερώθηκε επιτυχώς!' : 'Το ραντεβού καταχωρήθηκε (θα οριστεί ώρα μετά την έγκριση Δημάρχου)!';
    ok.style.display = 'block';
    setTimeout(() => { ok.style.display = 'none'; }, 3500);
  } catch (ex) {
    console.error('Appt Save Error:', ex);
    err.textContent = 'Σφάλμα αποθήκευσης στο Firebase (' + ex.message + ').';
    err.style.display = 'block';
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'ΑΠΟΘΗΚΕΥΣΗ ΡΑΝΤΕΒΟΥ';
  }
}

function formatApptDateTime(a) {
  const dTxt = a.date ? a.date.split('-').reverse().join('/') : 'Προς ορισμό ημ/νίας';
  let tTxt = 'Προς ορισμό ώρας';
  if (a.startTime && a.endTime) tTxt = `${formatTime24(a.startTime)} - ${formatTime24(a.endTime)}`;
  else if (a.startTime) tTxt = `Από ${formatTime24(a.startTime)}`;
  return { dTxt, tTxt };
}

function editMayorAppt(id) {
  if (!isAdm()) return;
  populate24HourSelects();
  const a = mayorAppts.find(x => x.id === id);
  if (!a) return;
  document.getElementById('edApptId').value = a.id;
  document.getElementById('maTitle').value = a.title;
  document.getElementById('maPerson').value = a.person;
  document.getElementById('maLoc').value = a.location || '';
  document.getElementById('maDate').value = a.date || '';
  document.getElementById('maStart').value = a.startTime || '';
  document.getElementById('maEnd').value = a.endTime || '';
  document.getElementById('maStat').value = a.status;
  document.getElementById('maNotes').value = a.notes || '';
  document.getElementById('mApptFormTitle').textContent = 'ΟΡΙΣΜΟΣ ΩΡΑΣ / ΕΠΕΞΕΡΓΑΣΙΑ ΡΑΝΤΕΒΟΥ';
  document.getElementById('canApptBtn').style.display = 'block';
  document.getElementById('mayorApptFormCard').scrollIntoView({ behavior: 'smooth' });
}

function resetApptForm() {
  document.getElementById('edApptId').value = '';
  document.getElementById('maTitle').value = '';
  document.getElementById('maPerson').value = '';
  document.getElementById('maLoc').value = 'Γραφείο Δημάρχου';
  document.getElementById('maDate').value = '';
  document.getElementById('maStart').value = '';
  document.getElementById('maEnd').value = '';
  document.getElementById('maStat').value = 'ΠΡΟΣ ΕΓΚΡΙΣΗ';
  document.getElementById('maNotes').value = '';
  document.getElementById('mApptFormTitle').textContent = 'ΠΡΟΣΘΗΚΗ ΡΑΝΤΕΒΟΥ / ΥΠΟΧΡΕΩΣΗΣ ΔΗΜΑΡΧΟΥ';
  document.getElementById('canApptBtn').style.display = 'none';
}

async function setMayorApptStatus(id, st) {
  if (!canApprove()) return;
  try {
    await db.collection('mayor_appointments').doc(String(id)).update({ status: st });
  } catch (ex) {
    alert('Σφάλμα ενημέρωσης κατάστασης: ' + ex.message);
  }
}

async function delMayorAppt(id) {
  if (!isAdm()) return;
  if (!confirm('Οριστική διαγραφή αυτού του ραντεβού;')) return;
  try {
    await db.collection('mayor_appointments').doc(String(id)).delete();
  } catch (ex) {
    alert('Σφάλμα διαγραφής: ' + ex.message);
  }
}

function switchMayorCalMode(mode) {
  mayorScheduleMode = mode;
  document.getElementById('mayorListWrap').style.display = mode === 'list' ? 'block' : 'none';
  document.getElementById('mayorCalWrap').style.display = mode === 'cal' ? 'block' : 'none';
  document.getElementById('btnViewMList').style.background = mode === 'list' ? 'var(--p)' : '#e0f2fe';
  document.getElementById('btnViewMList').style.color = mode === 'list' ? '#fff' : '#0369a1';
  document.getElementById('btnViewMCal').style.background = mode === 'cal' ? 'var(--p)' : '#e0f2fe';
  document.getElementById('btnViewMCal').style.color = mode === 'cal' ? '#fff' : '#0369a1';
  renderMayorSchedule();
}

function chMayorMonth(d) {
  mayorCalDate.setMonth(mayorCalDate.getMonth() + d);
  renderMayorSchedule();
}

function renderMayorSchedule() {
  if (!canSeeMayorProgram()) return;

  const approvedEvents = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ');
  document.getElementById('maStPend').textContent = mayorAppts.filter(a => a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ').length;
  document.getElementById('maStAppr').textContent = mayorAppts.filter(a => a.status === 'ΕΓΚΕΚΡΙΜΕΝΟ').length;
  document.getElementById('maStEvs').textContent = approvedEvents.length;

  const unified = [
    ...mayorAppts.map(a => {
      const dt = formatApptDateTime(a);
      return {
        kind: 'APPT',
        id: a.id,
        date: a.date || '',
        startTime: a.startTime || '',
        endTime: a.endTime || '',
        dTxt: dt.dTxt,
        tTxt: dt.tTxt,
        title: a.title,
        subtitle: a.person + (a.notes ? ' • ' + a.notes : ''),
        location: a.location || 'Γραφείο Δημάρχου',
        status: a.status,
        assignedDeputy: a.assignedDeputy || '',
        assignedDeputyName: a.assignedDeputyName || deputyNameByUsername(a.assignedDeputy)
      };
    }),
    ...approvedEvents.map(b => ({
      kind: 'EVENT',
      id: b.id,
      date: b.date,
      startTime: b.startTime,
      endTime: b.endTime,
      dTxt: b.date.split('-').reverse().join('/'),
      tTxt: `${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`,
      title: `${b.purpose} (${b.applicant})`,
      subtitle: 'Εκδήλωση Δημοτικού Κτηρίου',
      location: bNameById(b.buildingId),
      status: 'ΕΚΔΗΛΩΣΗ ΚΤΗΡΙΟΥ',
      assignedDeputy: b.assignedDeputy || '',
      assignedDeputyName: b.assignedDeputyName || deputyNameByUsername(b.assignedDeputy)
    }))
  ].sort((x, y) => ((x.date || '9999-12-31') + x.startTime).localeCompare((y.date || '9999-12-31') + y.startTime));

  const flt = document.getElementById('fltApptType').value;
  const filtered = unified.filter(item => {
    if (flt === 'MY_ASSIGNED') return item.assignedDeputy === curUser.username;
    if (flt === 'APPT_ONLY') return item.kind === 'APPT';
    if (flt === 'PEND_ONLY') return item.kind === 'APPT' && item.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ';
    if (flt === 'EV_ONLY') return item.kind === 'EVENT';
    return true;
  });

  const deps = getDeputyMayors();

  document.getElementById('mayorScheduleTbl').innerHTML = filtered.length ? filtered.map(item => {
    const isAppt = item.kind === 'APPT';
    const typeTag = isAppt
      ? '<span class="tag-ap">ΡΑΝΤΕΒΟΥ</span>'
      : '<span class="tag-ev">ΕΚΔΗΛΩΣΗ ΚΤΗΡΙΟΥ</span>';

    let stBadge = '';
    if (!isAppt) stBadge = '<span class="badge st-ok">ΕΚΔΗΛΩΣΗ</span>';
    else if (item.status === 'ΕΓΚΕΚΡΙΜΕΝΟ') stBadge = '<span class="badge" style="background:#f3e8ff;color:#6b21a8;">ΕΓΚΕΚΡΙΜΕΝΟ</span>';
    else if (item.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ') stBadge = '<span class="badge st-p">ΠΡΟΣ ΕΓΚΡΙΣΗ</span>';
    else stBadge = '<span class="badge st-no">ΔΕΝ ΕΓΚΡΙΘΗΚΕ</span>';

    const repTag = item.assignedDeputyName
      ? `<br><span class="tag-rep">👤 Ανάθεση: ${item.assignedDeputyName}</span>`
      : '';

    let assignCtrl = '';
    if (canApprove() && deps.length > 0) {
      const fnName = isAppt ? 'assignDeputyToAppt' : 'assignDeputyToBooking';
      assignCtrl = `
        <div style="margin-top:5px;">
          <select style="font-size:.74rem;padding:4px 6px;max-width:210px;" onchange="${fnName}(${item.id}, this.value)">
            ${buildDeputyOptions(item.assignedDeputy)}
          </select>
        </div>
      `;
    }

    let actions = '-';
    if (isAppt) {
      const okBtn = (canApprove() && item.status !== 'ΕΓΚΕΚΡΙΜΕΝΟ') ? `<button class="btn-ok btn-sm" title="Έγκριση" onclick="setMayorApptStatus(${item.id},'ΕΓΚΕΚΡΙΜΕΝΟ')">✔</button> ` : '';
      const noBtn = (canApprove() && item.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ') ? `<button class="btn-del btn-sm" title="Απόρριψη" onclick="setMayorApptStatus(${item.id},'ΑΠΟΡΡΙΦΘΗΚΕ')">✖</button> ` : '';
      const adminBtns = isAdm()
        ? `<button class="btn-ed btn-sm" title="Ορισμός ώρας / Επεξεργασία" onclick="editMayorAppt(${item.id})">Ώρα/Επεξ.</button> <button class="btn-del btn-sm" onclick="delMayorAppt(${item.id})">Διαγρ.</button>`
        : '';
      actions = `${okBtn}${noBtn}${adminBtns}` || '-';
    }

    return `
      <tr>
        <td><b>${item.dTxt}</b><br><small style="color:${item.startTime ? '#334155' : '#b45309'};font-weight:600;">${item.tTxt}</small></td>
        <td>${typeTag}</td>
        <td><b>${item.title}</b><br><small style="color:#475569">${item.subtitle}</small></td>
        <td><small>${item.location}</small></td>
        <td>${stBadge}${repTag}${assignCtrl}</td>
        <td style="white-space:nowrap;">${actions}</td>
      </tr>
    `;
  }).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;">Δεν υπάρχουν καταχωρημένα ραντεβού ή εκδηλώσεις για αυτή την επιλογή.</td></tr>';

  const y = mayorCalDate.getFullYear(), m = mayorCalDate.getMonth();
  const mn = ['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
  document.getElementById('mCalLbl').textContent = mn[m] + ' ' + y;
  const fd = new Date(y, m, 1).getDay(), off = fd === 0 ? 6 : fd - 1, dim = new Date(y, m + 1, 0).getDate(), tod = new Date().toISOString().slice(0, 10);

  let h = ['ΔΕΥ','ΤΡΙ','ΤΕΤ','ΠΕΜ','ΠΑΡ','ΣΑΒ','ΚΥΡ'].map(d => `<div class="cal-dn">${d}</div>`).join('') + '<div class="cal-c emp"></div>'.repeat(off);
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayItems = unified.filter(x => x.date === ds && x.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ');
    const evs = dayItems.map(it => {
      const cls = it.kind === 'EVENT' ? '' : (it.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ' ? 'pend' : 'appt');
      const timePrefix = it.startTime ? formatTime24(it.startTime) + ' ' : '';
      const shortLabel = `${timePrefix}${it.title}`;
      const fullTitle = `${it.tTxt} | ${it.title} (${it.location})${it.assignedDeputyName ? ' • Ανάθεση: ' + it.assignedDeputyName : ''}`;
      return `<div class="cal-ev ${cls}" title="${fullTitle.replace(/"/g, '&quot;')}">${shortLabel}</div>`;
    }).join('');
    const cntBadge = dayItems.length > 1 ? `<span class="cal-day-cnt">${dayItems.length}</span>` : '';
    h += `<div class="cal-c ${ds === tod ? 'tod' : ''}"><div class="cal-day-hd"><b>${d}</b>${cntBadge}</div><div class="cal-ev-list">${evs}</div></div>`;
  }
  const totalCells = off + dim;
  const remCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  h += '<div class="cal-c emp"></div>'.repeat(remCells);
  document.getElementById('mCalGrid').innerHTML = h;
}

/* --- ΕΚΤΥΠΩΣΙΜΟ ΦΥΛΛΟ ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ --- */
function openPrintSheetModal() {
  document.getElementById('printSheetModal').style.display = 'flex';
}

function closePrintSheetModal() {
  document.getElementById('printSheetModal').style.display = 'none';
}

function generateMayorPrintSheet() {
  const scope = document.getElementById('prSheetScope').value;
  const fromD = document.getElementById('prFromDate').value;
  const toD = document.getElementById('prToDate').value;

  const approvedEvents = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ');

  const mapApptRow = a => {
    const dt = formatApptDateTime(a);
    return {
      rawDate: a.date || '9999-12-31',
      dateDisplay: a.date ? dt.dTxt : 'Προς ορισμό',
      timeDisplay: a.startTime ? dt.tTxt : 'Προς ορισμό',
      category: a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ' ? 'ΡΑΝΤΕΒΟΥ (ΠΡΟΣ ΕΓΚΡΙΣΗ)' : 'ΡΑΝΤΕΒΟΥ (ΕΓΚΕΚΡΙΜΕΝΟ)',
      subject: a.title,
      personLoc: `${a.person} | ${a.location || 'Γραφείο Δημάρχου'}`,
      notes: a.notes || '',
      rep: a.assignedDeputyName || ''
    };
  };

  let rows = [];
  if (scope === 'PENDING_ONLY') {
    rows = mayorAppts.filter(a => a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ').map(mapApptRow);
  } else if (scope === 'ALL_APPTS') {
    rows = mayorAppts.filter(a => a.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ').map(mapApptRow);
  } else {
    const allA = mayorAppts.filter(a => a.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ').map(mapApptRow);
    const evs = approvedEvents.map(b => ({
      rawDate: b.date,
      dateDisplay: b.date.split('-').reverse().join('/'),
      timeDisplay: `${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`,
      category: 'ΕΚΔΗΛΩΣΗ ΚΤΗΡΙΟΥ',
      subject: `${b.purpose} (${b.applicant})`,
      personLoc: bNameById(b.buildingId),
      notes: '',
      rep: b.assignedDeputyName || ''
    }));
    rows = [...allA, ...evs];
  }

  if (fromD) rows = rows.filter(r => r.rawDate === '9999-12-31' || r.rawDate >= fromD);
  if (toD) rows = rows.filter(r => r.rawDate === '9999-12-31' || r.rawDate <= toD);
  rows.sort((a, b) => (a.rawDate + a.timeDisplay).localeCompare(b.rawDate + b.timeDisplay));

  if (!rows.length) {
    return alert('Δεν βρέθηκαν ραντεβού για τα κριτήρια που επιλέξατε.');
  }

  const periodTxt = (fromD || toD)
    ? `ΔΙΑΣΤΗΜΑ: ${fromD ? fromD.split('-').reverse().join('/') : 'Αρχή'} ΕΩΣ ${toD ? toD.split('-').reverse().join('/') : 'Σήμερα'}`
    : 'ΔΕΛΤΙΟ ΕΓΚΡΙΣΗΣ & ΟΡΙΣΜΟΥ ΩΡΑΣ ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ';

  const trHtml = rows.map((r, idx) => `
    <tr>
      <td style="text-align:center;font-weight:bold;">${idx + 1}</td>
      <td><strong>${r.subject}</strong>${r.notes ? `<br><span style="font-size:11px;">Σημ.: ${r.notes}</span>` : ''}${r.rep ? `<br><span style="font-size:11px;font-weight:bold;">Εκπροσώπηση: ${r.rep}</span>` : ''}</td>
      <td>${r.personLoc}</td>
      <td style="white-space:nowrap;font-size:11px;">${r.dateDisplay}<br>${r.timeDisplay}</td>
      <td style="text-align:center;white-space:nowrap;font-size:14px;font-weight:bold;">
        <span style="display:inline-block;border:2px solid #000;width:18px;height:18px;vertical-align:middle;margin-right:3px;"></span> ✔
      </td>
      <td style="text-align:center;white-space:nowrap;font-size:14px;font-weight:bold;">
        <span style="display:inline-block;border:2px solid #000;width:18px;height:18px;vertical-align:middle;margin-right:3px;"></span> ✖
      </td>
      <td style="width:135px;font-size:11px;color:#000;">&nbsp;</td>
    </tr>
  `).join('');

  const printWin = window.open('', '_blank', 'width=1000,height=750');
  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="el">
    <head>
      <meta charset="UTF-8" />
      <title>ΔΕΛΤΙΟ ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ - ΕΚΤΥΠΩΣΗ</title>
      <style>
        @page { size: A4 portrait; margin: 14mm; }
        * { box-sizing: border-box; color: #000000 !important; font-family: 'Segoe UI', Arial, sans-serif; }
        body { margin: 0; padding: 0; background: #ffffff; }
        .doc-header { border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; }
        .doc-header h1 { margin: 0; font-size: 16px; letter-spacing: 0.5px; }
        .doc-header h2 { margin: 3px 0 0; font-size: 13px; font-weight: normal; }
        .doc-meta { text-align: right; font-size: 11px; }
        .period-bar { border: 1px solid #000; padding: 6px 10px; font-size: 12px; font-weight: bold; margin-bottom: 12px; text-align: center; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #000; padding: 8px 6px; vertical-align: middle; }
        th { font-weight: bold; text-align: left; font-size: 11px; background: #ffffff; border-bottom: 2px solid #000; }
        .sign-box { margin-top: 24px; display: flex; justify-content: space-between; font-size: 12px; }
        .sign-col { width: 45%; text-align: center; }
        .sign-line { border-top: 1px solid #000; margin-top: 38px; padding-top: 4px; font-weight: bold; }
        .no-print { text-align: center; margin: 14px 0; }
        .no-print button { background: #000; color: #fff !important; border: none; padding: 9px 20px; font-size: 13px; font-weight: bold; cursor: pointer; border-radius: 4px; }
        @media print { .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="no-print">
        <button onclick="window.print()">🖨️ ΕΚΤΥΠΩΣΗ ΣΕΛΙΔΑΣ (A4)</button>
      </div>
      <div class="doc-header">
        <div>
          <h1>ΔΗΜΟΣ ΔΑΦΝΗΣ-ΥΜΗΤΤΟΥ</h1>
          <h2>ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΔΕΛΤΙΟ ΕΓΚΡΙΣΗΣ & ΠΡΟΓΡΑΜΜΑΤΙΣΜΟΥ ΡΑΝΤΕΒΟΥ</h2>
        </div>
        <div class="doc-meta">
          ΗΜ/ΝΙΑ ΕΚΔΟΣΗΣ: <strong>${nowStamp()}</strong><br>
          ΣΥΝΟΛΟ ΘΕΜΑΤΩΝ: <strong>${rows.length}</strong>
        </div>
      </div>

      <div class="period-bar">${periodTxt}</div>

      <table>
        <thead>
          <tr>
            <th style="width:28px;text-align:center;">Α/Α</th>
            <th>ΘΕΜΑ ΡΑΝΤΕΒΟΥ</th>
            <th style="width:155px;">ΠΡΟΣΩΠΟ / ΦΟΡΕΑΣ</th>
            <th style="width:95px;">ΤΡΕΧΟΥΣΑ ΣΗΜΕΙΩΣΗ</th>
            <th style="width:58px;text-align:center;">ΝΑΙ (✔)</th>
            <th style="width:58px;text-align:center;">ΟΧΙ (✖)</th>
            <th style="width:135px;">ΗΜΕΡΑ & ΩΡΑ ΔΗΜΑΡΧΟΥ</th>
          </tr>
        </thead>
        <tbody>${trHtml}</tbody>
      </table>

      <div class="sign-box">
        <div class="sign-col">
          <div>ΣΥΝΤΑΞΗ / ΕΠΙΜΕΛΕΙΑ</div>
          <div class="sign-line">${curUser.fullName}</div>
        </div>
        <div class="sign-col">
          <div>ΕΝΤΟΛΗ / ΥΠΟΓΡΑΦΗ ΔΗΜΑΡΧΟΥ</div>
          <div class="sign-line">Ο ΔΗΜΑΡΧΟΣ ΔΑΦΝΗΣ-ΥΜΗΤΤΟΥ</div>
        </div>
      </div>
    </body>
    </html>
  `);
  printWin.document.close();
  closePrintSheetModal();
}

/* --- ΟΜΑΔΙΚΟ & ΙΔΙΩΤΙΚΟ CHAT (1 ΠΡΟΣ 1 ΑΠΟΡΡΗΤΟ) --- */
function getLastSeenKey(otherUsername) {
  return `dy_chat_seen_${curUser.username}_${otherUsername}`;
}

function markPrivateChatSeen(otherUsername) {
  if (!curUser || otherUsername === 'ALL') return;
  const pair = getPairKey(curUser.username, otherUsername);
  const threadMsgs = privateChat.filter(m => m.pairKey === pair);
  if (threadMsgs.length) {
    const maxId = Math.max(...threadMsgs.map(m => m.id));
    localStorage.setItem(getLastSeenKey(otherUsername), String(maxId));
  }
}

function countUnreadFrom(otherUsername) {
  if (!curUser) return 0;
  const pair = getPairKey(curUser.username, otherUsername);
  const lastSeen = Number(localStorage.getItem(getLastSeenKey(otherUsername)) || 0);
  return privateChat.filter(m =>
    m.pairKey === pair &&
    m.fromUser === otherUsername &&
    m.id > lastSeen
  ).length;
}

function selectChatChannel(targetUsername) {
  activeChatTarget = targetUsername;
  if (targetUsername !== 'ALL') {
    markPrivateChatSeen(targetUsername);
  }
  renderChatUI();
}

function renderChatUI() {
  if (!curUser) return;

  const otherUsers = users.filter(u => u.username !== curUser.username);
  let totalUnread = 0;
  otherUsers.forEach(u => { totalUnread += countUnreadFrom(u.username); });

  const tabBtn = document.getElementById('btnTabChat');
  if (tabBtn) {
    tabBtn.textContent = totalUnread > 0 ? `ΕΠΙΚΟΙΝΩΝΙΑ ΜΕΛΩΝ (${totalUnread})` : 'ΕΠΙΚΟΙΝΩΝΙΑ ΜΕΛΩΝ';
  }

  if (activeChatTarget !== 'ALL' && !otherUsers.some(u => u.username === activeChatTarget)) {
    activeChatTarget = 'ALL';
  }

  const channelsEl = document.getElementById('chatChannelsList');
  let listHtml = `
    <button type="button" class="chat-channel-btn ${activeChatTarget === 'ALL' ? 'active' : ''}" onclick="selectChatChannel('ALL')">
      <div>
        <strong>📢 Γενική Ομαδική Συζήτηση</strong><br>
        <span style="color:#64748b;font-size:.74rem;">Ορατή σε όλα τα τμήματα & μέλη</span>
      </div>
    </button>
    <div style="font-size:.73rem;font-weight:700;color:#64748b;margin-top:6px;padding-left:2px;">🔒 ΙΔΙΩΤΙΚΕΣ ΣΥΝΟΜΙΛΙΕΣ (1 ΠΡΟΣ 1)</div>
  `;

  listHtml += otherUsers.map(u => {
    const isSel = activeChatTarget === u.username;
    const unread = countUnreadFrom(u.username);
    return `
      <button type="button" class="chat-channel-btn ${isSel ? 'private-active' : ''}" onclick="selectChatChannel('${u.username}')">
        <div>
          <strong>🔒 ${u.fullName}</strong><br>
          <span style="color:#64748b;font-size:.74rem;">${u.role}${u.department ? ' • ' + u.department : ''}</span>
        </div>
        ${unread > 0 ? `<span class="priv-badge">${unread} νέο</span>` : ''}
      </button>
    `;
  }).join('');

  channelsEl.innerHTML = listHtml;

  const headerEl = document.getElementById('activeChatHeader');
  const noticeEl = document.getElementById('chatPrivacyNotice');
  const box = document.getElementById('chatMessagesBox');
  const inp = document.getElementById('chatMessageInput');
  const sendBtn = document.getElementById('chatSendBtn');

  if (activeChatTarget === 'ALL') {
    headerEl.textContent = '📢 ΓΕΝΙΚΗ ΟΜΑΔΙΚΗ ΣΥΖΗΤΗΣΗ';
    noticeEl.className = 'chat-privacy-bar public';
    noticeEl.innerHTML = '<span>📢 <strong>Ομαδικό Κανάλι:</strong> Τα μηνύματα εδώ είναι ορατά σε όλα τα μέλη της πλατφόρμας.</span>';
    inp.placeholder = 'Γράψτε μήνυμα προς όλα τα μέλη...';
    sendBtn.style.background = 'var(--p)';

    if (!globalChat.length) {
      box.innerHTML = '<div style="text-align:center;color:#64748b;margin:auto;font-size:.84rem;">Δεν υπάρχουν ακόμα ομαδικά μηνύματα.</div>';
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
  } else {
    const peer = otherUsers.find(u => u.username === activeChatTarget);
    const peerTitle = peer ? `${peer.fullName} (${peer.role})` : activeChatTarget;
    headerEl.textContent = `🔒 ΙΔΙΩΤΙΚΗ ΣΥΝΟΜΙΛΙΑ ΜΕ: ${peerTitle}`;
    noticeEl.className = 'chat-privacy-bar private';
    noticeEl.innerHTML = `<span>🔒 <strong>Απόρρητη Συνομιλία (1 προς 1):</strong> Μόνο εσείς και ο/η <strong>${peer ? peer.fullName : activeChatTarget}</strong> βλέπετε αυτά τα μηνύματα.</span>`;
    inp.placeholder = `Ιδιωτικό μήνυμα προς ${peer ? peer.fullName : activeChatTarget}...`;
    sendBtn.style.background = '#6b21a8';

    if (document.getElementById('tChat').classList.contains('active')) {
      markPrivateChatSeen(activeChatTarget);
    }

    const pair = getPairKey(curUser.username, activeChatTarget);
    const thread = privateChat.filter(m =>
      m.pairKey === pair &&
      (m.fromUser === curUser.username || m.toUser === curUser.username)
    );

    if (!thread.length) {
      box.innerHTML = `<div style="text-align:center;color:#64748b;margin:auto;font-size:.84rem;">Αρχή απόρρητης συνομιλίας με <strong>${peer ? peer.fullName : activeChatTarget}</strong>.<br>Κανένας άλλος χρήστης δεν έχει πρόσβαση εδώ.</div>`;
      return;
    }

    box.innerHTML = thread.map(m => {
      const mine = m.fromUser === curUser.username;
      return `
        <div class="msg-item ${mine ? 'priv-mine' : ''}">
          <div class="msg-meta"><strong style="color:${mine ? '#6b21a8' : 'var(--p)'}">${m.sender} (${m.role})</strong><span>${m.time}</span></div>
          <div class="msg-text">${m.text}</div>
        </div>
      `;
    }).join('');
  }

  box.scrollTop = box.scrollHeight;
}

document.getElementById('chatSendForm').addEventListener('submit', async e => {
  e.preventDefault();
  const inp = document.getElementById('chatMessageInput');
  const txt = inp.value.trim();
  if (!txt) return;

  const msgId = Date.now();
  if (activeChatTarget === 'ALL') {
    await db.collection('global_chat').doc(String(msgId)).set({
      id: msgId,
      uName: curUser.username,
      sender: curUser.fullName,
      role: curUser.role,
      time: nowStamp(),
      text: txt
    });
  } else {
    const pair = getPairKey(curUser.username, activeChatTarget);
    await db.collection('private_chats').doc(String(msgId)).set({
      id: msgId,
      pairKey: pair,
      fromUser: curUser.username,
      toUser: activeChatTarget,
      sender: curUser.fullName,
      role: curUser.role,
      time: nowStamp(),
      text: txt
    });
    localStorage.setItem(getLastSeenKey(activeChatTarget), String(msgId));
  }

  inp.value = '';
});

/* --- ΙΣΤΟΡΙΚΟ ΑΛΛΑΓΩΝ & ΕΠΕΞΕΡΓΑΣΙΩΝ --- */
function openHistoryModal(bkId) {
  const bk = bookings.find(b => b.id === bkId);
  if (!bk) return;

  document.getElementById('histModalTitle').textContent = 'ΙΣΤΟΡΙΚΟ ΑΛΛΑΓΩΝ: ' + bk.applicant;
  document.getElementById('histModalSummary').innerHTML =
    `<strong>Κτήριο:</strong> ${bNameById(bk.buildingId)} | <strong>Ημ/νία & Ώρα:</strong> ${bk.date.split('-').reverse().join('/')} (${formatTime24(bk.startTime)} - ${formatTime24(bk.endTime)}) | <strong>Τρέχουσα Κατάσταση:</strong> ${bk.status}`;

  const hist = Array.isArray(bk.editHistory) ? bk.editHistory : [];
  const listEl = document.getElementById('histModalList');

  if (!hist.length && !bk.decisionLog) {
    listEl.innerHTML = '<div style="text-align:center;color:#64748b;padding:24px 0;font-size:.84rem;">Δεν έχουν πραγματοποιηθεί επεξεργασίες ή αλλαγές σε αυτή την καταχώρηση.</div>';
  } else if (hist.length) {
    listEl.innerHTML = hist.slice().reverse().map(h => `
      <div class="hist-item">
        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
          <strong style="color:#0369a1;">👤 ${h.editor} (${h.role})</strong>
          <span style="color:#64748b;font-size:.75rem;">🕒 ${h.time}</span>
        </div>
        <div style="color:#0f172a;font-weight:600;margin-bottom:3px;">${h.changes}</div>
        ${h.note ? `<div style="color:#475569;font-size:.79rem;"><em>Σημείωμα: ${h.note}</em></div>` : ''}
      </div>
    `).join('');
  } else {
    listEl.innerHTML = `<div class="hist-item">${bk.decisionLog}</div>`;
  }

  document.getElementById('historyModal').style.display = 'flex';
}

function closeHistoryModal() {
  document.getElementById('historyModal').style.display = 'none';
}

/* --- ΣΥΖΗΤΗΣΗ ΕΞΕΛΙΞΗΣ ΠΑΡΑΧΩΡΗΣΗΣ --- */
function openBkThread(bkId) {
  const bk = bookings.find(b => b.id === bkId);
  if (!bk) return;
  activeThreadBkId = bkId;
  document.getElementById('bkThreadTitle').textContent = 'ΕΞΕΛΙΞΗ: ' + bk.applicant;
  document.getElementById('bkThreadSummary').innerHTML =
    `<strong>Κτήριο:</strong> ${bNameById(bk.buildingId)} | <strong>Ημ/νία:</strong> ${bk.date.split('-').reverse().join('/')} (${formatTime24(bk.startTime)} - ${formatTime24(bk.endTime)}) | <strong>Κατάσταση:</strong> ${bk.status}`;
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
    role: curUser.role, time: nowStamp(), text: txt
  });
  await db.collection('bookings').doc(String(bk.id)).update({ comments: updatedComments });
  inp.value = '';
});

async function sendMayorInlineComment(e, bkId) {
  e.preventDefault();
  const bk = bookings.find(b => b.id === bkId);
  if (!bk) return;
  const inp = document.getElementById('mayorSideInput');
  const txt = inp.value.trim();
  if (!txt) return;
  const updatedComments = Array.isArray(bk.comments) ? [...bk.comments] : [];
  updatedComments.push({
    id: Date.now(), uName: curUser.username, sender: curUser.fullName,
    role: curUser.role, time: nowStamp(), text: txt
  });
  inp.value = '';
  await db.collection('bookings').doc(String(bk.id)).update({ comments: updatedComments });
}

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

/* --- ΧΡΗΣΤΕΣ (ΔΗΜΙΟΥΡΓΙΑ & ΟΡΙΣΤΙΚΗ ΔΙΑΓΡΑΦΗ) --- */
document.getElementById('usrForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!isSuperAdmin()) return alert('Μόνο ο κεντρικός διαχειριστής (admin) μπορεί να δημιουργεί χρήστες.');
  const un = document.getElementById('nuUser').value.trim().toLowerCase();
  if (!un) return;
  if (users.some(u => String(u.username).trim().toLowerCase() === un)) {
    return alert('Το username υπάρχει ήδη.');
  }
  const newUserObj = {
    fullName: document.getElementById('nuName').value.trim(),
    username: un,
    password: document.getElementById('nuPass').value.trim(),
    role: document.getElementById('nuRole').value,
    department: '',
    email: '',
    phone: ''
  };
  await db.collection('users').doc(un).set(newUserObj);
  e.target.reset();
  const ok = document.getElementById('uOk');
  ok.textContent = 'Ο χρήστης δημιουργήθηκε.';
  ok.style.display = 'block';
  setTimeout(() => { ok.style.display = 'none'; }, 3000);
});

async function delUser(un) {
  if (!isSuperAdmin()) return;
  const targetUn = String(un).trim().toLowerCase();
  if (targetUn === 'admin') return;
  if (!confirm(`Οριστική διαγραφή του χρήστη "${targetUn}";`)) return;

  try {
    // 1. Διαγραφή απευθείας με document ID = username
    await db.collection('users').doc(targetUn).delete();

    // 2. Διαγραφή τυχόν εγγράφων που έχουν αποθηκευτεί με τυχαίο Firestore ID
    const qSnap = await db.collection('users').where('username', '==', un).get();
    for (const d of qSnap.docs) {
      await db.collection('users').doc(d.id).delete();
    }

    // 3. Άμεση ενημέρωση της λίστας στην οθόνη
    users = users.filter(u => String(u.username).trim().toLowerCase() !== targetUn);
    renderUsers();
    renderChatUI();
  } catch (ex) {
    console.error('Delete User Error:', ex);
    alert('Σφάλμα κατά τη διαγραφή του χρήστη: ' + ex.message);
  }
}

function toggleUserPw(un, pw) {
  if (!isSuperAdmin()) return;
  const el = document.getElementById('pw_cell_' + un);
  if (!el) return;
  if (el.dataset.shown === '1') {
    el.textContent = '••••••';
    el.dataset.shown = '0';
  } else {
    el.textContent = pw;
    el.dataset.shown = '1';
  }
}

function renderUsers() {
  if (!isSuperAdmin()) {
    document.getElementById('usrTbl').innerHTML = '';
    return;
  }

  document.getElementById('usrTbl').innerHTML = users.map(u => {
    const safeUn = String(u.username).replace(/'/g, "\\'");
    const safePw = String(u.password).replace(/'/g, "\\'");
    const passCell = `<td><span class="pw-pill" id="pw_cell_${u.username}" data-shown="0">••••••</span> <button type="button" class="btn-ed btn-sm" onclick="toggleUserPw('${safeUn}','${safePw}')">👁</button></td>`;
    const delBtn = String(u.username).trim().toLowerCase() !== 'admin'
      ? `<button type="button" class="btn-del btn-sm" onclick="delUser('${safeUn}')">Διαγραφή</button>`
      : '-';
    return `<tr><td><b>${u.fullName}</b></td><td>${u.username}</td><td>${u.role}</td>${passCell}<td>${delBtn}</td></tr>`;
  }).join('');
}

/* --- ΚΤΗΡΙΑ --- */
function syncSelects() {
  const act = buildings.filter(b => b.status === 'ΕΝΕΡΓΟ');
  const activeOpts = '<option value="">-- Επιλογή Κτηρίου --</option>' + act.map(b => `<option value="${b.id}">${b.name} (${b.area})</option>`).join('');
  const allOpts = buildings.map(b => `<option value="${b.id}">${b.name} (${b.area})</option>`).join('');

  document.getElementById('bkBld').innerHTML = activeOpts;
  document.getElementById('edBkBld').innerHTML = allOpts;
  document.getElementById('fltBld').innerHTML = '<option value="">Όλα τα κτήρια</option>' + buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

  const calSel = document.getElementById('calBld'), prev = calSel.value;
  calSel.innerHTML = '<option value="ALL">🏢 ΟΛΑ ΤΑ ΚΤΗΡΙΑ ΜΑΖΙ (ΣΥΓΚΕΝΤΡΩΤΙΚΟ)</option>' +
    buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  if (prev && (prev === 'ALL' || buildings.some(b => b.id === prev))) {
    calSel.value = prev;
  } else {
    calSel.value = 'ALL';
  }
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

const bObjById = id => buildings.find(b => b.id === id) || { name: 'Διαγραμμένο Κτήριο', address: '-', area: '-', department: '-' };
const bNameById = id => bObjById(id).name;

/* --- ΑΙΤΗΜΑΤΑ & ΕΓΚΡΙΣΕΙΣ --- */
document.getElementById('bookForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('bErr'), ok = document.getElementById('bOk');
  err.style.display = ok.style.display = 'none';

  const s = document.getElementById('bkStart').value;
  const en = document.getElementById('bkEnd').value;
  if (s >= en) {
    err.textContent = 'Η ώρα λήξης πρέπει να είναι μετά την ώρα έναρξης.';
    err.style.display = 'block';
    return;
  }

  const recType = document.getElementById('bkRecType').value;
  const startDate = document.getElementById('bkDate').value;
  const endDate = document.getElementById('bkEndDate').value;

  let targetDates = [startDate];
  let seriesId = null;

  if (recType === 'yearly') {
    if (!endDate || endDate < startDate) {
      err.textContent = 'Η ημερομηνία λήξης (ΕΩΣ) πρέπει να είναι μεταγενέστερη της έναρξης.';
      err.style.display = 'block';
      return;
    }
    targetDates = getWeeklyDates(startDate, endDate);
    if (targetDates.length > 60) {
      err.textContent = 'Το μέγιστο διάστημα ετήσιας σειράς είναι 60 εβδομάδες.';
      err.style.display = 'block';
      return;
    }
    seriesId = 'yr_' + Date.now();
  }

  const bldId = document.getElementById('bkBld').value;
  const st = isAdm() ? document.getElementById('bkStat').value : 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ';
  const applicant = document.getElementById('bkApp').value.trim();
  const purpose = document.getElementById('bkPurp').value.trim();
  const protocol = document.getElementById('bkProt').value.trim() || '-';
  const notes = document.getElementById('bkNote').value.trim();

  const saveAction = async () => {
    const baseId = Date.now();
    const stamp = nowStamp();
    const batch = db.batch();
    const initDecision = st === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `Άμεση έγκριση από ${curUser.fullName} (${curUser.role}) στις ${stamp}` : '';
    const initHistory = [{
      editor: curUser.fullName,
      role: curUser.role,
      time: stamp,
      changes: `Αρχική καταχώρηση (${st})`,
      note: ''
    }];

    targetDates.forEach((dt, idx) => {
      const newId = baseId + idx;
      const item = {
        id: newId,
        seriesId: seriesId,
        buildingId: bldId,
        applicant: applicant,
        purpose: purpose,
        date: dt,
        startTime: s,
        endTime: en,
        protocol: protocol,
        status: st,
        notes: notes,
        assignedDeputy: '',
        assignedDeputyName: '',
        createdBy: curUser.fullName,
        uName: curUser.username,
        decisionLog: initDecision,
        editHistory: initHistory,
        comments: []
      };
      batch.set(db.collection('bookings').doc(String(newId)), item);
    });

    await batch.commit();
    e.target.reset();
    toggleRecurrence();

    if (targetDates.length > 1) {
      ok.textContent = isAdm()
        ? `Καταχωρήθηκαν ${targetDates.length} εβδομαδιαίες παραχωρήσεις για όλη τη χρονιά!`
        : `Υποβλήθηκαν ${targetDates.length} εβδομαδιαία αιτήματα προς έγκριση.`;
    } else {
      ok.textContent = isAdm() ? 'Καταχωρήθηκε και συγχρονίστηκε!' : 'Το αίτημά σας στάλθηκε προς έγκριση.';
    }
    ok.style.display = 'block';
  };

  if (st !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ') {
    const conflicts = [];
    targetDates.forEach(dt => {
      bookings.forEach(b => {
        if (b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' && b.buildingId === bldId && b.date === dt && s < b.endTime && en > b.startTime) {
          conflicts.push(b);
        }
      });
    });

    if (conflicts.length > 0) {
      showConflictModal(conflicts, saveAction);
      return;
    }
  }

  await saveAction();
});

/* --- ΕΠΕΞΕΡΓΑΣΙΑ ΠΑΡΑΧΩΡΗΣΗΣ --- */
function openEditBkModal(id) {
  const it = bookings.find(b => b.id === id);
  if (!it || !canEditBooking(it)) return;
  populate24HourSelects();

  document.getElementById('edBkId').value = it.id;
  document.getElementById('edBkBld').value = it.buildingId;
  document.getElementById('edBkApp').value = it.applicant;
  document.getElementById('edBkPurp').value = it.purpose;
  document.getElementById('edBkDate').value = it.date;
  document.getElementById('edBkStat').value = it.status;
  document.getElementById('edBkStart').value = it.startTime;
  document.getElementById('edBkEnd').value = it.endTime;
  document.getElementById('edBkProt').value = it.protocol === '-' ? '' : it.protocol;
  document.getElementById('edBkNote').value = it.notes || '';
  document.getElementById('edBkReason').value = '';

  document.getElementById('edBkStatWrap').style.display = isAdm() ? 'block' : 'none';

  const seriesWrap = document.getElementById('edBkSeriesWrap');
  if (it.seriesId) {
    const count = bookings.filter(b => b.seriesId === it.seriesId).length;
    if (count > 1) {
      seriesWrap.style.display = 'block';
      document.getElementById('edBkSeriesScope').options[1].text = `Σε ολόκληρη την ετήσια σειρά (${count} ημερομηνίες)`;
    } else {
      seriesWrap.style.display = 'none';
    }
  } else {
    seriesWrap.style.display = 'none';
  }

  document.getElementById('editBkModal').style.display = 'flex';
}

function closeEditBkModal() {
  document.getElementById('editBkModal').style.display = 'none';
}

async function saveEditedBooking() {
  const id = Number(document.getElementById('edBkId').value);
  const it = bookings.find(b => b.id === id);
  if (!it || !canEditBooking(it)) return;

  const newBld = document.getElementById('edBkBld').value;
  const newApp = document.getElementById('edBkApp').value.trim();
  const newPurp = document.getElementById('edBkPurp').value.trim();
  const newDate = document.getElementById('edBkDate').value;
  const newStat = isAdm() ? document.getElementById('edBkStat').value : it.status;
  const newStart = document.getElementById('edBkStart').value;
  const newEnd = document.getElementById('edBkEnd').value;
  const newProt = document.getElementById('edBkProt').value.trim() || '-';
  const newNote = document.getElementById('edBkNote').value.trim();
  const reason = document.getElementById('edBkReason').value.trim();

  if (!newApp || !newPurp || !newDate || !newStart || !newEnd) {
    return alert('Συμπληρώστε όλα τα υποχρεωτικά πεδία.');
  }
  if (newStart >= newEnd) {
    return alert('Η ώρα λήξης πρέπει να είναι μετά την ώρα έναρξης.');
  }

  const applyAll = it.seriesId &&
    document.getElementById('edBkSeriesWrap').style.display === 'block' &&
    document.getElementById('edBkSeriesScope').value === 'all';

  const targets = applyAll ? bookings.filter(b => b.seriesId === it.seriesId && canEditBooking(b)) : [it];

  const diffs = [];
  if (it.buildingId !== newBld) diffs.push(`Κτήριο: «${bNameById(it.buildingId)}» → «${bNameById(newBld)}»`);
  if (it.applicant !== newApp) diffs.push(`Φορέας: «${it.applicant}» → «${newApp}»`);
  if (it.purpose !== newPurp) diffs.push(`Σκοπός: «${it.purpose}» → «${newPurp}»`);
  if (!applyAll && it.date !== newDate) diffs.push(`Ημ/νία: ${it.date.split('-').reverse().join('/')} → ${newDate.split('-').reverse().join('/')}`);
  if (it.startTime !== newStart || it.endTime !== newEnd) diffs.push(`Ώρα: ${formatTime24(it.startTime)}-${formatTime24(it.endTime)} → ${formatTime24(newStart)}-${formatTime24(newEnd)}`);
  if (it.status !== newStat) diffs.push(`Κατάσταση: ${it.status} → ${newStat}`);
  if ((it.protocol || '-') !== newProt) diffs.push(`Πρωτόκολλο: ${it.protocol || '-'} → ${newProt}`);
  if ((it.notes || '') !== newNote) diffs.push(`Ενημέρωση παρατηρήσεων`);

  const changeSummary = diffs.length ? diffs.join(' | ') : 'Επιβεβαίωση / μικροδιόρθωση στοιχείων';

  const executeEdit = async () => {
    const stamp = nowStamp();
    const editLog = `[ΕΠΕΞΕΡΓΑΣΙΑ] Από: ${curUser.fullName} (${curUser.role}) • Πότε: ${stamp} • Τι άλλαξε: ${changeSummary}${reason ? ' • Σημείωμα: ' + reason : ''}`;

    const batch = db.batch();
    targets.forEach(t => {
      const updatedHistory = Array.isArray(t.editHistory) ? [...t.editHistory] : [];
      updatedHistory.push({
        editor: curUser.fullName,
        role: curUser.role,
        time: stamp,
        changes: changeSummary,
        note: reason
      });

      const updatedComments = Array.isArray(t.comments) ? [...t.comments] : [];
      updatedComments.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        uName: curUser.username,
        sender: curUser.fullName,
        role: curUser.role,
        time: stamp,
        text: `Επεξεργασία καταχώρησης (${changeSummary})${reason ? ' — ' + reason : ''}`
      });

      batch.update(db.collection('bookings').doc(String(t.id)), {
        buildingId: newBld,
        applicant: newApp,
        purpose: newPurp,
        date: applyAll ? t.date : newDate,
        status: newStat,
        startTime: newStart,
        endTime: newEnd,
        protocol: newProt,
        notes: newNote,
        decisionLog: editLog,
        editHistory: updatedHistory,
        comments: updatedComments
      });
    });

    await batch.commit();
  };

  if (newStat !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ') {
    const targetIds = new Set(targets.map(t => t.id));
    const conflicts = [];
    targets.forEach(t => {
      const checkDate = applyAll ? t.date : newDate;
      bookings.forEach(b => {
        if (!targetIds.has(b.id) && b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' && b.buildingId === newBld && b.date === checkDate && newStart < b.endTime && newEnd > b.startTime) {
          conflicts.push(b);
        }
      });
    });

    if (conflicts.length > 0) {
      closeEditBkModal();
      showConflictModal(conflicts, executeEdit);
      return;
    }
  }

  await executeEdit();
  closeEditBkModal();
}

/* --- ΠΑΡΑΘΥΡΟ ΕΓΚΡΙΣΗΣ / ΑΠΟΡΡΙΨΗΣ --- */
function openDecisionModal(id, newStatus) {
  if (!canApprove()) return;
  const it = bookings.find(b => b.id === id);
  if (!it) return;

  pendingDecision = { id, newStatus };
  const stamp = nowStamp();
  const isApprove = newStatus === 'ΕΓΚΕΚΡΙΜΕΝΗ';

  document.getElementById('decModalHead').style.background = isApprove ? '#15803d' : '#b91c1c';
  document.getElementById('decModalTitle').textContent = isApprove ? 'ΕΓΚΡΙΣΗ ΠΑΡΑΧΩΡΗΣΗΣ & ΜΗΝΥΜΑ' : 'ΑΠΟΡΡΙΨΗ ΠΑΡΑΧΩΡΗΣΗΣ & ΜΗΝΥΜΑ';

  document.getElementById('decMetaInfo').innerHTML = `
    <div><strong>Φορέας / Εκδήλωση:</strong> ${it.applicant} — ${it.purpose}</div>
    <div><strong>Κτήριο & Ημ/νία:</strong> ${bNameById(it.buildingId)} (${it.date.split('-').reverse().join('/')}, ${formatTime24(it.startTime)} - ${formatTime24(it.endTime)})</div>
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:7px 0;">
    <div><strong>Από ποιον:</strong> ${curUser.fullName} (${curUser.role})</div>
    <div><strong>Πότε:</strong> ${stamp}</div>
    <div><strong>Ενέργεια:</strong> <span style="font-weight:700;color:${isApprove ? '#15803d' : '#b91c1c'}">${newStatus}</span></div>
  `;

  const seriesWrap = document.getElementById('decSeriesWrap');
  if (it.seriesId) {
    const count = bookings.filter(b => b.seriesId === it.seriesId).length;
    if (count > 1) {
      seriesWrap.style.display = 'block';
      document.getElementById('decSeriesScope').options[0].text = `Σε ολόκληρη την ετήσια σειρά (${count} ημερομηνίες)`;
    } else {
      seriesWrap.style.display = 'none';
    }
  } else {
    seriesWrap.style.display = 'none';
  }

  const noteInput = document.getElementById('decNoteInput');
  noteInput.value = isApprove
    ? `Εγκρίνεται η παραχώρηση του χώρου για την εκδήλωση «${it.purpose}».`
    : `Απορρίπτεται το αίτημα παραχώρησης.`;

  document.getElementById('decisionModal').style.display = 'flex';
  noteInput.focus();
}

function closeDecisionModal() {
  pendingDecision = null;
  document.getElementById('decisionModal').style.display = 'none';
}

async function confirmDecision() {
  if (!pendingDecision || !canApprove()) return;
  const { id, newStatus } = pendingDecision;
  const it = bookings.find(b => b.id === id);
  if (!it) return;

  const noteTxt = document.getElementById('decNoteInput').value.trim();
  if (!noteTxt) return alert('Παρακαλώ γράψτε ένα μήνυμα για την απόφαση.');

  let targets = [it];
  if (it.seriesId && document.getElementById('decSeriesWrap').style.display === 'block') {
    if (document.getElementById('decSeriesScope').value === 'all') {
      targets = bookings.filter(b => b.seriesId === it.seriesId);
    }
  }

  const executeDecision = async () => {
    const splitEl = document.getElementById('mayorFocusSplit');
    if (isMayor() && splitEl) {
      splitEl.classList.add('cloud-out');
      await new Promise(r => setTimeout(r, 320));
    }

    const stamp = nowStamp();
    const fullRecord = `[${newStatus}] Από: ${curUser.fullName} (${curUser.role}) • Πότε: ${stamp} • Μήνυμα: ${noteTxt}`;

    const batch = db.batch();
    targets.forEach(t => {
      const updatedHistory = Array.isArray(t.editHistory) ? [...t.editHistory] : [];
      updatedHistory.push({
        editor: curUser.fullName,
        role: curUser.role,
        time: stamp,
        changes: `Κατάσταση: ${t.status} → ${newStatus}`,
        note: noteTxt
      });

      const updatedComments = Array.isArray(t.comments) ? [...t.comments] : [];
      updatedComments.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        uName: curUser.username,
        sender: curUser.fullName,
        role: curUser.role,
        time: stamp,
        text: `Απόφαση: ${newStatus} — ${noteTxt}`
      });
      batch.update(db.collection('bookings').doc(String(t.id)), {
        status: newStatus,
        decisionLog: fullRecord,
        editHistory: updatedHistory,
        comments: updatedComments
      });
    });

    await batch.commit();
  };

  if (newStatus === 'ΕΓΚΕΚΡΙΜΕΝΗ') {
    const conflicts = [];
    targets.forEach(t => {
      bookings.forEach(b => {
        if (b.id !== t.id && b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' && b.buildingId === t.buildingId && b.date === t.date && t.startTime < b.endTime && t.endTime > b.startTime) {
          conflicts.push(b);
        }
      });
    });

    if (conflicts.length > 0) {
      closeDecisionModal();
      showConflictModal(conflicts, executeDecision);
      return;
    }
  }

  closeDecisionModal();
  await executeDecision();
}

async function delBk(id) {
  const it = bookings.find(b => b.id === id);
  if (!it) return;
  if (!isAdm() && !(it.uName === curUser.username && it.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ')) return;

  if (it.seriesId) {
    const allInSeries = bookings.filter(b => b.seriesId === it.seriesId);
    if (allInSeries.length > 1) {
      if (confirm(`Αυτή η καταχώρηση είναι ετήσια (${allInSeries.length} ημερομηνίες).\n\nΠατήστε OK για ΔΙΑΓΡΑΦΗ ΟΛΗΣ ΤΗΣ ΕΤΗΣΙΑΣ ΣΕΙΡΑΣ, ή Άκυρο για να διαγράψετε μόνο αυτή την ημερομηνία.`)) {
        const batch = db.batch();
        allInSeries.forEach(t => batch.delete(db.collection('bookings').doc(String(t.id))));
        await batch.commit();
        return;
      }
    }
  }

  if (!confirm('Διαγραφή της συγκεκριμένης καταχώρησης;')) return;
  await db.collection('bookings').doc(String(id)).delete();
}

/* --- ΠΛΟΗΓΗΣΗ ΔΗΜΑΡΧΟΥ --- */
async function mayorStepCard(delta) {
  const splitEl = document.getElementById('mayorFocusSplit');
  if (splitEl) {
    splitEl.classList.add('cloud-out');
    await new Promise(r => setTimeout(r, 280));
  }
  mayorCurrentIdx += delta;
  renderBookings();
}

function renderBookings() {
  if (isMayor()) {
    const pendingList = bookings.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ');
    const container = document.getElementById('mayorViewWrap');

    if (!pendingList.length) {
      mayorCurrentIdx = 0;
      container.innerHTML = `
        <div style="background:#f0fdf4;border:1px solid #86efac;border-left:5px solid #15803d;padding:28px;border-radius:10px;text-align:center;color:#14532d;">
          <div style="font-size:1.3rem;font-weight:700;margin-bottom:6px;">✔ Δεν υπάρχουν εκκρεμότητες παραχωρήσεων</div>
          <div style="font-size:.88rem;">Όλα τα αιτήματα παραχωρήσεων έχουν διεκπεραιωθεί.</div>
        </div>
      `;
      return;
    }

    if (mayorCurrentIdx >= pendingList.length) mayorCurrentIdx = 0;
    if (mayorCurrentIdx < 0) mayorCurrentIdx = pendingList.length - 1;

    const b = pendingList[mayorCurrentIdx];
    const bld = bObjById(b.buildingId);
    const overlaps = getOverlapsForBooking(b);
    const comments = Array.isArray(b.comments) ? b.comments : [];
    const deps = getDeputyMayors();

    let durationText = `${b.date.split('-').reverse().join('/')} • Ώρες: ${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`;
    if (b.seriesId) {
      const seriesItems = bookings.filter(x => x.seriesId === b.seriesId).sort((x, y) => x.date.localeCompare(y.date));
      if (seriesItems.length > 1) {
        const firstD = seriesItems[0].date.split('-').reverse().join('/');
        const lastD = seriesItems[seriesItems.length - 1].date.split('-').reverse().join('/');
        durationText += ` (Ετήσια σειρά ${seriesItems.length} εβδομάδων: από ${firstD} έως ${lastD})`;
      }
    }

    const conflictBanner = overlaps.length === 0
      ? `<div class="m-status-safe">✔ ΔΕΝ ΣΥΜΠΙΠΤΕΙ ΜΕ ΚΑΜΙΑ ΑΛΛΗ ΠΑΡΑΧΩΡΗΣΗ — Ο χώρος είναι ελεύθερος για το συγκεκριμένο διάστημα.</div>`
      : `<div class="m-status-conflict">⚠️ ΠΡΟΣΟΧΗ: ΣΥΜΠΙΠΤΕΙ ΜΕ ΑΛΛΗ ΠΑΡΑΧΩΡΗΣΗ!<br>${overlaps.map(o => `• <u>${o.applicant}</u> (${o.purpose}) — ${formatTime24(o.startTime)} έως ${formatTime24(o.endTime)} [${o.status}]`).join('<br>')}</div>`;

    const assignHtml = deps.length > 0
      ? `
        <div class="m-assign-box">
          <strong style="font-size:.8rem;color:#581c87;">👤 Ανάθεση Επίσκεψης σε Αντιδήμαρχο:</strong>
          <select onchange="assignDeputyToBooking(${b.id}, this.value)">
            ${buildDeputyOptions(b.assignedDeputy || '')}
          </select>
        </div>
      `
      : `<div style="font-size:.77rem;color:#64748b;margin-top:10px;">* Δεν έχουν δημιουργηθεί ακόμα λογαριασμοί Αντιδημάρχων για ανάθεση επίσκεψης.</div>`;

    const threadHtml = comments.length
      ? comments.map(c => {
          const mine = c.uName === curUser.username;
          return `
            <div class="msg-item ${mine ? 'mine' : ''}">
              <div class="msg-meta"><strong>${c.sender} (${c.role})</strong><span>${c.time}</span></div>
              <div class="msg-text">${c.text}</div>
            </div>
          `;
        }).join('')
      : `<div style="text-align:center;color:#64748b;margin:auto;font-size:.82rem;">Δεν υπάρχουν ακόμα σχόλια ή παρατηρήσεις εξέλιξης για αυτό το αίτημα.</div>`;

    container.innerHTML = `
      <div class="mayor-top-bar">
        <div>
          <span class="mayor-counter-pill">ΣΥΝΟΛΟ ΕΚΚΡΕΜΟΤΗΤΩΝ: ${pendingList.length}</span>
          <span style="margin-left:10px;font-size:.85rem;color:#78350f;font-weight:600;">Προβολή ${mayorCurrentIdx + 1} από ${pendingList.length}</span>
        </div>
        <div style="display:flex;gap:6px;">
          ${pendingList.length > 1 ? `<button type="button" class="btn-ed btn-sm" onclick="mayorStepCard(-1)">◀ Προηγούμενη</button>` : ''}
          ${pendingList.length > 1 ? `<button type="button" class="btn-ed btn-sm" onclick="mayorStepCard(1)">Επόμενη Εκκρεμότητα ▶</button>` : ''}
        </div>
      </div>

      <div class="mayor-split cloud-in" id="mayorFocusSplit">
        <div class="m-focus-card" style="${overlaps.length ? 'border-top-color:#dc2626;' : 'border-top-color:#15803d;'}">
          <div>
            ${conflictBanner}
            <div style="font-size:1.15rem;font-weight:700;color:var(--p);margin-bottom:4px;">
              ${b.applicant} ${b.seriesId ? '<span class="tag-yr">ΕΤΗΣΙΑ ΠΑΡΑΧΩΡΗΣΗ</span>' : ''}
            </div>

            <div class="m-info-grid">
              <div class="m-info-box full">
                <small>Σχολείο / Δημοτικό Κτήριο</small>
                <span>${bld.name} (${bld.area})</span>
              </div>
              <div class="m-info-box full">
                <small>Διεύθυνση Κτηρίου / Σχολείου</small>
                <span>${bld.address || '-'}</span>
              </div>
              <div class="m-info-box full">
                <small>Ημερομηνία & Διάστημα Παραχώρησης</small>
                <span>${durationText}</span>
              </div>
              <div class="m-info-box full">
                <small>Λόγος / Σκοπός Εκδήλωσης</small>
                <span>${b.purpose}</span>
              </div>
              <div class="m-info-box">
                <small>Καταχωρήθηκε από Χρήστη</small>
                <span>${b.createdBy || '-'} (${b.uName || '-'})</span>
              </div>
              <div class="m-info-box">
                <small>Πρωτόκολλο / ΑΔΑ</small>
                <span>${b.protocol || '-'}</span>
              </div>
              <div class="m-info-box full">
                <small>Παρατηρήσεις / Τηλέφωνο Επικοινωνίας</small>
                <span>${b.notes || 'Δεν έχουν καταχωρηθεί επιπλέον παρατηρήσεις.'}</span>
              </div>
            </div>

            ${assignHtml}
          </div>

          <div class="m-focus-actions">
            <button type="button" class="btn-ok" onclick="openDecisionModal(${b.id},'ΕΓΚΕΚΡΙΜΕΝΗ')">✔ ΕΓΚΡΙΣΗ ΠΑΡΑΧΩΡΗΣΗΣ</button>
            <button type="button" class="btn-del" onclick="openDecisionModal(${b.id},'ΑΠΟΡΡΙΦΘΕΙΣΑ')">✖ ΑΠΟΡΡΙΨΗ</button>
          </div>
        </div>

        <div class="m-side-chat">
          <div>
            <h3>💬 Συζήτηση & Παρατηρήσεις Αιτήματος (${comments.length})</h3>
            <div class="m-thread-scroll" id="mayorSideThreadList">${threadHtml}</div>
          </div>
          <form onsubmit="sendMayorInlineComment(event, ${b.id})" class="chat-form">
            <input type="text" id="mayorSideInput" placeholder="Γράψτε σχόλιο ή οδηγία προς το τμήμα..." required />
            <button type="submit" class="btn-p" style="background:#6b21a8;">ΑΠΟΣΤΟΛΗ</button>
          </form>
        </div>
      </div>
    `;

    const sideScroll = document.getElementById('mayorSideThreadList');
    if (sideScroll) sideScroll.scrollTop = sideScroll.scrollHeight;
    return;
  }

  document.getElementById('stTot').textContent = bookings.length;
  document.getElementById('stPen').textContent = bookings.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ').length;
  document.getElementById('stApp').textContent = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ').length;
  document.getElementById('stRej').textContent = bookings.filter(b => b.status === 'ΑΠΟΡΡΙΦΘΕΙΣΑ').length;

  const q = document.getElementById('srchIn').value.toLowerCase(), fb = document.getElementById('fltBld').value, fs = document.getElementById('fltSt').value;
  const list = bookings.filter(b => (!fb || b.buildingId === fb) && (!fs || b.status === fs) && (!q || b.applicant.toLowerCase().includes(q) || b.purpose.toLowerCase().includes(q)));
  document.getElementById('bkTbl').innerHTML = list.length ? list.map(b => {
    const cls = b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? 'st-ok' : b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? 'st-p' : 'st-no';
    const yrTag = b.seriesId ? '<span class="tag-yr" title="Ετήσια εβδομαδιαία παραχώρηση">ΕΤΗΣΙΑ</span>' : '';
    const overlaps = getOverlapsForBooking(b);
    const cfTag = overlaps.length ? `<span class="tag-cf" title="Συμπίπτει με: ${overlaps.map(o => o.applicant).join(', ')}">⚠️ ΕΠΙΚΑΛΥΨΗ</span>` : '';
    const repName = b.assignedDeputyName || deputyNameByUsername(b.assignedDeputy);
    const repTag = repName ? `<br><span class="tag-rep">👤 Ανάθεση: ${repName}</span>` : '';
    const cCount = Array.isArray(b.comments) ? b.comments.length : 0;
    const hCount = Array.isArray(b.editHistory) ? b.editHistory.length : 0;

    const histBtn = (hCount > 0 || b.decisionLog)
      ? `<br><button type="button" class="btn-hist btn-sm" onclick="openHistoryModal(${b.id})" title="Πατήστε για να δείτε ποιος έκανε αλλαγές και τι άλλαξε">📝 Ιστορικό (${hCount || 1})</button>`
      : '';
    const decHtml = b.decisionLog
      ? `<div style="font-size:.71rem;color:#475569;margin-top:4px;background:#f8fafc;padding:4px 6px;border-radius:4px;border-left:2px solid #94a3b8;">${b.decisionLog}</div>`
      : '';

    const chatBtn = `<button class="btn-chat btn-sm" onclick="openBkThread(${b.id})">Συζήτηση (${cCount})</button> `;
    const editBtn = canEditBooking(b) ? `<button class="btn-ed btn-sm" onclick="openEditBkModal(${b.id})">Επεξ.</button> ` : '';

    let act = isAdm()
      ? `${chatBtn}${editBtn}${b.status !== 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `<button class="btn-ok btn-sm" onclick="openDecisionModal(${b.id},'ΕΓΚΕΚΡΙΜΕΝΗ')">✔</button> ` : ''}${b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' ? `<button class="btn-del btn-sm" onclick="openDecisionModal(${b.id},'ΑΠΟΡΡΙΦΘΕΙΣΑ')">✖</button> ` : ''}<button class="btn-del btn-sm" onclick="delBk(${b.id})">Διαγρ.</button>`
      : `${chatBtn}${editBtn}${b.uName === curUser.username && b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? `<button class="btn-del btn-sm" onclick="delBk(${b.id})">Ακύρωση</button>` : ''}`;
    return `<tr><td><b>${b.date.split('-').reverse().join('/')}</b>${yrTag}${cfTag}<br><small>${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}</small></td><td>${bNameById(b.buildingId)}</td><td><b>${b.applicant}</b><br><small>${b.purpose}</small>${repTag}</td><td><span class="badge ${cls}">${b.status}</span>${histBtn}${decHtml}</td><td><small>${b.createdBy || '-'}</small></td><td>${act}</td></tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b">Δεν υπάρχουν καταχωρήσεις.</td></tr>';
}

/* --- ΗΜΕΡΟΛΟΓΙΟ ΚΤΗΡΙΟΥ --- */
function chMonth(d) { calDate.setMonth(calDate.getMonth() + d); renderCal(); }

function showTooltip(e, id) {
  const ev = bookings.find(b => b.id === id);
  if (!ev) return;
  const tt = document.getElementById('eventTooltip');
  const stColor = ev.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? '#15803d' : '#b45309';
  const lastComment = (Array.isArray(ev.comments) && ev.comments.length) ? ev.comments[ev.comments.length - 1] : null;
  const overlaps = getOverlapsForBooking(ev);
  const repName = ev.assignedDeputyName || deputyNameByUsername(ev.assignedDeputy);

  tt.innerHTML = `
    <div class="tt-title">${ev.applicant} ${ev.seriesId ? '<span class="tag-yr">ΕΤΗΣΙΑ</span>' : ''}</div>
    <div class="tt-row"><strong>ΚΤΗΡΙΟ:</strong> ${bNameById(ev.buildingId)}</div>
    ${repName ? `<div class="tt-row" style="color:#581c87;font-weight:700;"><strong>👤 ΕΚΠΡΟΣΩΠΗΣΗ:</strong> ${repName}</div>` : ''}
    ${overlaps.length ? `<div style="background:#fef2f2;border:1px solid #fca5a5;color:#b91c1c;padding:5px 7px;border-radius:6px;margin:5px 0;font-weight:700;font-size:.76rem;">⚠️ ΣΥΜΠΙΠΤΕΙ ΜΕ: ${overlaps.map(o => `${o.applicant} (${formatTime24(o.startTime)}-${formatTime24(o.endTime)})`).join(', ')}</div>` : ''}
    <div class="tt-row"><strong>ΕΚΔΗΛΩΣΗ:</strong> ${ev.purpose}</div>
    <div class="tt-row"><strong>ΩΡΑΡΙΟ:</strong> ${formatTime24(ev.startTime)} - ${formatTime24(ev.endTime)}</div>
    <div class="tt-row"><strong>ΚΑΤΑΣΤΑΣΗ:</strong> <span style="color:${stColor};font-weight:700">${ev.status}</span></div>
    <div class="tt-row"><strong>ΠΡΩΤΟΚΟΛΛΟ:</strong> ${ev.protocol || '-'}</div>
    ${ev.notes ? `<div class="tt-row"><strong>ΣΗΜΕΙΩΣΕΙΣ:</strong> ${ev.notes}</div>` : ''}
    ${ev.decisionLog ? `<div class="tt-row" style="background:#f0fdf4;padding:4px 6px;border-radius:4px;margin-top:5px;"><strong>ΙΣΤΟΡΙΚΟ:</strong> ${ev.decisionLog}</div>` : ''}
    ${!ev.decisionLog && lastComment ? `<div class="tt-row" style="background:#f8fafc;padding:4px 6px;border-radius:4px;margin-top:5px;"><strong>ΤΕΛΕΥΤΑΙΑ ΕΞΕΛΙΞΗ:</strong> ${lastComment.text} <em>(${lastComment.sender})</em></div>` : ''}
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
  const bid = document.getElementById('calBld').value || 'ALL';
  const isAll = bid === 'ALL';
  const b = isAll ? null : buildings.find(x => x.id === bid);

  if (isAll) {
    document.getElementById('calInfo').innerHTML = `
      <div><strong>ΠΡΟΒΟΛΗ</strong>Όλα τα Δημοτικά Κτήρια (${buildings.length})</div>
      <div><strong>ΚΑΛΥΨΗ</strong>Δάφνη & Υμηττός</div>
      <div><strong>ΣΥΝΟΛΟ ΕΝΕΡΓΩΝ ΚΡΑΤΗΣΕΩΝ</strong>${bookings.filter(x => x.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ').length}</div>
    `;
  } else if (b) {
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
    const dayEvs = bookings.filter(x => (isAll || x.buildingId === bid) && x.date === ds && x.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ');
    const evs = dayEvs.map(ev => {
      const hasConflict = dayEvs.some(other => other.id !== ev.id && other.buildingId === ev.buildingId && ev.startTime < other.endTime && ev.endTime > other.startTime);
      const bangHtml = hasConflict ? '<span class="cal-bang" title="Σύμπτωση ωραρίου!">!</span>' : '';
      const cls = `${ev.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? 'pend' : ''} ${hasConflict ? 'conflict' : ''}`;
      return `<div class="cal-ev ${cls}" onclick="openBkThread(${ev.id})" onmouseenter="showTooltip(event, ${ev.id})" onmousemove="moveTooltip(event)" onmouseleave="hideTooltip()">${bangHtml}${formatTime24(ev.startTime)} ${ev.applicant}</div>`;
    }).join('');
    const cntBadge = dayEvs.length > 1 ? `<span class="cal-day-cnt">${dayEvs.length}</span>` : '';
    h += `<div class="cal-c ${ds === tod ? 'tod' : ''}"><div class="cal-day-hd"><b>${d}</b>${cntBadge}</div><div class="cal-ev-list">${evs}</div></div>`;
  }
  const totalCells = off + dim;
  const remCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  h += '<div class="cal-c emp"></div>'.repeat(remCells);
  document.getElementById('calGrid').innerHTML = h;
}

function exportCSV() {
  if (!bookings.length) return alert('Δεν υπάρχουν δεδομένα.');
  const rows = [['Ημερομηνία','Έναρξη','Λήξη','Κτήριο','Φορέας','Σκοπός','Διάρκεια','Κατάσταση','Ανάθεση Αντιδημάρχου','Ιστορικό Απόφασης / Αλλαγών'].join(';'), ...bookings.map(b => [b.date, formatTime24(b.startTime), formatTime24(b.endTime), bNameById(b.buildingId), b.applicant, b.purpose, b.seriesId ? 'ΕΤΗΣΙΑ' : 'ΜΕΜΟΝΩΜΕΝΗ', b.status, b.assignedDeputyName || '-', b.decisionLog || '-'].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'))];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' })); a.download = 'parachoriseis.csv'; a.click();
}

if (curUser && curUser.username) startApp();
