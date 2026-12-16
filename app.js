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
let pendingApptApprovalId = null;
let pendingOverlapCallback = null;
let cloudConnected = false;
let mayorCurrentIdx = 0;

try {
  const s = sessionStorage.getItem(K_S);
  if (s) curUser = JSON.parse(s);
} catch (e) {}

const isSuperAdmin = () => curUser && String(curUser.username).trim().toLowerCase() === 'admin';
const isMayorProgramManager = () => curUser && curUser.role === 'Διαχειριστής' && !isSuperAdmin();
const isMayor = () => curUser && curUser.role === 'Δήμαρχος';
const isDeputyMayor = () => curUser && curUser.role === 'Αντιδήμαρχος';
const isSchoolCommittee = () => curUser && curUser.role === 'Σχολικές Επιτροπές';

const canManageBuildingsAndAllBookings = () => isSuperAdmin();
const canApproveBookings = () => isSuperAdmin() || isMayor();
const canAccessMayorScheduleTab = () => isSuperAdmin() || isMayorProgramManager() || isMayor();
const canCreateOrEditMayorAppts = () => isSuperAdmin() || isMayorProgramManager();
const canAccessBookingsAndCalTabs = () => !isMayorProgramManager();

function canEditBooking(b) {
  if (!curUser || !b) return false;
  if (isSuperAdmin()) return true;
  if ((isDeputyMayor() || isSchoolCommittee()) && b.uName === curUser.username && b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ') return true;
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

function greekDayName(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const days = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
  return days[new Date(y, m - 1, d).getDay()];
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
  ['bkStart', 'bkEnd', 'edBkStart', 'edBkEnd', 'apptDecStart', 'apptDecEnd'].forEach(id => {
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
  if (!canApproveBookings()) return;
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
  if (!canAccessMayorScheduleTab()) return;
  const depName = deputyNameByUsername(deputyUsername);
  await db.collection('mayor_appointments').doc(String(apptId)).update({
    assignedDeputy: deputyUsername || '',
    assignedDeputyName: depName || ''
  });
}

/* --- ΣΥΝΔΕΣΗ ΧΡΗΣΤΗ (LOGIN) --- */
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
        found = { ...docSnap.data(), _docId: docSnap.id };
      } else {
        const qSnap = await db.collection('users').where('username', '==', u).get();
        if (!qSnap.empty) {
          found = { ...qSnap.docs[0].data(), _docId: qSnap.docs[0].id };
        }
      }
    }

    if (!found && u === 'admin') {
      await db.collection('users').doc('admin').set(DEF_U[0]);
      found = { ...DEF_U[0], _docId: 'admin' };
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
    console.error('Login Error:', ex);
    const defFallback = DEF_U.find(x => x.username === u && x.password === p);
    if (defFallback) {
      curUser = defFallback;
      sessionStorage.setItem(K_S, JSON.stringify(defFallback));
      startApp();
      return;
    }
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
  document.getElementById('btnTabBld').style.display = canManageBuildingsAndAllBookings() ? 'inline-block' : 'none';
  document.getElementById('btnTabMayorCal').style.display = canAccessMayorScheduleTab() ? 'inline-block' : 'none';
  document.getElementById('btnTabBook').style.display = canAccessBookingsAndCalTabs() ? 'inline-block' : 'none';
  document.getElementById('btnTabCal').style.display = (canAccessBookingsAndCalTabs() && !isMayor()) ? 'inline-block' : 'none';
  document.getElementById('btnExportCsv').style.display = canAccessBookingsAndCalTabs() ? 'inline-block' : 'none';

  // Φόρμα δημιουργίας νέων ραντεβού: ορατή ΜΟΝΟ σε admin & Διαχειριστή (όχι στον Δήμαρχο)
  if (canCreateOrEditMayorAppts()) {
    document.getElementById('mayorApptFormCard').style.display = 'block';
    document.getElementById('mayorApptGrid').className = 'grid-2';
    document.getElementById('btnPrintMayorSheet').style.display = 'inline-block';
    document.getElementById('fltApptType').value = 'ALL';
  } else if (isMayor()) {
    document.getElementById('mayorApptFormCard').style.display = 'none';
    document.getElementById('mayorApptGrid').className = 'grid-1';
    document.getElementById('btnPrintMayorSheet').style.display = 'inline-block';
    document.getElementById('fltApptType').value = 'PEND_ONLY';
  }

  if (isMayor()) {
    document.getElementById('btnTabBook').textContent = 'ΠΡΟΣ ΕΓΚΡΙΣΗ (ΔΗΜΑΡΧΟΣ)';
    document.getElementById('bookFormCard').style.display = 'none';
    document.getElementById('bookLayoutGrid').className = 'grid-1';
    document.getElementById('registryTitle').textContent = 'ΕΚΚΡΕΜΗ ΑΙΤΗΜΑΤΑ ΠΡΟΣ ΕΓΚΡΙΣΗ';
    document.getElementById('mayorViewWrap').style.display = 'block';
    document.getElementById('standardRegistryWrap').style.display = 'none';
    document.getElementById('myStatsCard').style.display = 'none';
  } else if (canAccessBookingsAndCalTabs()) {
    document.getElementById('btnTabBook').textContent = 'ΑΙΤΗΜΑΤΑ & ΜΗΤΡΩΟ';
    document.getElementById('bookFormCard').style.display = 'block';
    document.getElementById('bookLayoutGrid').className = 'grid-2';
    document.getElementById('registryTitle').textContent = 'ΜΗΤΡΩΟ ΑΙΤΗΜΑΤΩΝ & ΠΑΡΑΧΩΡΗΣΕΩΝ';
    document.getElementById('mayorViewWrap').style.display = 'none';
    document.getElementById('standardRegistryWrap').style.display = 'block';
    document.getElementById('myStatsCard').style.display = 'block';
    document.getElementById('bFormTitle').textContent = isSuperAdmin() ? 'ΝΕΑ ΚΑΤΑΧΩΡΗΣΗ / ΕΓΚΡΙΣΗ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ ΠΑΡΑΧΩΡΗΣΗΣ';
    document.getElementById('bkBtn').textContent = isSuperAdmin() ? 'ΚΑΤΑΧΩΡΗΣΗ ΠΑΡΑΧΩΡΗΣΗΣ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ';
    document.getElementById('stWrap').style.display = isSuperAdmin() ? 'block' : 'none';
  } else {
    document.getElementById('myStatsCard').style.display = 'none';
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

  if (isMayorProgramManager()) {
    goTab('tMayorCal', document.getElementById('btnTabMayorCal'));
  } else {
    goTab('tBook', document.getElementById('btnTabBook'));
  }
}

function goTab(id, btn) {
  if (id === 'tUsr' && !isSuperAdmin()) return;
  if (id === 'tBld' && !canManageBuildingsAndAllBookings()) return;
  if (id === 'tMayorCal' && !canAccessMayorScheduleTab()) return;
  if ((id === 'tBook' || id === 'tCal') && !canAccessBookingsAndCalTabs()) return;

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
   ΠΡΟΓΡΑΜΜΑ & ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ + ΕΓΚΡΙΣΗ ΜΕ ΟΡΙΣΜΟ ΗΜΕΡΟΜΗΝΙΑΣ & ΩΡΑΣ
   ========================================================================== */
async function saveMayorAppointment() {
  const err = document.getElementById('mApptErr');
  const ok = document.getElementById('mApptOk');
  const saveBtn = document.getElementById('saveApptBtn');
  err.style.display = 'none';
  ok.style.display = 'none';

  if (!canCreateOrEditMayorAppts()) {
    err.textContent = 'Δεν έχετε δικαίωμα καταχώρησης ραντεβού.';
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
    ok.textContent = edId ? 'Το ραντεβού ενημερώθηκε επιτυχώς!' : 'Το ραντεβού καταχωρήθηκε επιτυχώς!';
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
  if (!canCreateOrEditMayorAppts()) return;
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

/* --- MODAL ΕΓΚΡΙΣΗΣ ΡΑΝΤΕΒΟΥ ΜΕ ΟΡΙΣΜΟ ΗΜΕΡΟΜΗΝΙΑΣ & ΩΡΑΣ (ΓΙΑ ΔΗΜΑΡΧΟ & ADMIN) --- */
function openApptApprovalModal(id) {
  if (!canAccessMayorScheduleTab()) return;
  const a = mayorAppts.find(x => x.id === id);
  if (!a) return;

  populate24HourSelects();
  pendingApptApprovalId = id;

  document.getElementById('apptDecMeta').innerHTML = `
    <div><strong>Θέμα:</strong> ${a.title}</div>
    <div><strong>Πρόσωπο / Φορέας:</strong> ${a.person}</div>
    <div><strong>Τοποθεσία:</strong> ${a.location || 'Γραφείο Δημάρχου'}</div>
    ${a.notes ? `<div><strong>Σημειώσεις:</strong> ${a.notes}</div>` : ''}
  `;

  document.getElementById('apptDecDate').value = a.date || new Date().toISOString().slice(0, 10);
  document.getElementById('apptDecStart').value = a.startTime || '10:00';
  document.getElementById('apptDecEnd').value = a.endTime || '10:30';
  document.getElementById('apptDecNote').value = '';

  document.getElementById('apptDecisionModal').style.display = 'flex';
}

function closeApptDecisionModal() {
  pendingApptApprovalId = null;
  document.getElementById('apptDecisionModal').style.display = 'none';
}

async function confirmApptApproval() {
  if (!pendingApptApprovalId || !canAccessMayorScheduleTab()) return;
  const a = mayorAppts.find(x => x.id === pendingApptApprovalId);
  if (!a) return;

  const newDate = document.getElementById('apptDecDate').value;
  const newStart = document.getElementById('apptDecStart').value;
  const newEnd = document.getElementById('apptDecEnd').value;
  const extraNote = document.getElementById('apptDecNote').value.trim();

  if (!newDate) return alert('Παρακαλώ επιλέξτε Ημερομηνία για το ραντεβού.');
  if (!newStart || !newEnd) return alert('Παρακαλώ επιλέξτε Ώρα Έναρξης και Ώρα Λήξης.');
  if (newStart >= newEnd) return alert('Η ώρα λήξης πρέπει να είναι μετά την ώρα έναρξης.');

  const stamp = nowStamp();
  const approvalInfo = `Εγκρίθηκε από ${curUser.fullName} (${stamp})${extraNote ? ': ' + extraNote : ''}`;
  const updatedNotes = a.notes ? `${a.notes} | ${approvalInfo}` : approvalInfo;

  try {
    await db.collection('mayor_appointments').doc(String(a.id)).update({
      status: 'ΕΓΚΕΚΡΙΜΕΝΟ',
      date: newDate,
      startTime: newStart,
      endTime: newEnd,
      notes: updatedNotes
    });
    closeApptDecisionModal();
  } catch (ex) {
    alert('Σφάλμα έγκρισης ραντεβού: ' + ex.message);
  }
}

async function setMayorApptStatus(id, st) {
  if (!canAccessMayorScheduleTab()) return;
  if (st === 'ΕΓΚΕΚΡΙΜΕΝΟ') {
    openApptApprovalModal(id);
    return;
  }
  try {
    await db.collection('mayor_appointments').doc(String(id)).update({ status: st });
  } catch (ex) {
    alert('Σφάλμα ενημέρωσης κατάστασης: ' + ex.message);
  }
}

async function delMayorAppt(id) {
  if (!canCreateOrEditMayorAppts()) return;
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
  if (!canAccessMayorScheduleTab()) return;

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
    if (deps.length > 0) {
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
      const okBtn = item.status !== 'ΕΓΚΕΚΡΙΜΕΝΟ'
        ? `<button class="btn-ok btn-sm" title="Έγκριση & Ορισμός Ημ/νίας-Ώρας" onclick="openApptApprovalModal(${item.id})">✔ Έγκριση</button> `
        : '';
      const noBtn = item.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ'
        ? `<button class="btn-del btn-sm" title="Απόρριψη" onclick="setMayorApptStatus(${item.id},'ΑΠΟΡΡΙΦΘΗΚΕ')">✖</button> `
        : '';
      const mgrBtns = canCreateOrEditMayorAppts()
        ? `<button class="btn-ed btn-sm" title="Ορισμός ώρας / Επεξεργασία" onclick="editMayorAppt(${item.id})">Ώρα/Επεξ.</button> <button class="btn-del btn-sm" onclick="delMayorAppt(${item.id})">Διαγρ.</button>`
        : '';
      actions = `${okBtn}${noBtn}${mgrBtns}` || '-';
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

/* --- ΕΚΤΥΠΩΣΙΜΟ ΦΥΛΛΟ ΔΗΜΑΡΧΟΥ (ΧΩΡΙΣ ΤΙΚ ΣΤΑ ΕΓΚΕΚΡΙΜΕΝΑ + ΣΥΓΚΕΝΤΡΩΤΙΚΑ ΔΙΑΣΤΗΜΑΤΑ) --- */
function openPrintSheetModal() {
  document.getElementById('printSheetModal').style.display = 'flex';
}

function closePrintSheetModal() {
  document.getElementById('printSheetModal').style.display = 'none';
}

function groupApprovedEventsForPrint(evList) {
  const singles = [];
  const seriesMap = new Map();

  evList.forEach(b => {
    if (b.seriesId) {
      if (!seriesMap.has(b.seriesId)) seriesMap.set(b.seriesId, []);
      seriesMap.get(b.seriesId).push(b);
    } else {
      singles.push(b);
    }
  });

  const rows = [];

  // Μεμονωμένες εγκεκριμένες εκδηλώσεις
  singles.forEach(b => {
    rows.push({
      rawDate: b.date,
      isPending: false,
      category: 'ΕΚΔΗΛΩΣΗ ΚΤΗΡΙΟΥ (ΕΓΚΕΚΡΙΜΕΝΗ)',
      subject: `${b.purpose} (${b.applicant})`,
      personLoc: bNameById(b.buildingId),
      dateTimeDisplay: `${b.date.split('-').reverse().join('/')}<br>${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`,
      notes: '',
      rep: b.assignedDeputyName || ''
    });
  });

  // Επαναλαμβανόμενες (Ετήσιες) παραχωρήσεις -> ΜΙΑ γραμμή ως χρονικό διάστημα
  seriesMap.forEach(items => {
    items.sort((a, b) => a.date.localeCompare(b.date));
    const first = items[0];
    const last = items[items.length - 1];
    const dayName = greekDayName(first.date);
    const startFmt = first.date.split('-').reverse().join('/');
    const endFmt = last.date.split('-').reverse().join('/');
    const rangeTxt = items.length > 1
      ? `<strong>Κάθε ${dayName}</strong><br>Από ${startFmt} έως ${endFmt}<br>(${items.length} συναντήσεις) • ${formatTime24(first.startTime)} - ${formatTime24(first.endTime)}`
      : `${startFmt}<br>${formatTime24(first.startTime)} - ${formatTime24(first.endTime)}`;

    rows.push({
      rawDate: first.date,
      isPending: false,
      category: 'ΕΤΗΣΙΑ ΠΑΡΑΧΩΡΗΣΗ (ΕΓΚΕΚΡΙΜΕΝΗ)',
      subject: `${first.purpose} (${first.applicant})`,
      personLoc: bNameById(first.buildingId),
      dateTimeDisplay: rangeTxt,
      notes: '',
      rep: first.assignedDeputyName || ''
    });
  });

  return rows;
}

function generateMayorPrintSheet() {
  const scope = document.getElementById('prSheetScope').value;
  const fromD = document.getElementById('prFromDate').value;
  const toD = document.getElementById('prToDate').value;

  let approvedEvents = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ');
  if (fromD) approvedEvents = approvedEvents.filter(b => b.date >= fromD);
  if (toD) approvedEvents = approvedEvents.filter(b => b.date <= toD);

  const mapApptRow = a => {
    const dt = formatApptDateTime(a);
    const isPending = a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ';
    return {
      rawDate: a.date || '9999-12-31',
      isPending: isPending,
      category: isPending ? 'ΡΑΝΤΕΒΟΥ (ΠΡΟΣ ΕΓΚΡΙΣΗ)' : 'ΡΑΝΤΕΒΟΥ (ΕΓΚΕΚΡΙΜΕΝΟ)',
      subject: a.title,
      personLoc: `${a.person} | ${a.location || 'Γραφείο Δημάρχου'}`,
      dateTimeDisplay: `${a.date ? dt.dTxt : 'Προς ορισμό'}<br>${a.startTime ? dt.tTxt : 'Προς ορισμό'}`,
      notes: a.notes || '',
      rep: a.assignedDeputyName || ''
    };
  };

  let apptRows = [];
  if (scope === 'PENDING_ONLY') {
    apptRows = mayorAppts.filter(a => a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ').map(mapApptRow);
  } else {
    apptRows = mayorAppts.filter(a => a.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ').map(mapApptRow);
  }

  if (fromD) apptRows = apptRows.filter(r => r.rawDate === '9999-12-31' || r.rawDate >= fromD);
  if (toD) apptRows = apptRows.filter(r => r.rawDate === '9999-12-31' || r.rawDate <= toD);

  let rows = [...apptRows];
  if (scope === 'APPTS_AND_EVENTS') {
    rows = [...rows, ...groupApprovedEventsForPrint(approvedEvents)];
  }

  rows.sort((a, b) => (a.rawDate + a.subject).localeCompare(b.rawDate + b.subject));

  if (!rows.length) {
    return alert('Δεν βρέθηκαν ραντεβού ή εκδηλώσεις για τα κριτήρια που επιλέξατε.');
  }

  const periodTxt = (fromD || toD)
    ? `ΔΙΑΣΤΗΜΑ: ${fromD ? fromD.split('-').reverse().join('/') : 'Αρχή'} ΕΩΣ ${toD ? toD.split('-').reverse().join('/') : 'Σήμερα'}`
    : 'ΣΥΓΚΕΝΤΡΩΤΙΚΗ ΑΝΑΛΥΣΗ ΡΑΝΤΕΒΟΥ & ΕΚΔΗΛΩΣΕΩΝ ΔΗΜΑΡΧΟΥ';

  const trHtml = rows.map((r, idx) => {
    // ΜΟΝΟ όσα είναι "ΠΡΟΣ ΕΓΚΡΙΣΗ" έχουν κουτάκια ✔ / ✖ και κενό πεδίο ώρας.
    // Όσα είναι ήδη ΕΓΚΕΚΡΙΜΕΝΑ δεν έχουν επιλογή για θετικό ή αρνητικό τικ.
    const decisionCells = r.isPending
      ? `
        <td style="text-align:center;white-space:nowrap;font-size:14px;font-weight:bold;">
          <span style="display:inline-block;border:2px solid #000;width:18px;height:18px;vertical-align:middle;margin-right:3px;"></span> ✔
        </td>
        <td style="text-align:center;white-space:nowrap;font-size:14px;font-weight:bold;">
          <span style="display:inline-block;border:2px solid #000;width:18px;height:18px;vertical-align:middle;margin-right:3px;"></span> ✖
        </td>
        <td style="width:130px;font-size:11px;">&nbsp;</td>
      `
      : `
        <td colspan="3" style="text-align:center;font-size:11px;font-weight:bold;background:#f4f4f4;">
          ΕΓΚΕΚΡΙΜΕΝΟ (Ενημερωτικό)
        </td>
      `;

    return `
      <tr>
        <td style="text-align:center;font-weight:bold;">${idx + 1}</td>
        <td><strong>${r.subject}</strong><br><span style="font-size:10px;font-weight:bold;">[${r.category}]</span>${r.notes ? `<br><span style="font-size:11px;">Σημ.: ${r.notes}</span>` : ''}${r.rep ? `<br><span style="font-size:11px;font-weight:bold;">Εκπροσώπηση: ${r.rep}</span>` : ''}</td>
        <td>${r.personLoc}</td>
        <td style="font-size:11px;">${r.dateTimeDisplay}</td>
        ${decisionCells}
      </tr>
    `;
  }).join('');

  const printWin = window.open('', '_blank', 'width=1050,height=780');
  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="el">
    <head>
      <meta charset="UTF-8" />
      <title>ΑΝΑΛΥΣΗ & ΔΕΛΤΙΟ ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ - ΕΚΤΥΠΩΣΗ</title>
      <style>
        @page { size: A4 portrait; margin: 13mm; }
        * { box-sizing: border-box; color: #000000 !important; font-family: 'Segoe UI', Arial, sans-serif; }
        body { margin: 0; padding: 0; background: #ffffff; }
        .doc-header { border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; }
        .doc-header h1 { margin: 0; font-size: 16px; letter-spacing: 0.5px; }
        .doc-header h2 { margin: 3px 0 0; font-size: 13px; font-weight: normal; }
        .doc-meta { text-align: right; font-size: 11px; }
        .period-bar { border: 1px solid #000; padding: 6px 10px; font-size: 12px; font-weight: bold; margin-bottom: 12px; text-align: center; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #000; padding: 7px 6px; vertical-align: middle; }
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
          <h2>ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΑΝΑΛΥΣΗ ΠΡΟΓΡΑΜΜΑΤΟΣ & ΕΓΚΡΙΣΗ ΡΑΝΤΕΒΟΥ</h2>
        </div>
        <div class="doc-meta">
          ΗΜ/ΝΙΑ ΕΚΔΟΣΗΣ: <strong>${nowStamp()}</strong><br>
          ΣΥΝΟΛΟ ΕΓΓΡΑΦΩΝ: <strong>${rows.length}</strong>
        </div>
      </div>

      <div class="period-bar">${periodTxt}</div>

      <table>
        <thead>
          <tr>
            <th style="width:28px;text-align:center;">Α/Α</th>
            <th>ΘΕΜΑ / ΕΚΔΗΛΩΣΗ</th>
            <th style="width:150px;">ΠΡΟΣΩΠΟ / ΧΩΡΟΣ</th>
            <th style="width:130px;">ΗΜ/ΝΙΑ & ΔΙΑΣΤΗΜΑ</th>
            <th style="width:56px;text-align:center;">ΝΑΙ (✔)</th>
            <th style="width:56px;text-align:center;">ΟΧΙ (✖)</th>
            <th style="width:130px;">ΗΜΕΡΑ & ΩΡΑ ΔΗΜΑΡΧΟΥ</th>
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

/* --- ΧΡΗΣΤΕΣ (ΔΗΜΙΟΥΡΓΙΑ & ΟΡΙΣΤΙΚΗ ΔΙΑΓΡΑΦΗ - ΜΟΝΟ ADMIN) --- */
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
    await db.collection('users').doc(targetUn).delete();
    const qSnap = await db.collection('users').where('username', '==', un).get();
    for (const d of qSnap.docs) {
      await db.collection('users').doc(d.id).delete();
    }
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
  if (!canManageBuildingsAndAllBookings()) return;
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
  if (!canManageBuildingsAndAllBookings()) return;
  const b = buildings.find(x => x.id === id); if (!b) return;
  document.getElementById('edBldId').value = b.id; document.getElementById('bName').value = b.name; document.getElementById('bArea').value = b.area;
  document.getElementById('bAddr').value = b.address; document.getElementById('bCap').value = b.capacity === '-' ? '' : b.capacity;
  document.getElementById('bDept').value = b.department; document.getElementById('bEq').value = b.equipment === '-' ? '' : b.equipment; document.getElementById('bAct').value = b.status;
  document.getElementById('bldFormTitle').textContent = 'ΕΠΕΞΕΡΓΑΣΙΑ ΚΤΗΡΙΟΥ'; document.getElementById('canBldBtn').style.display = 'block';
}

async function delBld(id) {
  if (!canManageBuildingsAndAllBookings()) return;
  const b = buildings.find(x => x
