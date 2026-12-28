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

let users = [], buildings = [], bookings = [], mayorAppts = [], globalChat = [], privateChat = [];
let activeChatTarget = 'ALL', curUser = null, calDate = new Date(), mayorCalDate = new Date();
let mayorScheduleMode = 'list', activeThreadBkId = null, pendingDecision = null, pendingApptApprovalId = null;
let pendingOverlapCallback = null, cloudConnected = false, mayorCurrentIdx = 0, pendingParsedItems = [];

try { const s = sessionStorage.getItem(K_S); if (s) curUser = JSON.parse(s); } catch (e) {}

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
  return (isDeputyMayor() || isSchoolCommittee()) && b.uName === curUser.username && b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ';
}
const getPairKey = (u1, u2) => [String(u1).trim().toLowerCase(), String(u2).trim().toLowerCase()].sort().join('__');

function setSyncStatus(ok, msg) {
  cloudConnected = ok;
  const badge = document.getElementById('uBadge');
  if (!badge || !curUser) return;
  badge.textContent = `${ok ? '🟢' : '🔴'} ${curUser.fullName} (${curUser.role})${msg ? ' • ' + msg : ''}`;
}
function handleFirebaseError(err) { console.error(err); setSyncStatus(false, 'Σφάλμα συγχρονισμού Cloud'); }

function initFirebaseSync() {
  db.collection('users').onSnapshot(async snap => {
    setSyncStatus(true);
    if (snap.empty) { for (const u of DEF_U) await db.collection('users').doc(u.username).set(u); return; }
    users = snap.docs.map(d => ({ ...d.data(), _docId: d.id }));
    if (curUser) {
      const up = users.find(u => u.username === curUser.username);
      if (up) { curUser = up; sessionStorage.setItem(K_S, JSON.stringify(curUser)); }
      renderUsers(); renderBookings(); renderMayorSchedule(); renderChatUI();
    }
  }, handleFirebaseError);

  db.collection('buildings').onSnapshot(async snap => {
    setSyncStatus(true);
    if (snap.empty) { for (const b of DEF_B) await db.collection('buildings').doc(b.id).set(b); return; }
    buildings = snap.docs.map(d => d.data());
    if (curUser) { syncSelects(); renderBuildings(); renderBookings(); renderCal(); renderMayorSchedule(); }
  }, handleFirebaseError);

  db.collection('bookings').onSnapshot(snap => {
    setSyncStatus(true);
    bookings = snap.docs.map(d => d.data()).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
    if (curUser) { renderBookings(); renderCal(); renderProfile(); renderMayorSchedule(); if (activeThreadBkId) renderBkThreadMessages(); }
  }, handleFirebaseError);

  db.collection('mayor_appointments').onSnapshot(snap => {
    setSyncStatus(true);
    mayorAppts = snap.docs.map(d => d.data()).sort((a, b) => ((a.date || '9999-12-31') + (a.startTime || '')).localeCompare((b.date || '9999-12-31') + (b.startTime || '')));
    if (curUser) renderMayorSchedule();
  }, handleFirebaseError);

  db.collection('global_chat').orderBy('id', 'asc').onSnapshot(snap => { globalChat = snap.docs.map(d => d.data()); if (curUser) renderChatUI(); }, handleFirebaseError);
  db.collection('private_chats').orderBy('id', 'asc').onSnapshot(snap => { privateChat = snap.docs.map(d => d.data()); if (curUser) renderChatUI(); }, handleFirebaseError);
}
initFirebaseSync();

/* --- ΟΜΑΔΟΠΟΙΗΣΗ ΕΤΗΣΙΩΝ --- */
function collapseSeriesBookings(bkList) {
  const result = [], seen = new Map();
  bkList.forEach(b => {
    if (!b.seriesId) result.push({ ...b, _seriesCount: 1, _seriesItems: [b] });
    else if (!seen.has(b.seriesId)) {
      const grp = bkList.filter(x => x.seriesId === b.seriesId).sort((a, c) => a.date.localeCompare(c.date));
      const entry = { ...grp[0], _seriesCount: grp.length, _seriesFirstDate: grp[0].date, _seriesLastDate: grp[grp.length - 1].date, _seriesItems: grp };
      seen.set(b.seriesId, entry); result.push(entry);
    }
  });
  return result;
}

function getOverlapsForBooking(ev) {
  if (!ev || ev.status === 'ΑΠΟΡΡΙΦΘΕΙΣΑ') return [];
  return bookings.filter(b => b.id !== ev.id && b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' && b.buildingId === ev.buildingId && b.date === ev.date && ev.startTime < b.endTime && ev.endTime > b.startTime);
}
function showConflictModal(conflicts, onProceed) {
  pendingOverlapCallback = onProceed;
  document.getElementById('conflictListBody').innerHTML = conflicts.map(c => `<div class="cf-item"><strong>${c.applicant}</strong> (${c.status})<br>${c.purpose}<br>${c.date.split('-').reverse().join('/')} • ${formatTime24(c.startTime)}-${formatTime24(c.endTime)} • ${bNameById(c.buildingId)}</div>`).join('');
  document.getElementById('conflictModal').style.display = 'flex';
}
function closeConflictModal() { pendingOverlapCallback = null; document.getElementById('conflictModal').style.display = 'none'; }
async function proceedWithOverlap() { const cb = pendingOverlapCallback; closeConflictModal(); if (typeof cb === 'function') await cb(); }

function toggleRecurrence() {
  const isYr = document.getElementById('bkRecType').value === 'yearly';
  document.getElementById('lblStartDate').textContent = isYr ? 'ΑΠΟ ΗΜΕΡΟΜΗΝΙΑ *' : 'ΗΜΕΡΟΜΗΝΙΑ *';
  document.getElementById('endDateWrap').style.display = isYr ? 'block' : 'none';
  document.getElementById('bkEndDate').required = isYr;
  if (isYr) syncEndDateDefault(); else document.getElementById('bkEndDate').value = '';
}
function syncEndDateDefault() {
  const startVal = document.getElementById('bkDate').value, endInp = document.getElementById('bkEndDate');
  if (document.getElementById('bkRecType').value === 'yearly' && startVal && !endInp.value) {
    const [y, m, d] = startVal.split('-').map(Number), ny = new Date(y + 1, m - 1, d);
    endInp.value = `${ny.getFullYear()}-${String(ny.getMonth() + 1).padStart(2, '0')}-${String(ny.getDate()).padStart(2, '0')}`;
  }
}
function getWeeklyDates(startStr, endStr) {
  const dates = [], [sy, sm, sd] = startStr.split('-').map(Number), [ey, em, ed] = endStr.split('-').map(Number);
  let cur = new Date(sy, sm - 1, sd), end = new Date(ey, em - 1, ed);
  while (cur <= end) { dates.push(`${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`); cur.setDate(cur.getDate() + 7); }
  return dates;
}
function greekDayName(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'][new Date(y, m - 1, d).getDay()];
}
function formatTime24(t) { if (!t || !t.includes(':')) return t || ''; const [h, m] = t.split(':'); return `${String(parseInt(h, 10)).padStart(2, '0')}:${m}`; }
function buildTime24Options(lbl) {
  let opts = `<option value="">${lbl || '-- Ώρα (24ωρο) --'}</option>`;
  for (let h = 0; h < 24; h++) for (let m of ['00', '15', '30', '45']) { const v = `${String(h).padStart(2, '0')}:${m}`; opts += `<option value="${v}">${v}</option>`; }
  return opts;
}
function populate24HourSelects() {
  const r = buildTime24Options('-- Ώρα (24ωρο) --'), o = buildTime24Options('-- Προς ορισμό --');
  ['bkStart', 'bkEnd', 'edBkStart', 'edBkEnd', 'apptDecStart', 'apptDecEnd'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = r; });
  ['maStart', 'maEnd'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = o; });
}
populate24HourSelects();
function nowStamp() { const d = new Date(); return d.toLocaleDateString('el-GR', { timeZone: 'Europe/Athens' }) + ' ' + d.toLocaleTimeString('el-GR', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hour12: false }); }

const getDeputyMayors = () => users.filter(u => u.role === 'Αντιδήμαρχος');
function buildDeputyOptions(sel) { return '<option value="">-- Χωρίς Ανάθεση (Δήμαρχος) --</option>' + getDeputyMayors().map(d => `<option value="${d.username}" ${d.username === sel ? 'selected' : ''}>${d.fullName}</option>`).join(''); }
function deputyNameByUsername(un) { const u = users.find(x => x.username === un); return u ? u.fullName : (un || ''); }

async function assignDeputyToBooking(bkId, depUn) {
  if (!canApproveBookings()) return;
  const bk = bookings.find(b => b.id === bkId); if (!bk) return;
  const depName = deputyNameByUsername(depUn), targets = bk.seriesId ? bookings.filter(x => x.seriesId === bk.seriesId) : [bk], stamp = nowStamp(), batch = db.batch();
  targets.forEach(t => {
    const c = Array.isArray(t.comments) ? [...t.comments] : [];
    c.push({ id: Date.now() + Math.random(), uName: curUser.username, sender: curUser.fullName, role: curUser.role, time: stamp, text: depUn ? `Ανάθεση: ${depName}` : 'Αφαίρεση ανάθεσης' });
    batch.update(db.collection('bookings').doc(String(t.id)), { assignedDeputy: depUn || '', assignedDeputyName: depName || '', comments: c });
  });
  await batch.commit();
}
async function assignDeputyToAppt(apptId, depUn) {
  if (!canAccessMayorScheduleTab()) return;
  await db.collection('mayor_appointments').doc(String(apptId)).update({ assignedDeputy: depUn || '', assignedDeputyName: deputyNameByUsername(depUn) || '' });
}

/* --- LOGIN --- */
document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const u = document.getElementById('uIn').value.trim().toLowerCase(), p = document.getElementById('pIn').value.trim();
  const err = document.getElementById('loginErr'), btn = document.getElementById('loginBtn');
  err.style.display = 'none'; if (btn) { btn.disabled = true; btn.textContent = 'ΣΥΝΔΕΣΗ...'; }
  const finishLogin = userObj => { curUser = userObj; activeChatTarget = 'ALL'; mayorCurrentIdx = 0; sessionStorage.setItem(K_S, JSON.stringify(userObj)); startApp(); };
  try {
    let found = users.find(x => String(x.username).trim().toLowerCase() === u);
    if (!found) {
      const fetchUser = async () => {
        const ds = await db.collection('users').doc(u).get(); if (ds.exists) return { ...ds.data(), _docId: ds.id };
        const qs = await db.collection('users').where('username', '==', u).get(); if (!qs.empty) return { ...qs.docs[0].data(), _docId: qs.docs[0].id };
        return null;
      };
      const res = await Promise.race([fetchUser(), new Promise(r => setTimeout(() => r('TIMEOUT'), 4000))]);
      if (res && res !== 'TIMEOUT') found = res;
    }
    if (found) {
      if (String(found.password).trim() !== p) { err.textContent = 'Λάθος κωδικός πρόσβασης.'; err.style.display = 'block'; return; }
      finishLogin(found); return;
    }
    const defUser = DEF_U.find(x => x.username === u && x.password === p);
    if (defUser) { db.collection('users').doc(u).set(defUser).catch(() => {}); finishLogin(defUser); return; }
    err.textContent = 'Δεν βρέθηκε ο χρήστης ή λάθος κωδικός.'; err.style.display = 'block';
  } catch (ex) {
    const defFallback = DEF_U.find(x => x.username === u && x.password === p);
    if (defFallback) { finishLogin(defFallback); return; }
    err.textContent = 'Σφάλμα σύνδεσης: ' + ex.message; err.style.display = 'block';
  } finally { if (btn) { btn.disabled = false; btn.textContent = 'ΕΙΣΟΔΟΣ ΣΤΟ ΣΥΣΤΗΜΑ'; } }
});

function logout() {
  sessionStorage.removeItem(K_S); curUser = null; activeChatTarget = 'ALL'; mayorCurrentIdx = 0;
  document.getElementById('loginForm').reset(); document.getElementById('appScreen').style.display = 'none'; document.getElementById('loginScreen').style.display = 'flex';
}

function startApp() {
  document.getElementById('loginScreen').style.display = 'none'; document.getElementById('appScreen').style.display = 'block'; setSyncStatus(cloudConnected);
  document.getElementById('btnTabUsr').style.display = isSuperAdmin() ? 'inline-block' : 'none';
  document.getElementById('btnTabBld').style.display = canManageBuildingsAndAllBookings() ? 'inline-block' : 'none';
  document.getElementById('btnTabMayorCal').style.display = canAccessMayorScheduleTab() ? 'inline-block' : 'none';
  document.getElementById('btnTabBook').style.display = canAccessBookingsAndCalTabs() ? 'inline-block' : 'none';
  document.getElementById('btnTabCal').style.display = (canAccessBookingsAndCalTabs() && !isMayor()) ? 'inline-block' : 'none';
  document.getElementById('btnExportCsv').style.display = canAccessBookingsAndCalTabs() ? 'inline-block' : 'none';
  const bp = document.getElementById('btnPrintPendingBookings'); if (bp) bp.style.display = canApproveBookings() ? 'inline-block' : 'none';

  if (canCreateOrEditMayorAppts()) { document.getElementById('mayorApptFormCard').style.display = 'block'; document.getElementById('mayorApptGrid').className = 'grid-2'; document.getElementById('fltApptType').value = 'ALL'; }
  else if (isMayor()) { document.getElementById('mayorApptFormCard').style.display = 'none'; document.getElementById('mayorApptGrid').className = 'grid-1'; document.getElementById('fltApptType').value = 'PEND_ONLY'; }

  if (isMayor()) {
    document.getElementById('btnTabBook').textContent = 'ΠΡΟΣ ΕΓΚΡΙΣΗ (ΔΗΜΑΡΧΟΣ)'; document.getElementById('bookFormCard').style.display = 'none';
    document.getElementById('bookLayoutGrid').className = 'grid-1'; document.getElementById('registryTitle').textContent = 'ΕΚΚΡΕΜΗ ΑΙΤΗΜΑΤΑ ΠΡΟΣ ΕΓΚΡΙΣΗ';
    document.getElementById('mayorViewWrap').style.display = 'block'; document.getElementById('standardRegistryWrap').style.display = 'none'; document.getElementById('myStatsCard').style.display = 'none';
  } else if (canAccessBookingsAndCalTabs()) {
    document.getElementById('btnTabBook').textContent = 'ΑΙΤΗΜΑΤΑ & ΜΗΤΡΩΟ'; document.getElementById('bookFormCard').style.display = 'block';
    document.getElementById('bookLayoutGrid').className = 'grid-2'; document.getElementById('registryTitle').textContent = 'ΜΗΤΡΩΟ ΑΙΤΗΜΑΤΩΝ & ΠΑΡΑΧΩΡΗΣΕΩΝ';
    document.getElementById('mayorViewWrap').style.display = 'none'; document.getElementById('standardRegistryWrap').style.display = 'block'; document.getElementById('myStatsCard').style.display = 'block';
    document.getElementById('bFormTitle').textContent = isSuperAdmin() ? 'ΝΕΑ ΚΑΤΑΧΩΡΗΣΗ / ΕΓΚΡΙΣΗ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ ΠΑΡΑΧΩΡΗΣΗΣ';
    document.getElementById('bkBtn').textContent = isSuperAdmin() ? 'ΚΑΤΑΧΩΡΗΣΗ ΠΑΡΑΧΩΡΗΣΗΣ' : 'ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ';
    document.getElementById('stWrap').style.display = isSuperAdmin() ? 'block' : 'none';
  } else document.getElementById('myStatsCard').style.display = 'none';

  populate24HourSelects(); syncSelects(); renderBuildings(); renderBookings(); renderCal(); renderMayorSchedule(); renderProfile(); renderUsers(); renderChatUI();
  if (isMayorProgramManager()) goTab('tMayorCal', document.getElementById('btnTabMayorCal')); else goTab('tBook', document.getElementById('btnTabBook'));
}

function goTab(id, btn) {
  if ((id === 'tUsr' && !isSuperAdmin()) || (id === 'tBld' && !canManageBuildingsAndAllBookings()) || (id === 'tMayorCal' && !canAccessMayorScheduleTab()) || ((id === 'tBook' || id === 'tCal') && !canAccessBookingsAndCalTabs())) return;
  hideTooltip(); document.querySelectorAll('.tab-sec').forEach(s => s.classList.remove('active')); document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active'); if (btn) btn.classList.add('active');
  if (id === 'tCal') renderCal(); if (id === 'tMayorCal') { if (!document.getElementById('maStart').options.length) populate24HourSelects(); renderMayorSchedule(); }
  if (id === 'tProf') renderProfile(); if (id === 'tChat') { if (activeChatTarget !== 'ALL') markPrivateChatSeen(activeChatTarget); renderChatUI(); } if (id === 'tUsr') renderUsers();
}

/* --- ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ --- */
async function saveMayorAppointment() {
  const err = document.getElementById('mApptErr'), ok = document.getElementById('mApptOk'), btn = document.getElementById('saveApptBtn');
  err.style.display = ok.style.display = 'none'; if (!canCreateOrEditMayorAppts()) return;
  const title = document.getElementById('maTitle').value.trim(), person = document.getElementById('maPerson').value.trim(), s = document.getElementById('maStart').value, en = document.getElementById('maEnd').value;
  if (!title || !person) { err.textContent = 'Συμπληρώστε Θέμα και Πρόσωπο.'; err.style.display = 'block'; return; }
  if (s && en && s >= en) { err.textContent = 'Η ώρα λήξης πρέπει να είναι μετά την έναρξη.'; err.style.display = 'block'; return; }
  const edId = document.getElementById('edApptId').value, ex = edId ? mayorAppts.find(x => x.id === Number(edId)) : null, id = edId ? Number(edId) : Date.now();
  const obj = { id, title, person, location: document.getElementById('maLoc').value.trim() || 'Γραφείο Δημάρχου', date: document.getElementById('maDate').value || '', startTime: s || '', endTime: en || '', status: document.getElementById('maStat').value, notes: document.getElementById('maNotes').value.trim(), assignedDeputy: ex ? (ex.assignedDeputy || '') : '', assignedDeputyName: ex ? (ex.assignedDeputyName || '') : '', createdBy: curUser.fullName };
  btn.disabled = true; btn.textContent = 'ΑΠΟΘΗΚΕΥΣΗ...';
  try {
    await db.collection('mayor_appointments').doc(String(id)).set(obj);
    const i = mayorAppts.findIndex(x => x.id === id); if (i >= 0) mayorAppts[i] = obj; else mayorAppts.push(obj);
    renderMayorSchedule(); resetApptForm(); ok.textContent = edId ? 'Ενημερώθηκε!' : 'Καταχωρήθηκε!'; ok.style.display = 'block'; setTimeout(() => ok.style.display = 'none', 3000);
  } catch (e) { err.textContent = 'Σφάλμα: ' + e.message; err.style.display = 'block'; } finally { btn.disabled = false; btn.textContent = 'ΑΠΟΘΗΚΕΥΣΗ ΡΑΝΤΕΒΟΥ'; }
}
function formatApptDateTime(a) {
  const dTxt = a.date ? a.date.split('-').reverse().join('/') : 'Προς ορισμό ημ/νίας';
  let tTxt = 'Προς ορισμό ώρας'; if (a.startTime && a.endTime) tTxt = `${formatTime24(a.startTime)} - ${formatTime24(a.endTime)}`; else if (a.startTime) tTxt = `Από ${formatTime24(a.startTime)}`;
  return { dTxt, tTxt };
}
function editMayorAppt(id) {
  if (!canCreateOrEditMayorAppts()) return; populate24HourSelects();
  const a = mayorAppts.find(x => x.id === id); if (!a) return;
  document.getElementById('edApptId').value = a.id; document.getElementById('maTitle').value = a.title; document.getElementById('maPerson').value = a.person;
  document.getElementById('maLoc').value = a.location || ''; document.getElementById('maDate').value = a.date || ''; document.getElementById('maStart').value = a.startTime || '';
  document.getElementById('maEnd').value = a.endTime || ''; document.getElementById('maStat').value = a.status; document.getElementById('maNotes').value = a.notes || '';
  document.getElementById('mApptFormTitle').textContent = 'ΟΡΙΣΜΟΣ ΩΡΑΣ / ΕΠΕΞΕΡΓΑΣΙΑ'; document.getElementById('canApptBtn').style.display = 'block';
}
function resetApptForm() {
  ['edApptId', 'maTitle', 'maPerson', 'maDate', 'maStart', 'maEnd', 'maNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('maLoc').value = 'Γραφείο Δημάρχου'; document.getElementById('maStat').value = 'ΠΡΟΣ ΕΓΚΡΙΣΗ';
  document.getElementById('mApptFormTitle').textContent = 'ΠΡΟΣΘΗΚΗ ΡΑΝΤΕΒΟΥ / ΥΠΟΧΡΕΩΣΗΣ ΔΗΜΑΡΧΟΥ'; document.getElementById('canApptBtn').style.display = 'none';
}
function openApptApprovalModal(id) {
  if (!canAccessMayorScheduleTab()) return; const a = mayorAppts.find(x => x.id === id); if (!a) return;
  populate24HourSelects(); pendingApptApprovalId = id;
  document.getElementById('apptDecMeta').innerHTML = `<strong>${a.title}</strong> — ${a.person}`;
  document.getElementById('apptDecDate').value = a.date || new Date().toISOString().slice(0, 10);
  document.getElementById('apptDecStart').value = a.startTime || '10:00'; document.getElementById('apptDecEnd').value = a.endTime || '10:30';
  document.getElementById('apptDecNote').value = ''; document.getElementById('apptDecisionModal').style.display = 'flex';
}
function closeApptDecisionModal() { pendingApptApprovalId = null; document.getElementById('apptDecisionModal').style.display = 'none'; }
async function confirmApptApproval() {
  if (!pendingApptApprovalId || !canAccessMayorScheduleTab()) return; const a = mayorAppts.find(x => x.id === pendingApptApprovalId); if (!a) return;
  const newDate = document.getElementById('apptDecDate').value, newStart = document.getElementById('apptDecStart').value, newEnd = document.getElementById('apptDecEnd').value;
  if (!newDate || !newStart || !newEnd || newStart >= newEnd) return alert('Ελέγξτε ημερομηνία και ώρες.');
  const note = document.getElementById('apptDecNote').value.trim(), info = `Εγκρίθηκε από ${curUser.fullName} (${nowStamp()})${note ? ': ' + note : ''}`;
  await db.collection('mayor_appointments').doc(String(a.id)).update({ status: 'ΕΓΚΕΚΡΙΜΕΝΟ', date: newDate, startTime: newStart, endTime: newEnd, notes: a.notes ? `${a.notes} | ${info}` : info });
  closeApptDecisionModal();
}
async function setMayorApptStatus(id, st) { if (!canAccessMayorScheduleTab()) return; if (st === 'ΕΓΚΕΚΡΙΜΕΝΟ') { openApptApprovalModal(id); return; } await db.collection('mayor_appointments').doc(String(id)).update({ status: st }); }
async function delMayorAppt(id) { if (!canCreateOrEditMayorAppts() || !confirm('Διαγραφή ραντεβού;')) return; await db.collection('mayor_appointments').doc(String(id)).delete(); }
function switchMayorCalMode(mode) {
  mayorScheduleMode = mode; document.getElementById('mayorListWrap').style.display = mode === 'list' ? 'block' : 'none'; document.getElementById('mayorCalWrap').style.display = mode === 'cal' ? 'block' : 'none';
  document.getElementById('btnViewMList').style.background = mode === 'list' ? 'var(--p)' : '#e0f2fe'; document.getElementById('btnViewMList').style.color = mode === 'list' ? '#fff' : '#0369a1';
  document.getElementById('btnViewMCal').style.background = mode === 'cal' ? 'var(--p)' : '#e0f2fe'; document.getElementById('btnViewMCal').style.color = mode === 'cal' ? '#fff' : '#0369a1';
  renderMayorSchedule();
}
function chMayorMonth(d) { mayorCalDate.setMonth(mayorCalDate.getMonth() + d); renderMayorSchedule(); }

function renderMayorSchedule() {
  if (!canAccessMayorScheduleTab()) return;
  const approvedEvents = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ'), collapsedApprovedEvents = collapseSeriesBookings(approvedEvents);
  document.getElementById('maStPend').textContent = mayorAppts.filter(a => a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ').length;
  document.getElementById('maStAppr').textContent = mayorAppts.filter(a => a.status === 'ΕΓΚΕΚΡΙΜΕΝΟ').length;
  document.getElementById('maStEvs').textContent = collapsedApprovedEvents.length;

  const unifiedList = [
    ...mayorAppts.map(a => { const dt = formatApptDateTime(a); return { kind: 'APPT', id: a.id, date: a.date || '', startTime: a.startTime || '', dTxt: dt.dTxt, tTxt: dt.tTxt, isSeries: false, title: a.title, subtitle: a.person + (a.notes ? ' • ' + a.notes : ''), location: a.location || 'Γραφείο Δημάρχου', status: a.status, assignedDeputy: a.assignedDeputy || '', assignedDeputyName: a.assignedDeputyName || deputyNameByUsername(a.assignedDeputy) }; }),
    ...collapsedApprovedEvents.map(b => {
      const isSer = b._seriesCount > 1;
      return { kind: 'EVENT', id: b.id, date: b.date, startTime: b.startTime, dTxt: isSer ? `Κάθε ${greekDayName(b._seriesFirstDate)} (${b._seriesCount} ημ.)` : b.date.split('-').reverse().join('/'), tTxt: isSer ? `Από ${b._seriesFirstDate.split('-').reverse().join('/')} έως ${b._seriesLastDate.split('-').reverse().join('/')} • ${formatTime24(b.startTime)}-${formatTime24(b.endTime)}` : `${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`, isSeries: isSer, seriesCount: b._seriesCount, title: `${b.purpose} (${b.applicant})`, subtitle: isSer ? 'Ετήσια Εκδήλωση Δημοτικού Κτηρίου' : 'Εκδήλωση Δημοτικού Κτηρίου', location: bNameById(b.buildingId), status: 'ΕΚΔΗΛΩΣΗ ΚΤΗΡΙΟΥ', assignedDeputy: b.assignedDeputy || '', assignedDeputyName: b.assignedDeputyName || deputyNameByUsername(b.assignedDeputy) };
    })
  ].sort((x, y) => ((x.date || '9999-12-31') + x.startTime).localeCompare((y.date || '9999-12-31') + y.startTime));

  const flt = document.getElementById('fltApptType').value;
  const filtered = unifiedList.filter(it => flt === 'APPT_ONLY' ? it.kind === 'APPT' : flt === 'PEND_ONLY' ? (it.kind === 'APPT' && it.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ') : flt === 'EV_ONLY' ? it.kind === 'EVENT' : true);
  const deps = getDeputyMayors();

  document.getElementById('mayorScheduleTbl').innerHTML = filtered.length ? filtered.map(it => {
    const isAppt = it.kind === 'APPT', typeTag = isAppt ? '<span class="tag-ap">ΡΑΝΤΕΒΟΥ</span>' : (it.isSeries ? `<span class="tag-ev">ΕΤΗΣΙΑ (${it.seriesCount} ημ.)</span>` : '<span class="tag-ev">ΕΚΔΗΛΩΣΗ</span>');
    const stBadge = !isAppt ? '<span class="badge st-ok">ΕΚΔΗΛΩΣΗ</span>' : it.status === 'ΕΓΚΕΚΡΙΜΕΝΟ' ? '<span class="badge" style="background:#f3e8ff;color:#6b21a8;">ΕΓΚΕΚΡΙΜΕΝΟ</span>' : it.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ' ? '<span class="badge st-p">ΠΡΟΣ ΕΓΚΡΙΣΗ</span>' : '<span class="badge st-no">ΔΕΝ ΕΓΚΡΙΘΗΚΕ</span>';
    const repTag = it.assignedDeputyName ? `<br><span class="tag-rep">👤 ${it.assignedDeputyName}</span>` : '';
    const assignCtrl = deps.length > 0 ? `<div style="margin-top:5px;"><select style="font-size:.74rem;padding:4px 6px;max-width:210px;" onchange="${isAppt ? 'assignDeputyToAppt' : 'assignDeputyToBooking'}(${it.id}, this.value)">${buildDeputyOptions(it.assignedDeputy)}</select></div>` : '';
    let act = '-';
    if (isAppt) {
      act = `${it.status !== 'ΕΓΚΕΚΡΙΜΕΝΟ' ? `<button class="btn-ok btn-sm" onclick="openApptApprovalModal(${it.id})">✔ Έγκριση</button> ` : ''}${it.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ' ? `<button class="btn-del btn-sm" onclick="setMayorApptStatus(${it.id},'ΑΠΟΡΡΙΦΘΗΚΕ')">✖</button> ` : ''}${canCreateOrEditMayorAppts() ? `<button class="btn-ed btn-sm" onclick="editMayorAppt(${it.id})">Ώρα/Επεξ.</button> <button class="btn-del btn-sm" onclick="delMayorAppt(${it.id})">Διαγρ.</button>` : ''}` || '-';
    }
    return `<tr><td><b>${it.dTxt}</b><br><small style="color:${it.startTime ? '#334155' : '#b45309'};font-weight:600;">${it.tTxt}</small></td><td>${typeTag}</td><td><b>${it.title}</b><br><small style="color:#475569">${it.subtitle}</small></td><td><small>${it.location}</small></td><td>${stBadge}${repTag}${assignCtrl}</td><td style="white-space:nowrap;">${act}</td></tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;">Δεν υπάρχουν καταχωρήσεις.</td></tr>';

  const calItemsAll = [
    ...mayorAppts.map(a => { const dt = formatApptDateTime(a); return { kind: 'APPT', date: a.date || '', startTime: a.startTime || '', tTxt: dt.tTxt, title: a.title, status: a.status }; }),
    ...approvedEvents.map(b => ({ kind: 'EVENT', date: b.date, startTime: b.startTime, tTxt: `${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`, title: `${b.purpose} (${b.applicant})`, status: 'ΕΓΚΕΚΡΙΜΕΝΗ' }))
  ];
  const y = mayorCalDate.getFullYear(), m = mayorCalDate.getMonth(), mn = ['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
  document.getElementById('mCalLbl').textContent = mn[m] + ' ' + y;
  const fd = new Date(y, m, 1).getDay(), off = fd === 0 ? 6 : fd - 1, dim = new Date(y, m + 1, 0).getDate(), tod = new Date().toISOString().slice(0, 10);
  let h = ['ΔΕΥ','ΤΡΙ','ΤΕΤ','ΠΕΜ','ΠΑΡ','ΣΑΒ','ΚΥΡ'].map(d => `<div class="cal-dn">${d}</div>`).join('') + '<div class="cal-c emp"></div>'.repeat(off);
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayItems = calItemsAll.filter(x => x.date === ds && x.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ');
    const evs = dayItems.map(it => `<div class="cal-ev ${it.kind === 'EVENT' ? '' : (it.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ' ? 'pend' : 'appt')}" title="${(it.tTxt + ' | ' + it.title).replace(/"/g, '&quot;')}">${it.startTime ? formatTime24(it.startTime) + ' ' : ''}${it.title}</div>`).join('');
    h += `<div class="cal-c ${ds === tod ? 'tod' : ''}"><div class="cal-day-hd"><b>${d}</b>${dayItems.length > 1 ? `<span class="cal-day-cnt">${dayItems.length}</span>` : ''}</div><div class="cal-ev-list">${evs}</div></div>`;
  }
  const rem = (off + dim) % 7 === 0 ? 0 : 7 - ((off + dim) % 7);
  document.getElementById('mCalGrid').innerHTML = h + '<div class="cal-c emp"></div>'.repeat(rem);
}

/* --- ΕΚΤΥΠΩΣΗ Α4 --- */
function openPrintSheetModal(defaultScope) { if (defaultScope) { const sel = document.getElementById('prSheetScope'); if (sel) sel.value = defaultScope; } document.getElementById('printSheetModal').style.display = 'flex'; }
function closePrintSheetModal() { document.getElementById('printSheetModal').style.display = 'none'; }
function groupBookingsForPrint(bkList, isPendingGroup) {
  return collapseSeriesBookings(bkList).map(b => {
    const isSer = b._seriesCount > 1, sFmt = (b._seriesFirstDate || b.date).split('-').reverse().join('/'), eFmt = (b._seriesLastDate || b.date).split('-').reverse().join('/');
    return {
      rawDate: b.date, isPending: isPendingGroup,
      category: isPendingGroup ? (isSer ? 'ΕΤΗΣΙΑ ΠΑΡΑΧΩΡΗΣΗ (ΠΡΟΣ ΕΓΚΡΙΣΗ)' : 'ΠΑΡΑΧΩΡΗΣΗ ΚΤΗΡΙΟΥ (ΠΡΟΣ ΕΓΚΡΙΣΗ)') : (isSer ? 'ΕΤΗΣΙΑ ΠΑΡΑΧΩΡΗΣΗ (ΕΓΚΕΚΡΙΜΕΝΗ)' : 'ΠΑΡΑΧΩΡΗΣΗ ΚΤΗΡΙΟΥ (ΕΓΚΕΚΡΙΜΕΝΗ)'),
      subject: `${b.purpose} (${b.applicant})`, personLoc: bNameById(b.buildingId),
      dateTimeDisplay: isSer ? `<strong>Από ${sFmt} έως ${eFmt}</strong><br>(${b._seriesCount} συναντήσεις) • ${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}` : `${sFmt}<br>${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}`,
      notes: b.notes || '', rep: b.assignedDeputyName || ''
    };
  });
}
function generateMayorPrintSheet() {
  const scope = document.getElementById('prSheetScope').value, fromD = document.getElementById('prFromDate').value, toD = document.getElementById('prToDate').value;
  let pendingBks = bookings.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ'), approvedBks = bookings.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ');
  if (fromD) { pendingBks = pendingBks.filter(b => b.date >= fromD); approvedBks = approvedBks.filter(b => b.date >= fromD); }
  if (toD) { pendingBks = pendingBks.filter(b => b.date <= toD); approvedBks = approvedBks.filter(b => b.date <= toD); }

  const mapApptRow = a => { const dt = formatApptDateTime(a), isPending = a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ'; return { rawDate: a.date || '9999-12-31', isPending, category: isPending ? 'ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ (ΠΡΟΣ ΕΓΚΡΙΣΗ)' : 'ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ (ΕΓΚΕΚΡΙΜΕΝΟ)', subject: a.title, personLoc: `${a.person} | ${a.location || 'Γραφείο Δημάρχου'}`, dateTimeDisplay: `${a.date ? dt.dTxt : 'Προς ορισμό'}<br>${a.startTime ? dt.tTxt : 'Προς ορισμό'}`, notes: a.notes || '', rep: a.assignedDeputyName || '' }; };
  let allAppts = mayorAppts.filter(a => a.status !== 'ΑΠΟΡΡΙΦΘΗΚΕ').map(mapApptRow), pendAppts = mayorAppts.filter(a => a.status === 'ΠΡΟΣ ΕΓΚΡΙΣΗ').map(mapApptRow);
  if (fromD) { allAppts = allAppts.filter(r => r.rawDate === '9999-12-31' || r.rawDate >= fromD); pendAppts = pendAppts.filter(r => r.rawDate === '9999-12-31' || r.rawDate >= fromD); }
  if (toD) { allAppts = allAppts.filter(r => r.rawDate === '9999-12-31' || r.rawDate <= toD); pendAppts = pendAppts.filter(r => r.rawDate === '9999-12-31' || r.rawDate <= toD); }

  let rows = [], docSubtitle = 'ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΑΝΑΛΥΣΗ ΠΡΟΓΡΑΜΜΑΤΟΣ & ΕΓΚΡΙΣΕΙΣ';
  if (scope === 'PENDING_BOOKINGS') { rows = groupBookingsForPrint(pendingBks, true); docSubtitle = 'ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΔΕΛΤΙΟ ΕΓΚΡΙΣΗΣ ΕΚΚΡΕΜΩΝ ΠΑΡΑΧΩΡΗΣΕΩΝ ΚΤΗΡΙΩΝ'; }
  else if (scope === 'APPROVED_BOOKINGS') { rows = groupBookingsForPrint(approvedBks, false); docSubtitle = 'ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΚΑΤΑΣΤΑΣΗ ΕΓΚΕΚΡΙΜΕΝΩΝ ΠΑΡΑΧΩΡΗΣΕΩΝ ΚΤΗΡΙΩΝ'; }
  else if (scope === 'ALL_BOOKINGS') { rows = [...groupBookingsForPrint(pendingBks, true), ...groupBookingsForPrint(approvedBks, false)]; docSubtitle = 'ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΣΥΓΚΕΝΤΡΩΤΙΚΗ ΚΑΤΑΣΤΑΣΗ ΠΑΡΑΧΩΡΗΣΕΩΝ ΚΤΗΡΙΩΝ'; }
  else if (scope === 'PENDING_ONLY') { rows = pendAppts; docSubtitle = 'ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΔΕΛΤΙΟ ΕΓΚΡΙΣΗΣ & ΟΡΙΣΜΟΥ ΩΡΑΣ ΡΑΝΤΕΒΟΥ'; }
  else if (scope === 'ALL_APPTS') { rows = allAppts; docSubtitle = 'ΓΡΑΦΕΙΟ ΔΗΜΑΡΧΟΥ — ΠΡΟΓΡΑΜΜΑ ΡΑΝΤΕΒΟΥ ΔΗΜΑΡΧΟΥ'; }
  else { rows = [...allAppts, ...groupBookingsForPrint(pendingBks, true), ...groupBookingsForPrint(approvedBks, false)]; }

  rows.sort((a, b) => (a.rawDate + a.subject).localeCompare(b.rawDate + b.subject));
  if (!rows.length) return alert('Δεν βρέθηκαν εγγραφές.');

  const periodTxt = (fromD || toD) ? `ΔΙΑΣΤΗΜΑ: ${fromD ? fromD.split('-').reverse().join('/') : 'Αρχή'} ΕΩΣ ${toD ? toD.split('-').reverse().join('/') : 'Σήμερα'}` : 'ΣΥΓΚΕΝΤΡΩΤΙΚΗ ΑΝΑΛΥΣΗ & ΔΕΛΤΙΟ ΑΠΟΦΑΣΕΩΝ ΔΗΜΑΡΧΟΥ';
  const trHtml = rows.map((r, idx) => {
    const dc = r.isPending ? `<td style="text-align:center;font-weight:bold;"><span style="display:inline-block;border:2px solid #000;width:16px;height:16px;vertical-align:middle;margin-right:2px;"></span>✔</td><td style="text-align:center;font-weight:bold;"><span style="display:inline-block;border:2px solid #000;width:16px;height:16px;vertical-align:middle;margin-right:2px;"></span>✖</td><td style="width:125px;">&nbsp;</td>` : `<td colspan="3" style="text-align:center;font-size:11px;font-weight:bold;">ΕΓΚΕΚΡΙΜΕΝΟ</td>`;
    return `<tr><td style="text-align:center;font-weight:bold;">${idx + 1}</td><td><strong>${r.subject}</strong><br><span style="font-size:10px;font-weight:bold;">[${r.category}]</span>${r.notes ? `<br><span style="font-size:11px;">Σημ.: ${r.notes}</span>` : ''}${r.rep ? `<br><span style="font-size:11px;font-weight:bold;">Εκπροσώπηση: ${r.rep}</span>` : ''}</td><td>${r.personLoc}</td><td style="font-size:11px;">${r.dateTimeDisplay}</td>${dc}</tr>`;
  }).join('');

  const w = window.open('', '_blank', 'width=1050,height=780');
  w.document.write(`<!DOCTYPE html><html lang="el"><head><meta charset="UTF-8"><title>ΕΚΤΥΠΩΣΗ ΔΗΜΑΡΧΟΥ</title><style>@page{size:A4 portrait;margin:13mm;}*{box-sizing:border-box;color:#000!important;font-family:'Segoe UI',Arial,sans-serif;}body{margin:0;background:#fff;}.hd{border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:10px;display:flex;justify-content:space-between;}.bar{border:1px solid #000;padding:6px;font-weight:bold;text-align:center;margin-bottom:10px;font-size:12px;}table{width:100%;border-collapse:collapse;font-size:12px;}th,td{border:1px solid #000;padding:7px 5px;vertical-align:middle;}th{border-bottom:2px solid #000;font-size:11px;}.signs{margin-top:24px;display:flex;justify-content:space-between;font-size:12px;text-align:center;}.line{border-top:1px solid #000;margin-top:36px;padding-top:4px;font-weight:bold;width:240px;}.np{text-align:center;margin:12px 0;}.np button{background:#000;color:#fff!important;padding:8px 18px;border:none;font-weight:bold;cursor:pointer;}@media print{.np{display:none;}}</style></head><body><div class="np"><button onclick="window.print()">🖨️ ΕΚΤΥΠΩΣΗ ΣΕΛΙΔΑΣ (A4)</button></div><div class="hd"><div><h1 style="margin:0;font-size:16px;">ΔΗΜΟΣ ΔΑΦΝΗΣ-ΥΜΗΤΤΟΥ</h1><div style="font-size:13px;">${docSubtitle}</div></div><div style="text-align:right;font-size:11px;">ΕΚΔΟΣΗ: <strong>${nowStamp()}</strong><br>ΣΥΝΟΛΟ: <strong>${rows.length}</strong></div></div><div class="bar">${periodTxt}</div><table><thead><tr><th style="width:28px;">Α/Α</th><th>ΘΕΜΑ / ΕΚΔΗΛΩΣΗ</th><th style="width:150px;">ΠΡΟΣΩΠΟ / ΧΩΡΟΣ</th><th style="width:135px;">ΗΜ/ΝΙΑ & ΔΙΑΣΤΗΜΑ</th><th style="width:52px;text-align:center;">ΝΑΙ</th><th style="width:52px;text-align:center;">ΟΧΙ</th><th style="width:125px;">ΣΗΜΕΙΩΣΗ / ΩΡΑ</th></tr></thead><tbody>${trHtml}</tbody></table><div class="signs"><div>ΣΥΝΤΑΞΗ / ΕΠΙΜΕΛΕΙΑ<div class="line">${curUser.fullName}</div></div><div>ΕΝΤΟΛΗ ΔΗΜΑΡΧΟΥ<div class="line">Ο ΔΗΜΑΡΧΟΣ ΔΑΦΝΗΣ-ΥΜΗΤΤΟΥ</div></div></div></body></html>`);
  w.document.close(); closePrintSheetModal();
}

/* --- CHAT --- */
const getLastSeenKey = un => `dy_chat_seen_${curUser.username}_${un}`;
function markPrivateChatSeen(un) { if (!curUser || un === 'ALL') return; const msgs = privateChat.filter(m => m.pairKey === getPairKey(curUser.username, un)); if (msgs.length) localStorage.setItem(getLastSeenKey(un), String(Math.max(...msgs.map(m => m.id)))); }
function countUnreadFrom(un) { if (!curUser) return 0; const last = Number(localStorage.getItem(getLastSeenKey(un)) || 0); return privateChat.filter(m => m.pairKey === getPairKey(curUser.username, un) && m.fromUser === un && m.id > last).length; }
function selectChatChannel(un) { activeChatTarget = un; if (un !== 'ALL') markPrivateChatSeen(un); renderChatUI(); }
function renderChatUI() {
  if (!curUser) return;
  const others = users.filter(u => u.username !== curUser.username);
  let totUn = 0; others.forEach(u => { totUn += countUnreadFrom(u.username); });
  document.getElementById('btnTabChat').textContent = totUn > 0 ? `ΕΠΙΚΟΙΝΩΝΙΑ ΜΕΛΩΝ (${totUn})` : 'ΕΠΙΚΟΙΝΩΝΙΑ ΜΕΛΩΝ';
  if (activeChatTarget !== 'ALL' && !others.some(u => u.username === activeChatTarget)) activeChatTarget = 'ALL';
  document.getElementById('chatChannelsList').innerHTML = `<button type="button" class="chat-channel-btn ${activeChatTarget === 'ALL' ? 'active' : ''}" onclick="selectChatChannel('ALL')"><div><strong>📢 Γενική Ομαδική Συζήτηση</strong></div></button>` + others.map(u => { const un = countUnreadFrom(u.username); return `<button type="button" class="chat-channel-btn ${activeChatTarget === u.username ? 'private-active' : ''}" onclick="selectChatChannel('${u.username}')"><div><strong>🔒 ${u.fullName}</strong> (${u.role})</div>${un > 0 ? `<span class="priv-badge">${un}</span>` : ''}</button>`; }).join('');
  const hEl = document.getElementById('activeChatHeader'), nEl = document.getElementById('chatPrivacyNotice'), box = document.getElementById('chatMessagesBox'), btn = document.getElementById('chatSendBtn');
  if (activeChatTarget === 'ALL') {
    hEl.textContent = '📢 ΓΕΝΙΚΗ ΟΜΑΔΙΚΗ ΣΥΖΗΤΗΣΗ'; nEl.className = 'chat-privacy-bar public'; nEl.textContent = 'Ορατή σε όλα τα μέλη.'; btn.style.background = 'var(--p)';
    box.innerHTML = globalChat.map(m => `<div class="msg-item ${m.uName === curUser.username ? 'mine' : ''}"><div class="msg-meta"><strong>${m.sender}</strong><span>${m.time}</span></div><div class="msg-text">${m.text}</div></div>`).join('') || '<div style="margin:auto;color:#64748b;">Χωρίς μηνύματα.</div>';
  } else {
    const peer = others.find(u => u.username === activeChatTarget);
    hEl.textContent = `🔒 ${peer ? peer.fullName : activeChatTarget}`; nEl.className = 'chat-privacy-bar private'; nEl.textContent = 'Απόρρητη συνομιλία 1 προς 1.'; btn.style.background = '#6b21a8';
    if (document.getElementById('tChat').classList.contains('active')) markPrivateChatSeen(activeChatTarget);
    box.innerHTML = privateChat.filter(m => m.pairKey === getPairKey(curUser.username, activeChatTarget)).map(m => `<div class="msg-item ${m.fromUser === curUser.username ? 'priv-mine' : ''}"><div class="msg-meta"><strong>${m.sender}</strong><span>${m.time}</span></div><div class="msg-text">${m.text}</div></div>`).join('') || '<div style="margin:auto;color:#64748b;">Αρχή συνομιλίας.</div>';
  }
  box.scrollTop = box.scrollHeight;
}
document.getElementById('chatSendForm').addEventListener('submit', async e => {
  e.preventDefault(); const inp = document.getElementById('chatMessageInput'), txt = inp.value.trim(); if (!txt) return; const id = Date.now();
  if (activeChatTarget === 'ALL') await db.collection('global_chat').doc(String(id)).set({ id, uName: curUser.username, sender: curUser.fullName, role: curUser.role, time: nowStamp(), text: txt });
  else { await db.collection('private_chats').doc(String(id)).set({ id, pairKey: getPairKey(curUser.username, activeChatTarget), fromUser: curUser.username, toUser: activeChatTarget, sender: curUser.fullName, role: curUser.role, time: nowStamp(), text: txt }); localStorage.setItem(getLastSeenKey(activeChatTarget), String(id)); }
  inp.value = '';
});

/* --- ΙΣΤΟΡΙΚΟ, ΣΥΖΗΤΗΣΗ & ΠΡΟΦΙΛ --- */
function openHistoryModal(bkId) {
  const bk = bookings.find(b => b.id === bkId); if (!bk) return;
  document.getElementById('histModalTitle').textContent = 'ΙΣΤΟΡΙΚΟ: ' + bk.applicant;
  document.getElementById('histModalSummary').innerHTML = `<strong>Κτήριο:</strong> ${bNameById(bk.buildingId)}`;
  const hist = Array.isArray(bk.editHistory) ? bk.editHistory : [];
  document.getElementById('histModalList').innerHTML = hist.length ? hist.slice().reverse().map(h => `<div class="hist-item"><strong>${h.editor} (${h.role})</strong> — ${h.time}<br>${h.changes}${h.note ? `<br><em>${h.note}</em>` : ''}</div>`).join('') : `<div class="hist-item">${bk.decisionLog || 'Χωρίς ιστορικό.'}</div>`;
  document.getElementById('historyModal').style.display = 'flex';
}
function closeHistoryModal() { document.getElementById('historyModal').style.display = 'none'; }
function openBkThread(bkId) {
  const bk = bookings.find(b => b.id === bkId); if (!bk) return; activeThreadBkId = bkId;
  document.getElementById('bkThreadTitle').textContent = 'ΕΞΕΛΙΞΗ: ' + bk.applicant;
  document.getElementById('bkThreadSummary').innerHTML = `<strong>${bNameById(bk.buildingId)}</strong> • ${bk.date.split('-').reverse().join('/')}`;
  renderBkThreadMessages(); document.getElementById('bkThreadModal').style.display = 'flex';
}
function closeBkThread() { activeThreadBkId = null; document.getElementById('bkThreadModal').style.display = 'none'; }
function renderBkThreadMessages() {
  const bk = bookings.find(b => b.id === activeThreadBkId), el = document.getElementById('bkThreadList');
  el.innerHTML = (bk && bk.comments && bk.comments.length) ? bk.comments.map(c => `<div class="msg-item ${c.uName === curUser.username ? 'mine' : ''}"><div class="msg-meta"><strong>${c.sender}</strong><span>${c.time}</span></div><div class="msg-text">${c.text}</div></div>`).join('') : '<div style="text-align:center;color:#64748b;padding:20px;">Χωρίς σχόλια.</div>';
  el.scrollTop = el.scrollHeight;
}
document.getElementById('bkThreadForm').addEventListener('submit', async e => {
  e.preventDefault(); if (!activeThreadBkId) return; const bk = bookings.find(b => b.id === activeThreadBkId), inp = document.getElementById('bkThreadInput'), txt = inp.value.trim(); if (!bk || !txt) return;
  const targets = bk.seriesId ? bookings.filter(x => x.seriesId === bk.seriesId) : [bk], stamp = nowStamp(), batch = db.batch();
  targets.forEach(t => { const c = Array.isArray(t.comments) ? [...t.comments] : []; c.push({ id: Date.now() + Math.random(), uName: curUser.username, sender: curUser.fullName, role: curUser.role, time: stamp, text: txt }); batch.update(db.collection('bookings').doc(String(t.id)), { comments: c }); });
  await batch.commit(); inp.value = '';
});
async function sendMayorInlineComment(e, bkId) {
  e.preventDefault(); const bk = bookings.find(b => b.id === bkId), inp = document.getElementById('mayorSideInput'), txt = inp.value.trim(); if (!bk || !txt) return;
  const targets = bk.seriesId ? bookings.filter(x => x.seriesId === bk.seriesId) : [bk], stamp = nowStamp(), batch = db.batch();
  targets.forEach(t => { const c = Array.isArray(t.comments) ? [...t.comments] : []; c.push({ id: Date.now() + Math.random(), uName: curUser.username, sender: curUser.fullName, role: curUser.role, time: stamp, text: txt }); batch.update(db.collection('bookings').doc(String(t.id)), { comments: c }); });
  inp.value = ''; await batch.commit();
}
function renderProfile() {
  if (!curUser) return;
  document.getElementById('prUser').value = curUser.username; document.getElementById('prRole').value = curUser.role; document.getElementById('prName').value = curUser.fullName || '';
  document.getElementById('prDept').value = curUser.department || ''; document.getElementById('prMail').value = curUser.email || ''; document.getElementById('prTel').value = curUser.phone || '';
  const mine = collapseSeriesBookings(bookings.filter(b => b.uName === curUser.username));
  document.getElementById('myTot').textContent = mine.length; document.getElementById('myApp').textContent = mine.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ').length; document.getElementById('myPen').textContent = mine.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ').length;
}
document.getElementById('profForm').addEventListener('submit', async e => {
  e.preventDefault(); const up = { fullName: document.getElementById('prName').value.trim(), department: document.getElementById('prDept').value.trim(), email: document.getElementById('prMail').value.trim(), phone: document.getElementById('prTel').value.trim() };
  await db.collection('users').doc(curUser.username).update(up); curUser = { ...curUser, ...up }; sessionStorage.setItem(K_S, JSON.stringify(curUser)); setSyncStatus(cloudConnected);
  const ok = document.getElementById('prOk'); ok.textContent = 'Ενημερώθηκε.'; ok.style.display = 'block'; setTimeout(() => ok.style.display = 'none', 2500);
});
document.getElementById('passForm').addEventListener('submit', async e => {
  e.preventDefault(); const o = document.getElementById('oldPw').value, n = document.getElementById('newPw').value, c = document.getElementById('cnfPw').value, err = document.getElementById('pwErr'), ok = document.getElementById('pwOk');
  err.style.display = ok.style.display = 'none';
  if (o !== curUser.password) { err.textContent = 'Λάθος τρέχων κωδικός.'; err.style.display = 'block'; return; }
  if (n !== c) { err.textContent = 'Δεν ταιριάζουν.'; err.style.display = 'block'; return; }
  await db.collection('users').doc(curUser.username).update({ password: n }); curUser.password = n; sessionStorage.setItem(K_S, JSON.stringify(curUser)); e.target.reset(); ok.textContent = 'Ο κωδικός άλλαξε!'; ok.style.display = 'block';
});

/* --- ΧΡΗΣΤΕΣ --- */
document.getElementById('usrForm').addEventListener('submit', async e => {
  e.preventDefault(); if (!isSuperAdmin()) return; const un = document.getElementById('nuUser').value.trim().toLowerCase();
  if (!un || users.some(u => String(u.username).trim().toLowerCase() === un)) return alert('Υπάρχει ήδη.');
  await db.collection('users').doc(un).set({ fullName: document.getElementById('nuName').value.trim(), username: un, password: document.getElementById('nuPass').value.trim(), role: document.getElementById('nuRole').value, department: '', email: '', phone: '' });
  e.target.reset(); const ok = document.getElementById('uOk'); ok.textContent = 'Δημιουργήθηκε.'; ok.style.display = 'block'; setTimeout(() => ok.style.display = 'none', 2500);
});
async function delUser(un) {
  if (!isSuperAdmin() || String(un).toLowerCase() === 'admin' || !confirm(`Διαγραφή "${un}";`)) return;
  await db.collection('users').doc(String(un).toLowerCase()).delete();
  const qs = await db.collection('users').where('username', '==', un).get(); for (const d of qs.docs) await db.collection('users').doc(d.id).delete();
  users = users.filter(u => String(u.username).toLowerCase() !== String(un).toLowerCase()); renderUsers(); renderChatUI();
}
function toggleUserPw(un, pw) { if (!isSuperAdmin()) return; const el = document.getElementById('pw_cell_' + un); if (!el) return; el.textContent = el.dataset.shown === '1' ? '••••••' : pw; el.dataset.shown = el.dataset.shown === '1' ? '0' : '1'; }
function renderUsers() {
  if (!isSuperAdmin()) return;
  document.getElementById('usrTbl').innerHTML = users.map(u => `<tr><td><b>${u.fullName}</b></td><td>${u.username}</td><td>${u.role}</td><td><span class="pw-pill" id="pw_cell_${u.username}" data-shown="0">••••••</span> <button type="button" class="btn-ed btn-sm" onclick="toggleUserPw('${u.username}','${String(u.password).replace(/'/g, "\\'")}')">👁</button></td><td>${u.username !== 'admin' ? `<button type="button" class="btn-del btn-sm" onclick="delUser('${u.username}')">Διαγραφή</button>` : '-'}</td></tr>`).join('');
}

/* --- ΚΤΗΡΙΑ --- */
function syncSelects() {
  const act = buildings.filter(b => b.status === 'ΕΝΕΡΓΟ');
  document.getElementById('bkBld').innerHTML = '<option value="">-- Επιλογή Κτηρίου --</option>' + act.map(b => `<option value="${b.id}">${b.name} (${b.area})</option>`).join('');
  document.getElementById('edBkBld').innerHTML = buildings.map(b => `<option value="${b.id}">${b.name} (${b.area})</option>`).join('');
  document.getElementById('fltBld').innerHTML = '<option value="">Όλα τα κτήρια</option>' + buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  const cs = document.getElementById('calBld'), prev = cs.value;
  cs.innerHTML = '<option value="ALL">🏢 ΟΛΑ ΤΑ ΚΤΗΡΙΑ ΜΑΖΙ</option>' + buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  cs.value = (prev && (prev === 'ALL' || buildings.some(b => b.id === prev))) ? prev : 'ALL';
}
document.getElementById('bldForm').addEventListener('submit', async e => {
  e.preventDefault(); if (!canManageBuildingsAndAllBookings()) return; const id = document.getElementById('edBldId').value || 'b_' + Date.now();
  await db.collection('buildings').doc(id).set({ id, name: document.getElementById('bName').value.trim(), area: document.getElementById('bArea').value, address: document.getElementById('bAddr').value.trim(), capacity: document.getElementById('bCap').value || '-', department: document.getElementById('bDept').value, equipment: document.getElementById('bEq').value.trim() || '-', status: document.getElementById('bAct').value });
  resetBldForm(); const ok = document.getElementById('bldOk'); ok.textContent = 'Αποθηκεύτηκε!'; ok.style.display = 'block'; setTimeout(() => ok.style.display = 'none', 2500);
});
function editBld(id) {
  const b = buildings.find(x => x.id === id); if (!b) return;
  document.getElementById('edBldId').value = b.id; document.getElementById('bName').value = b.name; document.getElementById('bArea').value = b.area; document.getElementById('bAddr').value = b.address;
  document.getElementById('bCap').value = b.capacity === '-' ? '' : b.capacity; document.getElementById('bDept').value = b.department; document.getElementById('bEq').value = b.equipment === '-' ? '' : b.equipment; document.getElementById('bAct').value = b.status;
  document.getElementById('bldFormTitle').textContent = 'ΕΠΕΞΕΡΓΑΣΙΑ ΚΤΗΡΙΟΥ'; document.getElementById('canBldBtn').style.display = 'block';
}
async function delBld(id) { if (!canManageBuildingsAndAllBookings()) return; const b = buildings.find(x => x.id === id); if (!b || !confirm(`Διαγραφή "${b.name}";`)) return; await db.collection('buildings').doc(id).delete(); }
function resetBldForm() { document.getElementById('bldForm').reset(); document.getElementById('edBldId').value = ''; document.getElementById('bldFormTitle').textContent = 'ΠΡΟΣΘΗΚΗ ΚΤΗΡΙΟΥ'; document.getElementById('canBldBtn').style.display = 'none'; }
function renderBuildings() { document.getElementById('bldTbl').innerHTML = buildings.map(b => `<tr><td><b>${b.name}</b></td><td>${b.address}</td><td>${b.capacity}</td><td>${b.department}</td><td><span class="badge ${b.status === 'ΕΝΕΡΓΟ' ? 'st-ok' : 'st-no'}">${b.status}</span></td><td><button class="btn-ed btn-sm" onclick="editBld('${b.id}')">Επεξ.</button> <button class="btn-ac btn-sm" onclick="openCal('${b.id}')">Ημερολ.</button> <button class="btn-del btn-sm" onclick="delBld('${b.id}')">Διαγρ.</button></td></tr>`).join(''); }
function openCal(id) { document.getElementById('calBld').value = id; goTab('tCal', document.getElementById('btnTabCal')); }
const bObjById = id => buildings.find(b => b.id === id) || { name: 'Διαγραμμένο Κτήριο', address: '-', area: '-' };
const bNameById = id => bObjById(id).name;

/* --- ΑΙΤΗΜΑΤΑ & ΕΓΚΡΙΣΕΙΣ ΠΑΡΑΧΩΡΗΣΕΩΝ --- */
document.getElementById('bookForm').addEventListener('submit', async e => {
  e.preventDefault(); if (!canAccessBookingsAndCalTabs()) return;
  const err = document.getElementById('bErr'), ok = document.getElementById('bOk'); err.style.display = ok.style.display = 'none';
  const s = document.getElementById('bkStart').value, en = document.getElementById('bkEnd').value;
  if (s >= en) { err.textContent = 'Η ώρα λήξης πρέπει να είναι μετά την έναρξη.'; err.style.display = 'block'; return; }
  const rec = document.getElementById('bkRecType').value, sd = document.getElementById('bkDate').value, ed = document.getElementById('bkEndDate').value;
  let dates = [sd], seriesId = null;
  if (rec === 'yearly') {
    if (!ed || ed < sd) { err.textContent = 'Μη έγκυρη ημερομηνία λήξης.'; err.style.display = 'block'; return; }
    dates = getWeeklyDates(sd, ed); if (dates.length > 60) { err.textContent = 'Μέγιστο 60 εβδομάδες.'; err.style.display = 'block'; return; }
    seriesId = 'yr_' + Date.now();
  }
  const bldId = document.getElementById('bkBld').value, st = isSuperAdmin() ? document.getElementById('bkStat').value : 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ';
  const app = document.getElementById('bkApp').value.trim(), purp = document.getElementById('bkPurp').value.trim(), prot = document.getElementById('bkProt').value.trim() || '-', notes = document.getElementById('bkNote').value.trim();

  const saveAction = async () => {
    const base = Date.now(), stamp = nowStamp(), batch = db.batch();
    dates.forEach((dt, i) => {
      const id = base + i;
      batch.set(db.collection('bookings').doc(String(id)), { id, seriesId, buildingId: bldId, applicant: app, purpose: purp, date: dt, startTime: s, endTime: en, protocol: prot, status: st, notes, assignedDeputy: '', assignedDeputyName: '', createdBy: curUser.fullName, uName: curUser.username, decisionLog: st === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `Άμεση έγκριση (${stamp})` : '', editHistory: [{ editor: curUser.fullName, role: curUser.role, time: stamp, changes: `Καταχώρηση (${st})`, note: '' }], comments: [] });
    });
    await batch.commit(); e.target.reset(); toggleRecurrence();
    ok.textContent = dates.length > 1 ? `Καταχωρήθηκαν ${dates.length} εβδομάδες!` : 'Καταχωρήθηκε επιτυχώς!'; ok.style.display = 'block';
  };
  if (st !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ') {
    const cf = []; dates.forEach(dt => bookings.forEach(b => { if (b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' && b.buildingId === bldId && b.date === dt && s < b.endTime && en > b.startTime) cf.push(b); }));
    if (cf.length) { showConflictModal(cf, saveAction); return; }
  }
  await saveAction();
});

function openEditBkModal(id) {
  const it = bookings.find(b => b.id === id); if (!it || !canEditBooking(it)) return; populate24HourSelects();
  document.getElementById('edBkId').value = it.id; document.getElementById('edBkBld').value = it.buildingId; document.getElementById('edBkApp').value = it.applicant;
  document.getElementById('edBkPurp').value = it.purpose; document.getElementById('edBkDate').value = it.date; document.getElementById('edBkStat').value = it.status;
  document.getElementById('edBkStart').value = it.startTime; document.getElementById('edBkEnd').value = it.endTime; document.getElementById('edBkProt').value = it.protocol === '-' ? '' : it.protocol;
  document.getElementById('edBkNote').value = it.notes || ''; document.getElementById('edBkReason').value = '';
  document.getElementById('edBkStatWrap').style.display = isSuperAdmin() ? 'block' : 'none';
  const sw = document.getElementById('edBkSeriesWrap'), cnt = it.seriesId ? bookings.filter(b => b.seriesId === it.seriesId).length : 0;
  sw.style.display = cnt > 1 ? 'block' : 'none'; if (cnt > 1) document.getElementById('edBkSeriesScope').value = 'all';
  document.getElementById('editBkModal').style.display = 'flex';
}
function closeEditBkModal() { document.getElementById('editBkModal').style.display = 'none'; }
async function saveEditedBooking() {
  const id = Number(document.getElementById('edBkId').value), it = bookings.find(b => b.id === id); if (!it || !canEditBooking(it)) return;
  const nBld = document.getElementById('edBkBld').value, nApp = document.getElementById('edBkApp').value.trim(), nPurp = document.getElementById('edBkPurp').value.trim();
  const nDate = document.getElementById('edBkDate').value, nStat = isSuperAdmin() ? document.getElementById('edBkStat').value : it.status;
  const nStart = document.getElementById('edBkStart').value, nEnd = document.getElementById('edBkEnd').value, nProt = document.getElementById('edBkProt').value.trim() || '-', nNote = document.getElementById('edBkNote').value.trim(), reason = document.getElementById('edBkReason').value.trim();
  if (!nApp || !nPurp || !nDate || nStart >= nEnd) return alert('Ελέγξτε στοιχεία και ώρες.');
  const all = it.seriesId && document.getElementById('edBkSeriesWrap').style.display === 'block' && document.getElementById('edBkSeriesScope').value === 'all';
  const targets = all ? bookings.filter(b => b.seriesId === it.seriesId && canEditBooking(b)) : [it], stamp = nowStamp(), batch = db.batch();
  targets.forEach(t => {
    const h = Array.isArray(t.editHistory) ? [...t.editHistory] : []; h.push({ editor: curUser.fullName, role: curUser.role, time: stamp, changes: `Επεξεργασία (${nStat})`, note: reason });
    batch.update(db.collection('bookings').doc(String(t.id)), { buildingId: nBld, applicant: nApp, purpose: nPurp, date: all ? t.date : nDate, status: nStat, startTime: nStart, endTime: nEnd, protocol: nProt, notes: nNote, editHistory: h });
  });
  await batch.commit(); closeEditBkModal();
}

function openDecisionModal(id, newStatus) {
  if (!canApproveBookings()) return; const it = bookings.find(b => b.id === id); if (!it) return; pendingDecision = { id, newStatus };
  document.getElementById('decModalHead').style.background = newStatus === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? '#15803d' : '#b91c1c';
  document.getElementById('decMetaInfo').innerHTML = `<strong>${it.applicant}</strong> — ${it.purpose}<br>Από: ${curUser.fullName} (${nowStamp()})`;
  const cnt = it.seriesId ? bookings.filter(b => b.seriesId === it.seriesId).length : 0;
  document.getElementById('decSeriesWrap').style.display = cnt > 1 ? 'block' : 'none'; if (cnt > 1) document.getElementById('decSeriesScope').value = 'all';
  document.getElementById('decNoteInput').value = newStatus === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `Εγκρίνεται η παραχώρηση για «${it.purpose}».` : 'Απορρίπτεται.';
  document.getElementById('decisionModal').style.display = 'flex';
}
function closeDecisionModal() { pendingDecision = null; document.getElementById('decisionModal').style.display = 'none'; }
async function confirmDecision() {
  if (!pendingDecision || !canApproveBookings()) return; const { id, newStatus } = pendingDecision, it = bookings.find(b => b.id === id); if (!it) return;
  const noteTxt = document.getElementById('decNoteInput').value.trim(); if (!noteTxt) return alert('Γράψτε μήνυμα.');
  const all = it.seriesId && document.getElementById('decSeriesWrap').style.display === 'block' && document.getElementById('decSeriesScope').value === 'all';
  const targets = all ? bookings.filter(b => b.seriesId === it.seriesId) : [it];
  const sp = document.getElementById('mayorFocusSplit'); if (isMayor() && sp) { sp.classList.add('cloud-out'); await new Promise(r => setTimeout(r, 300)); }
  const stamp = nowStamp(), log = `[${newStatus}] ${curUser.fullName} (${stamp}): ${noteTxt}`, batch = db.batch();
  targets.forEach(t => {
    const h = Array.isArray(t.editHistory) ? [...t.editHistory] : []; h.push({ editor: curUser.fullName, role: curUser.role, time: stamp, changes: `${t.status} → ${newStatus}`, note: noteTxt });
    const c = Array.isArray(t.comments) ? [...t.comments] : []; c.push({ id: Date.now() + Math.random(), uName: curUser.username, sender: curUser.fullName, role: curUser.role, time: stamp, text: `${newStatus}: ${noteTxt}` });
    batch.update(db.collection('bookings').doc(String(t.id)), { status: newStatus, decisionLog: log, editHistory: h, comments: c });
  });
  closeDecisionModal(); await batch.commit();
}
async function delBk(id) {
  const it = bookings.find(b => b.id === id); if (!it || (!isSuperAdmin() && !(it.uName === curUser.username && it.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ'))) return;
  if (it.seriesId) {
    const all = bookings.filter(x => x.seriesId === it.seriesId);
    if (all.length > 1) { if (!confirm(`Διαγραφή ολόκληρης της ετήσιας σειράς (${all.length} ημέρες);`)) return; const batch = db.batch(); all.forEach(t => batch.delete(db.collection('bookings').doc(String(t.id)))); await batch.commit(); return; }
  }
  if (!confirm('Διαγραφή;')) return; await db.collection('bookings').doc(String(id)).delete();
}
async function mayorStepCard(d) { const sp = document.getElementById('mayorFocusSplit'); if (sp) { sp.classList.add('cloud-out'); await new Promise(r => setTimeout(r, 250)); } mayorCurrentIdx += d; renderBookings(); }

function renderBookings() {
  if (!canAccessBookingsAndCalTabs()) return;
  if (isMayor()) {
    const pend = collapseSeriesBookings(bookings.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ')), cont = document.getElementById('mayorViewWrap');
    if (!pend.length) { cont.innerHTML = '<div style="background:#f0fdf4;border:1px solid #86efac;padding:24px;border-radius:10px;text-align:center;color:#14532d;font-weight:700;">✔ Δεν υπάρχουν εκκρεμότητες παραχωρήσεων.</div>'; return; }
    if (mayorCurrentIdx >= pend.length) mayorCurrentIdx = 0; if (mayorCurrentIdx < 0) mayorCurrentIdx = pend.length - 1;
    const b = pend[mayorCurrentIdx], bld = bObjById(b.buildingId), ov = getOverlapsForBooking(b), cm = Array.isArray(b.comments) ? b.comments : [], isSer = b._seriesCount > 1;
    const dtDisplay = isSer ? `Από ${b._seriesFirstDate.split('-').reverse().join('/')} έως ${b._seriesLastDate.split('-').reverse().join('/')} (${b._seriesCount} ημ.) • ${formatTime24(b.startTime)}-${formatTime24(b.endTime)}` : `${b.date.split('-').reverse().join('/')} • ${formatTime24(b.startTime)}-${formatTime24(b.endTime)}`;
    const cfHtml = !ov.length ? '<div class="m-status-safe">✔ ΔΕΝ ΣΥΜΠΙΠΤΕΙ</div>' : `<div class="m-status-conflict">⚠️ ΣΥΜΠΙΠΤΕΙ ΜΕ: ${ov.map(o => o.applicant).join(', ')}</div>`;
    cont.innerHTML = `<div class="mayor-top-bar"><div><span class="mayor-counter-pill">ΕΚΚΡΕΜΟΤΗΤΕΣ: ${pend.length}</span> <strong>${mayorCurrentIdx + 1} / ${pend.length}</strong></div><div>${pend.length > 1 ? `<button class="btn-ed btn-sm" onclick="mayorStepCard(-1)">◀</button> <button class="btn-ed btn-sm" onclick="mayorStepCard(1)">▶</button>` : ''}</div></div><div class="mayor-split cloud-in" id="mayorFocusSplit"><div class="m-focus-card"><div>${cfHtml}<h3 style="margin:0 0 8px;color:var(--p);">${b.applicant}</h3><div class="m-info-grid"><div class="m-info-box full"><small>Κτήριο</small><span>${bld.name}</span></div><div class="m-info-box full"><small>Διάστημα</small><span>${dtDisplay}</span></div><div class="m-info-box full"><small>Σκοπός</small><span>${b.purpose}</span></div></div>${getDeputyMayors().length ? `<div class="m-assign-box"><strong>Ανάθεση:</strong><select onchange="assignDeputyToBooking(${b.id},this.value)">${buildDeputyOptions(b.assignedDeputy)}</select></div>` : ''}</div><div class="m-focus-actions"><button class="btn-ok" onclick="openDecisionModal(${b.id},'ΕΓΚΕΚΡΙΜΕΝΗ')">✔ ΕΓΚΡΙΣΗ</button><button class="btn-del" onclick="openDecisionModal(${b.id},'ΑΠΟΡΡΙΦΘΕΙΣΑ')">✖ ΑΠΟΡΡΙΨΗ</button></div></div><div class="m-side-chat"><div><h3>💬 Συζήτηση</h3><div class="m-thread-scroll">${cm.map(c => `<div class="msg-item ${c.uName === curUser.username ? 'mine' : ''}"><div class="msg-meta"><strong>${c.sender}</strong><span>${c.time}</span></div><div class="msg-text">${c.text}</div></div>`).join('')}</div></div><form onsubmit="sendMayorInlineComment(event,${b.id})" class="chat-form"><input type="text" id="mayorSideInput" placeholder="Σχόλιο..." required><button class="btn-p" style="background:#6b21a8;">ΑΠΟΣΤΟΛΗ</button></form></div></div>`;
    return;
  }
  const allCollapsed = collapseSeriesBookings(bookings);
  document.getElementById('stTot').textContent = allCollapsed.length; document.getElementById('stPen').textContent = allCollapsed.filter(b => b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ').length;
  document.getElementById('stApp').textContent = allCollapsed.filter(b => b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ').length; document.getElementById('stRej').textContent = allCollapsed.filter(b => b.status === 'ΑΠΟΡΡΙΦΘΕΙΣΑ').length;
  const q = document.getElementById('srchIn').value.toLowerCase(), fb = document.getElementById('fltBld').value, fs = document.getElementById('fltSt').value;
  const list = allCollapsed.filter(b => (!fb || b.buildingId === fb) && (!fs || b.status === fs) && (!q || b.applicant.toLowerCase().includes(q) || b.purpose.toLowerCase().includes(q)));
  document.getElementById('bkTbl').innerHTML = list.length ? list.map(b => {
    const cls = b.status === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? 'st-ok' : b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? 'st-p' : 'st-no', ov = getOverlapsForBooking(b), rep = b.assignedDeputyName || deputyNameByUsername(b.assignedDeputy), isSer = b._seriesCount > 1;
    const dateCell = isSer ? `<b>ΕΤΗΣΙΑ (${b._seriesCount} ημ.)</b> <span class="tag-yr">ΣΕΙΡΑ</span><br><small>Από ${b._seriesFirstDate.split('-').reverse().join('/')} έως ${b._seriesLastDate.split('-').reverse().join('/')}</small><br><small>${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}</small>` : `<b>${b.date.split('-').reverse().join('/')}</b>${ov.length ? '<span class="tag-cf">⚠️</span>' : ''}<br><small>${formatTime24(b.startTime)} - ${formatTime24(b.endTime)}</small>`;
    const chatBtn = `<button class="btn-chat btn-sm" onclick="openBkThread(${b.id})">Συζήτηση (${(b.comments || []).length})</button> `, editBtn = canEditBooking(b) ? `<button class="btn-ed btn-sm" onclick="openEditBkModal(${b.id})">Επεξ.</button> ` : '';
    const act = isSuperAdmin() ? `${chatBtn}${editBtn}${b.status !== 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `<button class="btn-ok btn-sm" onclick="openDecisionModal(${b.id},'ΕΓΚΕΚΡΙΜΕΝΗ')">✔</button> ` : ''}${b.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ' ? `<button class="btn-del btn-sm" onclick="openDecisionModal(${b.id},'ΑΠΟΡΡΙΦΘΕΙΣΑ')">✖</button> ` : ''}<button class="btn-del btn-sm" onclick="delBk(${b.id})">Διαγρ.</button>` : `${chatBtn}${editBtn}${b.uName === curUser.username && b.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? `<button class="btn-del btn-sm" onclick="delBk(${b.id})">Ακύρωση</button>` : ''}`;
    return `<tr><td>${dateCell}</td><td>${bNameById(b.buildingId)}</td><td><b>${b.applicant}</b><br><small>${b.purpose}</small>${rep ? `<br><span class="tag-rep">👤 ${rep}</span>` : ''}</td><td><span class="badge ${cls}">${b.status}</span><br><button class="btn-hist btn-sm" onclick="openHistoryModal(${b.id})">📝 Ιστορικό</button></td><td><small>${b.createdBy || '-'}</small></td><td>${act}</td></tr>`;
  }).join('') : '<tr><td colspan="6" style="text-align:center;color:#64748b;">Δεν υπάρχουν καταχωρήσεις.</td></tr>';
}

/* --- ΗΜΕΡΟΛΟΓΙΟ ΚΤΗΡΙΟΥ --- */
function chMonth(d) { calDate.setMonth(calDate.getMonth() + d); renderCal(); }
function showTooltip(e, id) {
  const ev = bookings.find(b => b.id === id); if (!ev) return; const tt = document.getElementById('eventTooltip');
  tt.innerHTML = `<div class="tt-title">${ev.applicant}</div><div class="tt-row"><strong>ΚΤΗΡΙΟ:</strong> ${bNameById(ev.buildingId)}</div><div class="tt-row"><strong>ΕΚΔΗΛΩΣΗ:</strong> ${ev.purpose}</div><div class="tt-row"><strong>ΩΡΑ:</strong> ${formatTime24(ev.startTime)} - ${formatTime24(ev.endTime)}</div><div class="tt-row"><strong>ΚΑΤΑΣΤΑΣΗ:</strong> ${ev.status}</div>`;
  tt.style.display = 'block'; moveTooltip(e);
}
function moveTooltip(e) { const tt = document.getElementById('eventTooltip'); if (tt.style.display !== 'block') return; tt.style.left = Math.min(e.clientX - 20, window.innerWidth - 320) + 'px'; tt.style.top = (e.clientY + 18) + 'px'; }
function hideTooltip() { document.getElementById('eventTooltip').style.display = 'none'; }
function renderCal() {
  if (!canAccessBookingsAndCalTabs()) return;
  const bid = document.getElementById('calBld').value || 'ALL', isAll = bid === 'ALL', b = isAll ? null : buildings.find(x => x.id === bid);
  document.getElementById('calInfo').innerHTML = isAll ? `<div><strong>ΠΡΟΒΟΛΗ</strong>Όλα τα Κτήρια (${buildings.length})</div>` : (b ? `<div><strong>ΕΝΟΤΗΤΑ</strong>${b.area}</div><div><strong>ΔΙΕΥΘΥΝΣΗ</strong>${b.address}</div>` : '');
  const y = calDate.getFullYear(), m = calDate.getMonth(), mn = ['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
  document.getElementById('calLbl').textContent = mn[m] + ' ' + y;
  const fd = new Date(y, m, 1).getDay(), off = fd === 0 ? 6 : fd - 1, dim = new Date(y, m + 1, 0).getDate(), tod = new Date().toISOString().slice(0, 10);
  let h = ['ΔΕΥ','ΤΡΙ','ΤΕΤ','ΠΕΜ','ΠΑΡ','ΣΑΒ','ΚΥΡ'].map(d => `<div class="cal-dn">${d}</div>`).join('') + '<div class="cal-c emp"></div>'.repeat(off);
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayEvs = bookings.filter(x => (isAll || x.buildingId === bid) && x.date === ds && x.status !== 'ΑΠΟΡΡΙΦΘΕΙΣΑ');
    const evs = dayEvs.map(ev => { const cf = dayEvs.some(o => o.id !== ev.id && o.buildingId === ev.buildingId && ev.startTime < o.endTime && ev.endTime > o.startTime); return `<div class="cal-ev ${ev.status === 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ' ? 'pend' : ''} ${cf ? 'conflict' : ''}" onclick="openBkThread(${ev.id})" onmouseenter="showTooltip(event,${ev.id})" onmousemove="moveTooltip(event)" onmouseleave="hideTooltip()">${cf ? '<span class="cal-bang">!</span>' : ''}${formatTime24(ev.startTime)} ${ev.applicant}</div>`; }).join('');
    h += `<div class="cal-c ${ds === tod ? 'tod' : ''}"><div class="cal-day-hd"><b>${d}</b>${dayEvs.length > 1 ? `<span class="cal-day-cnt">${dayEvs.length}</span>` : ''}</div><div class="cal-ev-list">${evs}</div></div>`;
  }
  const rem = (off + dim) % 7 === 0 ? 0 : 7 - ((off + dim) % 7); document.getElementById('calGrid').innerHTML = h + '<div class="cal-c emp"></div>'.repeat(rem);
}

function exportCSV() {
  if (!bookings.length) return alert('Δεν υπάρχουν δεδομένα.');
  const rows = [['Ημερομηνία','Έναρξη','Λήξη','Κτήριο','Φορέας','Σκοπός','Κατάσταση'].join(';'), ...bookings.map(b => [b.date, formatTime24(b.startTime), formatTime24(b.endTime), bNameById(b.buildingId), b.applicant, b.purpose, b.status].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'))];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' })); a.download = 'parachoriseis.csv'; a.click();
}

/* === ΑΥΤΟΜΑΤΗ ΑΝΑΓΝΩΣΗ PDF / ΣΚΑΝΑΡΙΣΜΕΝΩΝ / ΦΩΤΟΓΡΑΦΙΩΝ ΜΕ ΠΟΛΛΑΠΛΕΣ ΠΑΡΑΧΩΡΗΣΕΙΣ & ΣΧΟΛΙΚΟ ΕΤΟΣ === */
if (typeof pdfjsLib !== 'undefined') pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
function normEl(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zα-ω0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }

function getDatesForDaysOfWeek(startStr, endStr, daysArray) {
  const dates = [], [sy, sm, sd] = startStr.split('-').map(Number), [ey, em, ed] = endStr.split('-').map(Number);
  let cur = new Date(sy, sm - 1, sd), end = new Date(ey, em - 1, ed);
  const targetDays = (daysArray && daysArray.length) ? daysArray : [cur.getDay()];
  while (cur <= end) {
    if (targetDays.includes(cur.getDay())) dates.push(`${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}
function getSchoolYearEndDate(startStr) {
  const d = startStr ? new Date(startStr) : new Date();
  const year = d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear();
  return `${year}-06-30`;
}
function extractDaysOfWeekFromText(text) {
  const t = normEl(text), found = [];
  [{ day: 1, re: /\bδευτερ[α-ω]*/ }, { day: 2, re: /\bτριτ[α-ω]*/ }, { day: 3, re: /\bτεταρτ[α-ω]*/ }, { day: 4, re: /\bπεμπτ[α-ω]*/ }, { day: 5, re: /\bπαρασκευ[α-ω]*/ }, { day: 6, re: /\bσαββατ[α-ω]*/ }, { day: 0, re: /\bκυριακ[α-ω]*/ }].forEach(it => { if (it.re.test(t)) found.push(it.day); });
  return found;
}

async function runOcrOnImageSource(imgSource, statusEl, label) {
  if (typeof Tesseract === 'undefined') throw new Error('Δεν φορτώθηκε το Tesseract.js.');
  statusEl.textContent = `🔍 Ανάγνωση εικόνας / OCR (${label})...`;
  const res = await Tesseract.recognize(imgSource, 'ell+eng', {
    logger: m => { if (m.status === 'recognizing text' && typeof m.progress === 'number') statusEl.textContent = `🔍 Ανάγνωση (${label}): ${Math.round(m.progress * 100)}%`; }
  });
  return res.data && res.data.text ? res.data.text : '';
}

async function extractTextFromFile(file, statusEl) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'txt') return await file.text();
  if (ext === 'docx') { const buf = await file.arrayBuffer(); return (await mammoth.extractRawText({ arrayBuffer: buf })).value || ''; }
  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return await runOcrOnImageSource(file, statusEl, file.name);
  if (ext === 'pdf') {
    const buf = await file.arrayBuffer(), pdf = await pdfjsLib.getDocument({ data: buf }).promise; let txt = '';
    for (let i = 1; i <= pdf.numPages; i++) { const p = await pdf.getPage(i); txt += (await p.getTextContent()).items.map(it => it.str).join(' ') + '\n'; }
    if (txt.trim().length >= 30) return txt;
    let ocrTxt = ''; const maxPages = Math.min(pdf.numPages, 6);
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i), vp = page.getViewport({ scale: 1.8 }), cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height; await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      ocrTxt += (await runOcrOnImageSource(cv, statusEl, `σελ. ${i}/${maxPages}`)) + '\n';
    }
    return ocrTxt;
  }
  throw new Error('Μη υποστηριζόμενος τύπος αρχείου.');
}

function roundTo15Min(hStr, mStr) {
  let h = parseInt(hStr, 10), m = parseInt(mStr || '0', 10); if (isNaN(h) || h < 0 || h > 23) return ''; if (isNaN(m)) m = 0;
  m = Math.round(m / 15) * 15; if (m === 60) { m = 0; h = (h + 1) % 24; }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function guessBuildingOrNewName(chunkText) {
  const normChunk = normEl(chunkText); let best = null, scoreBest = 0;
  buildings.filter(b => b.status === 'ΕΝΕΡΓΟ').forEach(b => {
    let sc = 0; normEl(b.name).split(' ').filter(t => t.length > 3).forEach(tk => { if (normChunk.includes(tk)) sc++; });
    if (sc > scoreBest && sc >= 1) { scoreBest = sc; best = b; }
  });
  if (best && scoreBest >= 2) return { buildingId: best.id, newBuildingName: '' };
  const sm = chunkText.match(/((?:\d{1,2}[οη]?\s*)?(?:Δημοτικό|Γυμνάσιο|Λύκειο|Νηπιαγωγείο|ΕΠΑΛ|Κλειστό\s+Γυμναστήριο|Πολιτιστικό\s+Κέντρο|Αμφιθέατρο|Αίθουσα|Θέατρο|Γήπεδο|Στάδιο|Βιβλιοθήκη)[^\n,;.:()]{0,45})/i);
  if (sm) {
    const rawName = sm[1].replace(/\s+/g, ' ').trim();
    const ex = buildings.find(b => normEl(b.name).includes(normEl(rawName)) || normEl(rawName).includes(normEl(b.name)));
    return ex ? { buildingId: ex.id, newBuildingName: '' } : { buildingId: '__NEW__', newBuildingName: rawName };
  }
  return best ? { buildingId: best.id, newBuildingName: '' } : { buildingId: '', newBuildingName: '' };
}

function parseSingleGrantChunk(chunkText, sharedAda, sharedProt, fileName) {
  const text = chunkText.replace(/\r/g, '\n').trim();
  if (text.length < 15) return null;
  const getField = labels => { const m = text.match(new RegExp(`(?:^|\\n)\\s*(?:${labels})\\s*[:：\\-]\\s*([^\\n]+)`, 'i')); return m ? m[1].trim() : ''; };
  let rawBld = getField('κτήριο|κτιριο|σχολείο|σχολειο|χώρος|χωρος'), applicant = getField('φορέας|φορεας|σύλλογος|συλλογος|αιτών|αιτων|ομάδα|ομαδα');
  let purpose = getField('σκοπός|σκοπος|εκδήλωση|εκδηλωση|θέμα|θεμα|δραστηριότητα|δραστηριοτητα'), rawDur = getField('διάρκεια|διαρκεια|ημερομηνία|ημερομηνια|διάστημα|διαστημα|περίοδος|περιοδος');
  let rawDays = getField('ημέρες|ημερες|μέρες|μερες|κάθε|καθε'), rawHours = getField('ώρες|ωρες|ώρα|ωρα|ωράριο|ωραριο');

  const searchArea = rawDur || text;
  let date = '', endDate = '';
  const rng = searchArea.match(/από\s*(\d{1,2}[\/\-.]\d{1,2}[\/\-.]20\d{2})\s*(?:έως|εως|μέχρι|-|–)\s*(\d{1,2}[\/\-.]\d{1,2}[\/\-.]20\d{2})/i);
  if (rng) {
    const p1 = rng[1].split(/[\/\-.]/), p2 = rng[2].split(/[\/\-.]/);
    date = `${p1[2]}-${String(p1[1]).padStart(2, '0')}-${String(p1[0]).padStart(2, '0')}`;
    endDate = `${p2[2]}-${String(p2[1]).padStart(2, '0')}-${String(p2[0]).padStart(2, '0')}`;
  } else {
    const dm = searchArea.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2})\b/);
    if (dm) date = `${dm[3]}-${String(dm[2]).padStart(2, '0')}-${String(dm[1]).padStart(2, '0')}`;
  }
  if (!date) date = new Date().toISOString().slice(0, 10);
  if (!endDate && /(τέλος\s+του?\s+σχολικ|τελος\s+σχολικ|30[\/.]0?6|30\s+ιουν|ετήσια|ετησια|όλη\s+τη\s+χρονιά)/i.test(text)) endDate = getSchoolYearEndDate(date);

  const daysOfWeek = extractDaysOfWeekFromText(rawDays || text);
  let startTime = '17:00', endTime = '19:00';
  const tr = (rawHours || text).match(/(\d{1,2})\s*[:.]\s*(\d{2})\s*(?:έως|εως|μέχρι|-|–)\s*(\d{1,2})\s*[:.]\s*(\d{2})/i);
  if (tr) { startTime = roundTo15Min(tr[1], tr[2]); endTime = roundTo15Min(tr[3], tr[4]); }

  const bInfo = rawBld ? (() => { const ex = buildings.find(b => normEl(b.name).includes(normEl(rawBld)) || normEl(rawBld).includes(normEl(b.name))); return ex ? { buildingId: ex.id, newBuildingName: '' } : { buildingId: '__NEW__', newBuildingName: rawBld }; })() : guessBuildingOrNewName(text);
  if (!applicant) { const appM = text.match(/(?:στον|στην|στο|του|της)\s+([Α-Ωα-ωΆ-Ώά-ώA-Za-z0-9«»"'.,\-\s]{4,70}?)(?=\s+(?:για|το|την|τα|στις|από|\n|$))/i); applicant = appM ? appM[1].replace(/^["«']|["»']$/g, '').trim() : 'Φορέας (από αρχείο)'; }
  if (!purpose) { const purpM = text.match(/(?:για\s+την?\s+(?:πραγματοποίηση|διεξαγωγή|εκδήλωση|χρήση))\s*([^\n.;]{5,100})/i); purpose = purpM ? purpM[1].trim() : 'Παραχώρηση χώρου'; }
  if (!rawBld && !tr && !rng && !/(σχολείο|γυμνάσιο|λύκειο|νηπιαγωγείο|κλειστό|πολιτιστικό|αίθουσα|αμφιθέατρο|στάδιο|γήπεδο|θέατρο|βιβλιοθήκη)/i.test(text)) return null;

  const prot = [sharedProt ? `Πρωτ. ${sharedProt}` : '', sharedAda ? `ΑΔΑ: ${sharedAda}` : ''].filter(Boolean).join(' | ');
  const status = /απορρίπτ|δεν\s+εγκρίν/i.test(text) ? 'ΑΠΟΡΡΙΦΘΕΙΣΑ' : (isSuperAdmin() ? 'ΕΓΚΕΚΡΙΜΕΝΗ' : 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ');

  return {
    selected: true, buildingId: bInfo.buildingId, newBuildingName: bInfo.newBuildingName, applicant, purpose, date,
    endDate: (endDate && endDate > date) ? endDate : '', daysOfWeek, startTime, endTime, protocol: prot || '-', status,
    notes: `Αυτόματη εισαγωγή από: ${fileName}${daysOfWeek.length ? ` (${daysOfWeek.map(d => ['Κυρ','Δευ','Τρι','Τετ','Πεμ','Παρ','Σαβ'][d]).join(', ')})` : ''}`
  };
}

function parseMultipleDecisions(rawText, fileName) {
  const clean = rawText.replace(/\r/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  const adaM = clean.match(/ΑΔΑ\s*[:：\-]?\s*([Α-ΩA-Z0-9]{5,12}-[Α-ΩA-Z0-9]{2,5})/i);
  const protM = clean.match(/(?:Αρ(?:ιθ)?\.?\s*Πρωτ(?:οκόλλου)?|Πρωτ(?:όκολλο)?)\s*[:：.]?\s*([0-9]{1,7}(?:\s*\/\s*[0-9\-/.]{2,10})?)/i);
  const sharedAda = adaM ? adaM[1].toUpperCase() : '', sharedProt = protM ? protM[1].replace(/\s+/g, '') : '';
  const splitter = /\n\s*---+\s*\n|\n{2,}|(?=\n\s*(?:Κτήριο|Κτιριο|Σχολείο|Σχολειο|Χώρος|Χωρος)\s*[:：\-])|(?=\n\s*\d{1,2}\s*[.)\-]\s+)|(?=\n\s*[•●▪\-]\s+)/i;
  const rawChunks = clean.split(splitter).map(c => c.trim()).filter(c => c.length >= 15);
  const items = []; rawChunks.forEach(ch => { const p = parseSingleGrantChunk(ch, sharedAda, sharedProt, fileName); if (p) items.push(p); });
  if (items.length <= 1) {
    const lineItems = []; clean.split('\n').map(l => l.trim()).filter(l => l.length >= 15).forEach(ln => { const p = parseSingleGrantChunk(ln, sharedAda, sharedProt, fileName); if (p) lineItems.push(p); });
    if (lineItems.length > items.length) return { sharedAda, sharedProt, items: lineItems };
  }
  return { sharedAda, sharedProt, items };
}

function openDocReviewModal(fileName, sharedAda, sharedProt) {
  document.getElementById('docReviewTitle').textContent = `📄 ΑΥΤΟΜΑΤΗ ΑΝΑΓΝΩΣΗ: ${fileName}`;
  document.getElementById('docReviewMeta').innerHTML = `Εντοπίστηκαν <strong>${pendingParsedItems.length}</strong> παραχωρήσεις.${sharedProt ? ` • Πρωτ.: <strong>${sharedProt}</strong>` : ''}${sharedAda ? ` • ΑΔΑ: <strong>${sharedAda}</strong>` : ''} • Ελέγξτε τις και πατήστε <strong>Έγκριση & Καταχώρηση</strong>.`;
  document.getElementById('docToggleAll').checked = true; renderDocReviewList();
  document.getElementById('docReviewModal').style.display = 'flex';
}
function closeDocReviewModal() { pendingParsedItems = []; document.getElementById('docReviewModal').style.display = 'none'; }
function toggleAllParsedDocs(checked) { pendingParsedItems.forEach(it => { it.selected = checked; }); renderDocReviewList(); }
function updateParsedField(idx, field, val) { if (pendingParsedItems[idx]) pendingParsedItems[idx][field] = val; }

function renderDocReviewList() {
  const listEl = document.getElementById('docReviewList'), tOpts = buildTime24Options('-- Ώρα --');
  const bldOptsBase = buildings.filter(b => b.status === 'ΕΝΕΡΓΟ').map(b => `<option value="${b.id}">${b.name} (${b.area})</option>`).join('');
  listEl.innerHTML = pendingParsedItems.map((it, idx) => {
    const isNew = it.buildingId === '__NEW__';
    const bldSel = `<select onchange="updateParsedField(${idx},'buildingId',this.value);renderDocReviewList();" style="font-size:.82rem;"><option value="">-- Επιλογή Κτηρίου --</option><option value="__NEW__" ${isNew ? 'selected' : ''}>➕ ΔΗΜΙΟΥΡΓΙΑ ΝΕΟΥ ΚΤΗΡΙΟΥ / ΣΧΟΛΕΙΟΥ</option>${bldOptsBase.replace(`value="${it.buildingId}"`, `value="${it.buildingId}" selected`)}</select>`;
    const newInp = isNew ? `<input type="text" value="${(it.newBuildingName || '').replace(/"/g, '&quot;')}" oninput="updateParsedField(${idx},'newBuildingName',this.value)" placeholder="Όνομα νέου σχολείου/κτηρίου..." style="margin-top:5px;border:1px solid #0f766e;background:#f0fdfa;font-size:.82rem;" />` : '';
    const daysTxt = it.daysOfWeek && it.daysOfWeek.length ? ` • ${it.daysOfWeek.map(d => ['Κυρ','Δευ','Τρι','Τετ','Πεμ','Παρ','Σαβ'][d]).join(', ')}` : '';
    return `<div style="background:#fff;border:1px solid #cbd5e1;border-left:5px solid ${it.selected ? '#0f766e' : '#94a3b8'};border-radius:8px;padding:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <label style="display:flex;align-items:center;gap:6px;margin:0;font-weight:700;cursor:pointer;"><input type="checkbox" style="width:auto;" ${it.selected ? 'checked' : ''} onchange="updateParsedField(${idx},'selected',this.checked);renderDocReviewList();" /> Παραχώρηση #${idx + 1} ${isNew ? '<span class="tag-ev" style="background:#ccfbf1;color:#115e59;">ΝΕΟ ΚΤΗΡΙΟ</span>' : ''}</label>
        <span class="badge ${it.endDate ? 'tag-yr' : 'st-ok'}">${it.endDate ? 'ΕΤΗΣΙΑ ΣΕΙΡΑ' + daysTxt : 'ΜΕΜΟΝΩΜΕΝΗ'}</span>
      </div>
      <div class="r2 fg" style="margin-bottom:8px;"><div><label>ΚΤΗΡΙΟ / ΣΧΟΛΕΙΟ</label>${bldSel}${newInp}</div><div><label>ΦΟΡΕΑΣ / ΣΥΛΛΟΓΟΣ</label><input type="text" value="${(it.applicant || '').replace(/"/g, '&quot;')}" oninput="updateParsedField(${idx},'applicant',this.value)" style="font-size:.82rem;" /></div></div>
      <div class="fg" style="margin-bottom:8px;"><label>ΣΚΟΠΟΣ / ΕΚΔΗΛΩΣΗ</label><input type="text" value="${(it.purpose || '').replace(/"/g, '&quot;')}" oninput="updateParsedField(${idx},'purpose',this.value)" style="font-size:.82rem;" /></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;">
        <div><label>ΑΠΟ</label><input type="date" value="${it.date}" onchange="updateParsedField(${idx},'date',this.value)" style="font-size:.8rem;" /></div>
        <div><label>ΕΩΣ</label><input type="date" value="${it.endDate || ''}" onchange="updateParsedField(${idx},'endDate',this.value)" style="font-size:.8rem;" /></div>
        <div><label>ΕΝΑΡΞΗ</label><select onchange="updateParsedField(${idx},'startTime',this.value)" style="font-size:.8rem;">${tOpts.replace(`value="${it.startTime}"`, `value="${it.startTime}" selected`)}</select></div>
        <div><label>ΛΗΞΗ</label><select onchange="updateParsedField(${idx},'endTime',this.value)" style="font-size:.8rem;">${tOpts.replace(`value="${it.endTime}"`, `value="${it.endTime}" selected`)}</select></div>
      </div>
    </div>`;
  }).join('');
}

async function confirmParsedBatch() {
  const chosen = pendingParsedItems.filter(x => x.selected); if (!chosen.length) return alert('Επιλέξτε τουλάχιστον μία παραχώρηση.');
  const btn = document.getElementById('btnConfirmDocBatch'); btn.disabled = true; btn.textContent = 'ΚΑΤΑΧΩΡΗΣΗ...';
  try {
    const stamp = nowStamp(), baseNow = Date.now(), createdMap = new Map(), batch = db.batch(); let totalSaved = 0;
    for (let i = 0; i < chosen.length; i++) {
      const it = chosen[i]; let bldId = it.buildingId;
      if (bldId === '__NEW__') {
        const nm = (it.newBuildingName || '').trim(); if (!nm) continue;
        const key = normEl(nm), ex = buildings.find(b => normEl(b.name) === key) || createdMap.get(key);
        if (ex) bldId = ex.id;
        else {
          const newId = 'b_' + (baseNow + i);
          const obj = { id: newId, name: nm, area: /υμηττ/i.test(nm) ? 'ΥΜΗΤΤΟΣ' : 'ΔΑΦΝΗ', address: '-', capacity: '-', department: 'Τμήμα Παιδείας', equipment: '-', status: 'ΕΝΕΡΓΟ' };
          await db.collection('buildings').doc(newId).set(obj); createdMap.set(key, obj); bldId = newId;
        }
      }
      if (!bldId) continue;
      let targetDates = [it.date], seriesId = null;
      if (it.endDate && it.endDate > it.date) { targetDates = getDatesForDaysOfWeek(it.date, it.endDate, it.daysOfWeek); if (targetDates.length > 1) seriesId = 'yr_' + (baseNow + i * 200); }
      const st = isSuperAdmin() ? (it.status || 'ΕΓΚΕΚΡΙΜΕΝΗ') : 'ΣΕ ΕΚΚΡΕΜΟΤΗΤΑ';
      targetDates.forEach((dt, j) => {
        const recId = baseNow + i * 200 + j + 10;
        batch.set(db.collection('bookings').doc(String(recId)), {
          id: recId, seriesId, buildingId: bldId, applicant: it.applicant || 'Φορέας', purpose: it.purpose || 'Παραχώρηση χώρου',
          date: dt, startTime: it.startTime || '17:00', endTime: it.endTime || '19:00', protocol: it.protocol || '-', status: st,
          notes: it.notes || '', assignedDeputy: '', assignedDeputyName: '', createdBy: curUser.fullName, uName: curUser.username,
          decisionLog: st === 'ΕΓΚΕΚΡΙΜΕΝΗ' ? `Αυτόματη έγκριση από έγγραφο (${stamp})` : '',
          editHistory: [{ editor: curUser.fullName, role: curUser.role, time: stamp, changes: `Αυτόματη εισαγωγή (${st})`, note: '' }], comments: []
        });
      });
      totalSaved++;
    }
    await batch.commit(); closeDocReviewModal();
    const okEl = document.getElementById('bOk');
    okEl.textContent = `✅ Καταχωρήθηκαν ${totalSaved} παραχωρήσεις${createdMap.size ? ` και ${createdMap.size} νέα κτήρια!` : '!'}`;
    okEl.style.display = 'block'; setTimeout(() => { okEl.style.display = 'none'; }, 5000);
  } catch (err) { alert('Σφάλμα: ' + err.message); }
  finally { btn.disabled = false; btn.textContent = '✔ ΕΓΚΡΙΣΗ & ΚΑΤΑΧΩΡΗΣΗ ΕΠΙΛΕΓΜΕΝΩΝ'; }
}

async function handleDecisionFileUpload(e) {
  const file = e.target.files && e.target.files[0], stEl = document.getElementById('docParseStatus'); if (!file || !stEl) return;
  stEl.style.display = 'block'; stEl.style.color = '#0369a1'; stEl.textContent = `⏳ Επεξεργασία "${file.name}"...`;
  try {
    const raw = await extractTextFromFile(file, stEl);
    if (!raw || raw.trim().length < 15) { stEl.style.color = '#b91c1c'; stEl.textContent = '⚠️ Δεν εντοπίστηκε αναγνώσιμο κείμενο.'; return; }
    const { sharedAda, sharedProt, items } = parseMultipleDecisions(raw, file.name);
    if (!items.length) { stEl.style.color = '#b91c1c'; stEl.textContent = '⚠️ Δεν εντοπίστηκαν παραχωρήσεις στο κείμενο.'; return; }
    pendingParsedItems = items; stEl.style.color = '#15803d'; stEl.textContent = `✅ Βρέθηκαν ${items.length} παραχωρήσεις.`;
    openDocReviewModal(file.name, sharedAda, sharedProt);
  } catch (err) { console.error(err); stEl.style.color = '#b91c1c'; stEl.textContent = '❌ Σφάλμα: ' + err.message; }
  finally { e.target.value = ''; }
}

if (curUser && curUser.username) startApp();
function handlePastedTextImport() {
  const inp = document.getElementById('pasteTextInput');
  const stEl = document.getElementById('docParseStatus');
  if (!inp || !stEl) return;

  const raw = inp.value.trim();
  stEl.style.display = 'block';

  if (raw.length < 15) {
    stEl.style.color = '#b91c1c';
    stEl.textContent = '⚠️ Κάντε πρώτα επικόλληση (paste) του κειμένου παραχωρήσεων.';
    return;
  }

  const { sharedAda, sharedProt, items } = parseMultipleDecisions(raw, 'Επικόλληση Κειμένου');
  if (!items.length) {
    stEl.style.color = '#b91c1c';
    stEl.textContent = '⚠️ Δεν εντοπίστηκαν στοιχεία παραχωρήσεων στο κείμενο.';
    return;
  }

  pendingParsedItems = items;
  stEl.style.color = '#15803d';
  stEl.textContent = `✅ Βρέθηκαν ${items.length} παραχωρήσεις. Ελέγξτε τις στο παράθυρο επιβεβαίωσης.`;
  openDocReviewModal('Επικόλληση Κειμένου', sharedAda, sharedProt);
}
