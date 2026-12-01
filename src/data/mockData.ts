import {
  AdminManagedUser,
  AppNotification,
  DemoThreat,
  ProtectionModules,
  ScanRecord,
  SupportTicket,
} from '../types';

export const DEMO_FOLDERS = [
  { id: 'downloads', label: 'Downloads', path: 'C:\\Users\\Aarav\\Downloads', fileCount: 1420 },
  { id: 'documents', label: 'Documents', path: 'C:\\Users\\Aarav\\Documents', fileCount: 2850 },
  { id: 'browser-cache', label: 'Browser Cache', path: 'C:\\Users\\Aarav\\AppData\\Local\\BrowserCache', fileCount: 4310 },
  { id: 'system-core', label: 'System Core', path: 'C:\\Windows\\System32', fileCount: 6180 },
  { id: 'temp-files', label: 'Temporary Files', path: 'C:\\Users\\Aarav\\AppData\\Temp', fileCount: 980 },
  { id: 'external-usb', label: 'External USB Drive (E:)', path: 'E:\\PortableBackup', fileCount: 1760 },
];

export const SAMPLE_DEMO_THREATS: DemoThreat[] = [
  {
    id: 'thr-1',
    name: 'EICAR-Standard-Signature.bin',
    severity: 'Low',
    path: 'C:\\Users\\Aarav\\Downloads\\archive_pack.zip',
    category: 'Unwanted Archive Signature',
    status: 'Quarantined',
  },
  {
    id: 'thr-2',
    name: 'Adware.GenericPopup.B',
    severity: 'Medium',
    path: 'C:\\Users\\Aarav\\AppData\\Temp\\bundle_installer.exe',
    category: 'Adware / PUP',
    status: 'Quarantined',
  },
  {
    id: 'thr-3',
    name: 'Trojan.Heuristic.Macro',
    severity: 'High',
    path: 'E:\\PortableBackup\\invoice_macro.docm',
    category: 'Heuristic Malware',
    status: 'Quarantined',
  },
  {
    id: 'thr-4',
    name: 'TrackingCookie.SessionBeacon',
    severity: 'Low',
    path: 'C:\\Users\\Aarav\\AppData\\Local\\BrowserCache\\beacon_09.dat',
    category: 'Privacy Tracker',
    status: 'Quarantined',
  },
];

export const DEFAULT_PROTECTION_MODULES: ProtectionModules = {
  realTimeGuard: true,
  webShield: true,
  ransomwareShield: true,
  firewallMonitor: true,
  cloudHeuristics: true,
  usbInspector: false,
};

export function createInitialScanHistory(userId: string): ScanRecord[] {
  const now = Date.now();
  return [
    {
      id: 'scan-init-1',
      userId,
      scanType: 'Quick Scan',
      filesScanned: 18420,
      threatsDetected: 0,
      safeFiles: 18420,
      durationSeconds: 10,
      scanStatus: 'completed',
      targetPaths: ['Memory', 'Startup', 'Critical Folders'],
      threats: [],
      isSimulated: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
    },
    {
      id: 'scan-init-2',
      userId,
      scanType: 'Full Scan',
      filesScanned: 142890,
      threatsDetected: 2,
      safeFiles: 142888,
      durationSeconds: 20,
      scanStatus: 'threats_found',
      targetPaths: ['Full System'],
      threats: [SAMPLE_DEMO_THREATS[0], SAMPLE_DEMO_THREATS[1]],
      isSimulated: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 32).toISOString(),
    },
    {
      id: 'scan-init-3',
      userId,
      scanType: 'Custom Scan',
      filesScanned: 5730,
      threatsDetected: 0,
      safeFiles: 5730,
      durationSeconds: 8,
      scanStatus: 'completed',
      targetPaths: ['Downloads', 'Browser Cache'],
      threats: [],
      isSimulated: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
    },
  ];
}

export function createInitialNotifications(): AppNotification[] {
  const now = Date.now();
  return [
    {
      id: 'notif-1',
      title: 'Real-Time Protection Active',
      message: 'All core ShieldX endpoint shields are running normally.',
      type: 'info',
      read: false,
      createdAt: new Date(now - 1000 * 60 * 15).toISOString(),
    },
    {
      id: 'notif-2',
      title: 'Threat Definitions Updated',
      message: 'Cloud signature database v2026.12.01 synced automatically.',
      type: 'success',
      read: false,
      createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
    },
    {
      id: 'notif-3',
      title: 'Full System Scan Completed',
      message: '2 suspicious items were isolated in quarantine during your last full scan.',
      type: 'warning',
      read: true,
      createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
    },
  ];
}

export const INITIAL_ADMIN_USERS: AdminManagedUser[] = [
  {
    id: 'usr-101',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@shieldx.io',
    planName: 'PREMIUM',
    billingCycle: 'monthly',
    status: 'active',
    totalScans: 14,
    lastActive: '2 mins ago',
    joinedAt: '2026-09-14',
  },
  {
    id: 'usr-102',
    fullName: 'Priya Nair',
    email: 'priya.nair@fintechlabs.in',
    planName: 'FAMILY',
    billingCycle: 'yearly',
    status: 'active',
    totalScans: 28,
    lastActive: '18 mins ago',
    joinedAt: '2026-08-22',
  },
  {
    id: 'usr-103',
    fullName: 'Rohan Kulkarni',
    email: 'rohan.k@cloudops.io',
    planName: 'PERSONAL',
    billingCycle: 'monthly',
    status: 'active',
    totalScans: 9,
    lastActive: '1 hour ago',
    joinedAt: '2026-10-05',
  },
  {
    id: 'usr-104',
    fullName: 'Ananya Verma',
    email: 'ananya.v@designstudio.in',
    planName: 'FREE',
    billingCycle: 'monthly',
    status: 'active',
    totalScans: 4,
    lastActive: '4 hours ago',
    joinedAt: '2026-11-01',
  },
  {
    id: 'usr-105',
    fullName: 'Vikram Patel',
    email: 'vikram.p@nexuscorp.in',
    planName: 'PREMIUM',
    billingCycle: 'yearly',
    status: 'active',
    totalScans: 31,
    lastActive: 'Yesterday',
    joinedAt: '2026-07-19',
  },
  {
    id: 'usr-106',
    fullName: 'Meera Iyer',
    email: 'meera.iyer@northstar.io',
    planName: 'PERSONAL',
    billingCycle: 'monthly',
    status: 'suspended',
    totalScans: 2,
    lastActive: '5 days ago',
    joinedAt: '2026-10-27',
  },
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-1042',
    userId: 'usr-101',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@shieldx.io',
    subject: 'Question about Family Plan profile slots',
    message: 'How do I assign device profiles across our household laptops?',
    status: 'resolved',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: 'TKT-1048',
    userId: 'usr-102',
    name: 'Priya Nair',
    email: 'priya.nair@fintechlabs.in',
    subject: 'Annual billing receipt download',
    message: 'Where can I download my latest annual subscription statement?',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
];

export const WEEKLY_TELEMETRY_DATA = [
  { day: 'Mon', scans: 4, threats: 0, filesK: 42 },
  { day: 'Tue', scans: 7, threats: 1, filesK: 118 },
  { day: 'Wed', scans: 5, threats: 0, filesK: 64 },
  { day: 'Thu', scans: 9, threats: 2, filesK: 165 },
  { day: 'Fri', scans: 6, threats: 0, filesK: 89 },
  { day: 'Sat', scans: 11, threats: 1, filesK: 210 },
  { day: 'Sun', scans: 8, threats: 0, filesK: 134 },
];

export const ADMIN_REVENUE_SERIES = [
  { month: 'Jul', mrr: 18400, users: 68, scans: 420 },
  { month: 'Aug', mrr: 24900, users: 94, scans: 615 },
  { month: 'Sep', mrr: 31200, users: 121, scans: 840 },
  { month: 'Oct', mrr: 42800, users: 165, scans: 1190 },
  { month: 'Nov', mrr: 53600, users: 208, scans: 1520 },
  { month: 'Dec', mrr: 64250, users: 248, scans: 1890 },
];

export const FICTIONAL_TESTIMONIALS = [
  {
    name: 'Riya Deshmukh',
    role: 'Security Operations Lead, FinEdge',
    quote:
      'ShieldX gives our team immediate visibility into endpoint posture, rapid custom scans, and effortless subscription management across every workstation.',
    plan: 'Premium Plan',
  },
  {
    name: 'Siddharth Menon',
    role: 'IT Infrastructure Manager, CloudScale',
    quote:
      'Lightweight on system resources yet thorough during deep scans. Managing five household devices from one unified Family dashboard is seamless.',
    plan: 'Family Plan',
  },
  {
    name: 'Neha Kapoor',
    role: 'Principal Product Engineer',
    quote:
      'Zero clutter, instant threat quarantine, and transparent billing controls. ShieldX feels like cybersecurity built for modern teams.',
    plan: 'Personal Plan',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How does ShieldX protect my devices without slowing them down?',
    answer:
      'ShieldX combines lightweight local signature checks with cloud-assisted heuristic intelligence, keeping CPU and memory overhead minimal during Quick, Full, and Custom scans.',
  },
  {
    question: 'What is the difference between Quick Scan, Full Scan, and Custom Scan?',
    answer:
      'Quick Scan inspects active memory, startup entries, and high-risk paths in seconds. Full Scan performs a deep multi-stage audit across the entire system, while Custom Scan targets specific folders or external drives you choose.',
  },
  {
    question: 'How is yearly billing priced compared to monthly plans?',
    answer:
      'All paid plans (Personal, Premium, and Family) include an automatic 20% discount when billed annually. You can switch between monthly and yearly billing anytime from your Subscription page.',
  },
  {
    question: 'Which payment methods are supported during checkout?',
    answer:
      'ShieldX supports Credit Cards, Debit Cards, UPI, and Net Banking, with instant subscription activation and downloadable billing statements.',
  },
  {
    question: 'Can I upgrade or cancel my ShieldX subscription anytime?',
    answer:
      'Yes. You can upgrade, downgrade, or cancel directly from your Subscription & Billing dashboard with zero hidden cancellation fees.',
  },
];
