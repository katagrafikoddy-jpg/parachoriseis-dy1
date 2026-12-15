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
// Ο Δήμαρχος έχει πρόσβαση στην καρτέλα ραντεβού για να εγκρίνει/ορίζει ώρα, χωρίς τη φόρμα δημιουργίας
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
  const dot = ok ? '🟢
