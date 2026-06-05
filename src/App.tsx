import React, { useState, useEffect, useMemo } from 'react';
import { auth, googleProvider } from './firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

// --- TYPO-TOLERANT NORMALIZATION HELPER ---
const isAccommodation = (type: string) => {
  if (!type) return false;
  const normalized = type.toLowerCase().trim();
  return normalized.includes('accom') || normalized.includes('food') || normalized.includes('resident');
};

// --- HOSTEL ROOM DEFINITIONS & CAPACITY RULES ---
const ALL_ROOMS = [
  "101", "102", "103", "104", "105", "106", "107", "108", "109", "110",
  "201", "202", "203", "204", "205", "206", "207", "208", "209", "210",
  "301", "302", "303"
];

const getRoomCapacity = (roomNo: string) => {
  return ['110', '210', '302', '303'].includes(roomNo) ? 6 : 3;
};

const getRoomStatusLabel = (roomNo: string, studentsList: any[], excludeStudentId?: string) => {
  const cap = getRoomCapacity(roomNo);
  const count = studentsList.filter(s => s.room === roomNo && s.id !== excludeStudentId && isAccommodation(s.studentType)).length;
  const isFull = count >= cap;
  return {
    isFull,
    label: `${roomNo} (Occupancy: ${count}/${cap})${isFull ? ' - [FULL]' : ''}`
  };
};

function A1HostelLogo({ className = "h-12 w-auto" }) {
  return (
    <svg viewBox="0 0 220 180" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Chimney */}
      <path d="M 55 42 L 55 58 L 65 58 L 65 30 Z" fill="white" />
      
      {/* Roof */}
      <path d="M 25 90 L 105 35 L 185 90" stroke="white" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* 4-Paned Window */}
      <g fill="white">
        <rect x="94" y="65" width="9" height="9" rx="1.5" />
        <rect x="107" y="65" width="9" height="9" rx="1.5" />
        <rect x="94" y="78" width="9" height="9" rx="1.5" />
        <rect x="107" y="78" width="9" height="9" rx="1.5" />
      </g>
      
      {/* Bed Frame & Details (Warm Yellow #FFC300 as shown in IMG_2410.JPG) */}
      <rect x="48" y="98" width="10" height="66" rx="5" fill="#FFC300" />
      <rect x="152" y="98" width="10" height="66" rx="5" fill="#FFC300" />
      <rect x="58" y="141" width="94" height="8" rx="4" fill="#FFC300" />
      <rect x="68" y="117" width="24" height="14" rx="6" transform="rotate(-15 68 117)" fill="#FFC300" />
      <rect x="95" y="129" width="56" height="12" rx="5" fill="#FFC300" />
    </svg>
  );
}

function Footer({ onNavigate, isLoggedIn, role }) {
  return (
    <footer className="bg-black text-slate-400 border-t border-slate-900 mt-12 py-12 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <A1HostelLogo className="h-10 w-auto" />
            <div className="flex flex-col leading-tight">
              <span className="text-[#FFC300] text-lg font-black">A1 BOYS</span>
              <span className="text-white text-xs font-bold tracking-wider">HOSTEL</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Premium student living & automated mess compliance. Designed for portion scheduling, waste-minimization, and transparent ledger audits.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-white text-xs uppercase font-extrabold tracking-wider border-b border-slate-900 pb-2">
            System Modules
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => onNavigate('landing')} className="hover:text-[#FFC300] transition-colors">Home Portal</button>
            </li>
            {isLoggedIn ? (
              <li>
                <button onClick={() => onNavigate('app')} className="hover:text-[#FFC300] transition-colors">Active Dashboard ({role === 'admin' ? 'Warden' : 'Student'})</button>
              </li>
            ) : (
              <>
                <li>
                  <button onClick={() => onNavigate('login')} className="hover:text-[#FFC300] transition-colors">Login Portal</button>
                </li>
                <li>
                  <button onClick={() => onNavigate('signup')} className="hover:text-[#FFC300] transition-colors">Register Profile</button>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-white text-xs uppercase font-extrabold tracking-wider border-b border-slate-900 pb-2">
            Hostel Desk Office
          </h4>
          <ul className="space-y-2 text-xs text-slate-500">
            <li className="flex items-center gap-2">📍 <a href="https://maps.app.goo.gl/25QuCNZgXfUMsxZi8" target="_blank" rel="noopener noreferrer" className="hover:text-[#FFC300] transition-colors">Hostel Location Map Link</a></li>
            <li className="flex flex-col gap-1.5 pt-1">
              <span className="flex items-center gap-2">📞 Warden 1: +91 6305188982</span>
              <span className="flex items-center gap-2">📞 Warden 2: +91 6300020173</span>
            </li>
            <li className="flex items-center gap-2 pt-1">✉️ <a href="mailto:Charan270206@gmail.com" className="hover:text-[#FFC300] transition-colors">Charan270206@gmail.com</a></li>
          </ul>
        </div>

        <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-900">
          <h4 className="text-[#FFC300] text-xs uppercase font-extrabold tracking-wider flex items-center gap-1.5">
            <span className="animate-pulse h-2 w-2 rounded-full bg-red-500"></span> Emergency Support
          </h4>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            For medical services, room safety, or security desk dispatches, contact:
          </p>
          <div className="pt-2">
            <a href="tel:+916300020173" className="inline-flex items-center gap-1.5 bg-red-950/40 border border-red-900 text-red-400 px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-red-900 hover:text-white transition-all">
              📞 Hotline: +91 63000 20173
            </a>
          </div>
        </div>

      </div>

      <div className="max-w-6xl mx-auto mt-12 pt-6 border-t border-slate-950 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
        <span>© 2026 A1 Boys Hostel Management System. All Rights Reserved.</span>
        <div className="flex gap-4">
          <span className="hover:text-[#FFC300] cursor-pointer">Terms of Living</span>
          <span>•</span>
          <span className="hover:text-[#FFC300] cursor-pointer">Mess Guidelines</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState('admin');
  const [selectedStudentId, setSelectedStudentId] = useState("A1-2026-001");
  
  // Loaded from Database
  const [students, setStudents] = useState<any[]>([]);
  const [messMenu, setMessMenu] = useState<any>({});
  const [notices, setNotices] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [mealSkips, setMealSkips] = useState<any[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<any[]>([]);
  
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterHostelFee, setFilterHostelFee] = useState('all');
  const [filterStudentType, setFilterStudentType] = useState('all');
  const [filterRoom, setFilterRoom] = useState('all');
  const [toasts, setToasts] = useState<any[]>([]);
  const [visualSelectedRoom, setVisualSelectedRoom] = useState('101');
  
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [isFeeUpdateModalOpen, setIsFeeUpdateModalOpen] = useState(false);
  const [feeTargetStudent, setFeeTargetStudent] = useState<any>(null);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '', userType: 'student' });
  const [forgotPasswordForm, setForgotPasswordForm] = useState({ email: '', contact: '', newPassword: '' });
  const [signupForm, setSignupForm] = useState({
    name: '', email: '', contact: '', password: '', userType: 'student',
    studentType: 'Accommodation & Food', room: '', year: '1st Year', dateOfJoining: '2026-01-01'
  });

  const [studentForm, setStudentForm] = useState({
    name: '', email: '', contact: '', parentName: '', parentContact: '',
    studentType: 'Accommodation & Food', room: '', year: '1st Year', dateOfJoining: '2026-01-01'
  });
  
  const [selectedLedgerMonthId, setSelectedLedgerMonthId] = useState('');
  const [ledgerMonthForm, setLedgerMonthForm] = useState({
    status: 'Unpaid',
    txRef: ''
  });
  const [fineForm, setFineForm] = useState({ amount: '', reason: '' });

  const [noticeForm, setNoticeForm] = useState({ title: '', content: '', type: 'info' });
  const [mealRating, setMealRating] = useState({ rating: 5, comment: '', mealType: 'Breakfast' });
  const [studentComplaint, setStudentComplaint] = useState({ category: 'Plumbing', title: '', description: '' });

  // Fetch all databases states on load
  const loadDatabaseData = async () => {
    try {
      const [resStudents, resMenu, resNotices, resFeedback, resComplaints, resSkips, resNotifications] = await Promise.all([
        fetch('/api/students').then(r => r.json()),
        fetch('/api/mess-menu').then(r => r.json()),
        fetch('/api/notices').then(r => r.json()),
        fetch('/api/feedback').then(r => r.json()),
        fetch('/api/complaints').then(r => r.json()),
        fetch('/api/meal-skips').then(r => r.json()),
        fetch('/api/admin/notifications').then(r => r.json())
      ]);

      setStudents(resStudents);
      setMessMenu(resMenu);
      setNotices(resNotices);
      setFeedback(resFeedback);
      setComplaints(resComplaints);
      setMealSkips(resSkips);
      setAdminNotifications(resNotifications);
    } catch (err) {
      console.error("Error connecting to database API:", err);
    }
  };

  useEffect(() => {
    loadDatabaseData();
  }, []);

  const activeStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || students[0] || {
      id: "Demo", name: "Guest User", email: "", contact: "", parentName: "", parentContact: "",
      studentType: "Accommodation & Food", room: "101", year: "1st Year",
      dateOfJoining: "2026-01-01", avatarColor: "from-amber-400 to-amber-600", messEnrolled: true,
      monthlyLedger: [], transactions: []
    };
  }, [students, selectedStudentId]);

  const [profileForm, setProfileForm] = useState({ contact: '', parentName: '', parentContact: '', password: '' });

  useEffect(() => {
    if (activeStudent && activeStudent.id !== "Demo") {
      setProfileForm({
        contact: activeStudent.contact || '',
        parentName: activeStudent.parentName || '',
        parentContact: activeStudent.parentContact || '',
        password: ''
      });
    }
  }, [activeStudent]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || activeStudent.id === "Demo") return;
    
    try {
      const response = await fetch(`/api/students/${activeStudent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...activeStudent,
          contact: profileForm.contact,
          parentName: profileForm.parentName,
          parentContact: profileForm.parentContact,
          password: profileForm.password || undefined
        })
      });

      if (!response.ok) throw new Error("Failed to update profile");
      
      addToast("Profile settings updated successfully!", "success");
      setProfileForm(prev => ({ ...prev, password: '' }));
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addToast = (message: string, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotPasswordForm.email) {
      addToast("Please enter your email.", "error");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, forgotPasswordForm.email);
      addToast("Password reset email sent! Check your inbox.", "success");
      setCurrentScreen('login');
      setForgotPasswordForm({ email: '', contact: '', newPassword: '' });
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      addToast("Please fill in all details.", "error");
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
          userType: loginForm.userType
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Authentication failed");
      }

      const data = await response.json();
      setRole(data.role);
      setIsLoggedIn(true);
      setCurrentScreen('app');

      if (data.role === 'admin') {
        setActiveTab('dashboard');
        addToast("Successfully authorized as Warden!", "success");
      } else {
        setSelectedStudentId(data.user.id);
        addToast(`Welcome back, ${data.user.name}!`, "success");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, name: user.displayName })
      });
      
      if (!response.ok) throw new Error("Failed to authenticate with server");
      
      const data = await response.json();
      
      if (data.exists) {
        setRole(data.role);
        setIsLoggedIn(true);
        setCurrentScreen('app');
        if (data.role === 'admin') {
          setActiveTab('dashboard');
          addToast("Successfully authorized as Warden!", "success");
        } else {
          setSelectedStudentId(data.user.id);
          addToast(`Welcome back, ${data.user.name}!`, "success");
        }
      } else {
        // Needs onboarding
        setSignupForm(prev => ({ ...prev, name: user.displayName || '', email: user.email || '' }));
        setCurrentScreen('onboarding');
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupForm.contact || !signupForm.room) {
      addToast("Please fill in all details.", "error");
      return;
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...signupForm,
          password: signupForm.password || 'google-auth-no-password'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Onboarding failed");
      }

      const data = await response.json();
      setRole(data.role);
      setIsLoggedIn(true);
      setCurrentScreen('app');
      
      if (data.role === 'admin') {
        setActiveTab('dashboard');
        addToast("Warden account initialized!", "success");
      } else {
        setSelectedStudentId(data.user.id);
        addToast(`Welcome ${data.user.name}, you are all set!`, "success");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const generateMonthlyLedger = (joiningDate: string, isResident: boolean) => {
    const monthsList = [
      "January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026"
    ];
    
    const joinMonthIndex = joiningDate ? parseInt(joiningDate.split('-')[1], 10) - 1 : 0;
    const monthlyRate = isResident ? 6000 : 2500;
    
    const ledger: any[] = [];
    for (let i = joinMonthIndex; i < monthsList.length; i++) {
      if (monthsList[i]) {
        ledger.push({
          monthName: monthsList[i],
          amountDue: monthlyRate,
          status: "Unpaid"
        });
      }
    }
    return ledger;
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const allowedAdmins = ["charan270206@gmail.com", "reddyavrakesh@gmail.com"];
    if (signupForm.userType === 'admin' && !allowedAdmins.includes(signupForm.email.toLowerCase().trim())) {
      addToast("Only authorized hostel emails can register as Warden.", "error");
      return;
    }

    if (!signupForm.email || !signupForm.password || (signupForm.userType === 'student' && !signupForm.name)) {
      addToast("Please fill in the required fields.", "error");
      return;
    }

    const normalizedType = isAccommodation(signupForm.studentType) ? 'Accommodation & Food' : 'Mess Only';
    const isResident = isAccommodation(normalizedType);

    const payload = {
      userType: signupForm.userType,
      email: signupForm.email,
      password: signupForm.password,
      name: signupForm.name || "Warden User",
      contact: signupForm.contact || "+91 99999 88888",
      studentType: normalizedType,
      room: !isResident ? 'N/A' : (signupForm.room || "101"),
      year: signupForm.year,
      dateOfJoining: signupForm.dateOfJoining || "2026-01-01"
    };

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Registration failed");
      }

      const data = await response.json();
      setRole(data.role);
      setIsLoggedIn(true);
      setCurrentScreen('app');

      if (data.role === 'admin') {
        setActiveTab('dashboard');
        addToast("Warden account synced! Warden status granted.", "success");
      } else {
        const alertMsg = `Self-Registration Alert: ${signupForm.name} joined as a ${normalizedType} student (${!isResident ? 'Day Scholar' : 'Room ' + (signupForm.room || "101")}).`;
        await fetch('/api/admin/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: alertMsg, date: "Just Now" })
        });

        await loadDatabaseData();
        setSelectedStudentId(data.user.id);
        addToast(`Registration Successful! Welcome to A1, ${signupForm.name}!`, "success");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const triggerLogout = () => {
    setIsLoggedIn(false);
    setCurrentScreen('landing');
    addToast("Logged out successfully.", "info");
  };

  const handleStudentFormChange = (updatedFields: any) => {
    setStudentForm(prev => {
      const merged = { ...prev, ...updatedFields };
      if (isAccommodation(merged.studentType)) {
        if (!isAccommodation(prev.studentType)) {
          merged.room = '';
        }
      } else {
        merged.room = 'N/A';
      }
      return merged;
    });
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.name || !studentForm.email) {
      addToast("Please fill in all primary fields.", "error");
      return;
    }
    const isResident = isAccommodation(studentForm.studentType);
    if (isResident && (!studentForm.room || studentForm.room === 'N/A')) {
      addToast("Please assign a room number for resident student.", "error");
      return;
    }

    const availableGradients = [
      "from-amber-400 to-amber-600",
      "from-indigo-400 to-indigo-600",
      "from-rose-400 to-rose-600",
      "from-emerald-400 to-emerald-600"
    ];
    const randGradient = availableGradients[Math.floor(Math.random() * availableGradients.length)];
    const normalizedType = isResident ? 'Accommodation & Food' : 'Mess Only';

    if (editingStudent) {
      const ledgerChanged = editingStudent.dateOfJoining !== studentForm.dateOfJoining || editingStudent.studentType !== normalizedType;
      const payload: any = {
        ...studentForm,
        studentType: normalizedType
      };

      if (ledgerChanged) {
        payload.monthlyLedger = generateMonthlyLedger(studentForm.dateOfJoining, isResident);
      }

      try {
        const response = await fetch(`/api/students/${editingStudent.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Update failed");

        addToast("Student record updated successfully!", "success");
        setIsStudentModalOpen(false);
        setEditingStudent(null);
        await loadDatabaseData();
      } catch (err: any) {
        addToast(err.message, "error");
      }
    } else {
      const newId = `A1-2026-0${students.length + 1}`;
      const payload = {
        ...studentForm,
        id: newId,
        studentType: normalizedType,
        avatarColor: randGradient,
        monthlyLedger: generateMonthlyLedger(studentForm.dateOfJoining, isResident)
      };

      try {
        const response = await fetch('/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Creation failed");

        addToast("New student registered successfully!", "success");
        setIsStudentModalOpen(false);
        await loadDatabaseData();
      } catch (err: any) {
        addToast(err.message, "error");
      }
    }
  };

  const handleEditClick = (student: any) => {
    setEditingStudent(student);
    setStudentForm({
      name: student.name,
      email: student.email,
      contact: student.contact,
      parentName: student.parentName,
      parentContact: student.parentContact,
      studentType: student.studentType || 'Accommodation & Food',
      room: student.room,
      year: student.year,
      dateOfJoining: student.dateOfJoining || '2026-01-01'
    });
    setIsStudentModalOpen(true);
  };

  const handleDeleteStudent = async (id: string) => {
    if (window.confirm("Delete this student profile from the hostel roster?")) {
      try {
        const response = await fetch(`/api/students/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error("Delete failed");

        addToast("Student record removed from hostel ledger.", "warning");
        await loadDatabaseData();
      } catch (err: any) {
        addToast(err.message, "error");
      }
    }
  };

  const handleOpenFeeModal = (student: any) => {
    setFeeTargetStudent(student);
    const firstUnpaidMonth = student.monthlyLedger.find((m: any) => m.status === 'Unpaid') || student.monthlyLedger[0];
    
    if (firstUnpaidMonth) {
      setSelectedLedgerMonthId(firstUnpaidMonth.id);
      setLedgerMonthForm({
        status: firstUnpaidMonth.status,
        txRef: firstUnpaidMonth.txRef || ''
      });
    } else {
      setSelectedLedgerMonthId('');
      setLedgerMonthForm({ status: 'Paid', txRef: '' });
    }
    
    setIsFeeUpdateModalOpen(true);
  };

  const handleLedgerMonthChange = (monthId: string) => {
    setSelectedLedgerMonthId(monthId);
    const targetMonth = feeTargetStudent.monthlyLedger.find((m: any) => m.id === monthId);
    if (targetMonth) {
      setLedgerMonthForm({
        status: targetMonth.status,
        txRef: targetMonth.txRef || ''
      });
    }
  };

  const handleSaveFeeUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeTargetStudent || !selectedLedgerMonthId) return;

    const targetMonthBefore = feeTargetStudent.monthlyLedger.find((m: any) => m.id === selectedLedgerMonthId);
    const markedPaidNow = ledgerMonthForm.status === 'Paid' && targetMonthBefore.status !== 'Paid';

    try {
      const response = await fetch(`/api/ledger-month/${selectedLedgerMonthId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: ledgerMonthForm.status,
          txRef: ledgerMonthForm.txRef,
          paymentDate: ledgerMonthForm.status === 'Paid' ? new Date().toISOString().split('T')[0] : null
        })
      });

      if (!response.ok) throw new Error("Ledger update failed");

      if (markedPaidNow) {
        // Log transaction log
        await fetch(`/api/students/${feeTargetStudent.id}/transactions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: `Monthly Fee: ${targetMonthBefore.monthName}`,
            amount: targetMonthBefore.amountDue,
            date: new Date().toISOString().split('T')[0],
            ref: ledgerMonthForm.txRef || `A1-WDR-MANUAL`,
            status: "Success"
          })
        });
      }

      addToast(`Ledger updated successfully for ${feeTargetStudent.name}`, "success");
      setIsFeeUpdateModalOpen(false);
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.content) {
      addToast("Please fill out the notice title and body.", "error");
      return;
    }

    try {
      const response = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: noticeForm.title,
          content: noticeForm.content,
          type: noticeForm.type,
          date: new Date().toISOString().split('T')[0]
        })
      });

      if (!response.ok) throw new Error("Failed to post announcement");

      setIsNoticeModalOpen(false);
      setNoticeForm({ title: '', content: '', type: 'info' });
      addToast("New announcement pinned to board!", "success");
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleDeleteNotice = async (id: number) => {
    try {
      const response = await fetch(`/api/notices/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error("Delete failed");

      addToast("Announcement removed.", "info");
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleMenuUpdate = async (day: string, mealType: string, value: string) => {
    try {
      const response = await fetch('/api/mess-menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day, mealType, value })
      });

      if (!response.ok) throw new Error("Update failed");

      addToast(`Menu updated for ${day} ${mealType}`, "success");
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleToggleSkipMeal = async (mealType: string) => {
    try {
      const response = await fetch('/api/meal-skips/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: activeStudent.id, mealType, date: "Today" })
      });

      if (!response.ok) throw new Error("Meal skip operation failed");

      const res = await response.json();
      if (res.action === 'removed') {
        addToast(`Opted back into ${mealType} meal!`, "success");
      } else {
        addToast(`Opted out of ${mealType}. Kitchen updated.`, "warning");
      }
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };



  const handlePostFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealRating.comment) {
      addToast("Please write a small comment on your rating", "error");
      return;
    }

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: activeStudent.name,
          meal: `${mealRating.mealType} (${messMenu[getCurrentDay()]?.[mealRating.mealType]})`,
          rating: Number(mealRating.rating),
          comment: mealRating.comment,
          date: "Today"
        })
      });

      if (!response.ok) throw new Error("Posting feedback failed");

      addToast("Thank you for rating today's meal!", "success");
      setMealRating({ rating: 5, comment: '', mealType: 'Breakfast' });
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handlePostComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentComplaint.title || !studentComplaint.description) {
      addToast("Please fill in the complaint details.", "error");
      return;
    }

    try {
      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: activeStudent.id,
          studentName: activeStudent.name,
          category: studentComplaint.category,
          room: activeStudent.room,
          title: studentComplaint.title,
          description: studentComplaint.description,
          date: new Date().toISOString().split('T')[0],
          status: "Pending"
        })
      });

      if (!response.ok) throw new Error("Complaint submission failed");

      setStudentComplaint({ category: 'Plumbing', title: '', description: '' });
      addToast("Complaint filed successfully! Warden notified.", "success");
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleUpdateComplaintStatus = async (complaintId: number, nextStatus: string) => {
    try {
      const response = await fetch(`/api/complaints/${complaintId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!response.ok) throw new Error("Status update failed");

      addToast(`Complaint status updated to: ${nextStatus}`, "info");
      await loadDatabaseData();
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleExportCSV = (reportType: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    if (reportType === 'students') {
      csvContent += "ID,Name,Email,Type,Room,Year,Date of Joining,Outstanding Dues\n";
      students.forEach(s => {
        const outstanding = s.monthlyLedger.reduce((sum: number, m: any) => m.status === 'Unpaid' ? sum + m.amountDue : sum, 0);
        csvContent += `${s.id},"${s.name}",${s.email},"${s.studentType}",${s.room},${s.year},${s.dateOfJoining},₹${outstanding}\n`;
      });
    } else if (reportType === 'prep') {
      csvContent += "Meal Type,Menu Item,Total Active Students,Skips Today,Final Headcount\n";
      const today = getCurrentDay();
      const menuToday = messMenu[today] || {};
      const activeMessMembers = students.filter(s => s.messEnrolled).length;
      Object.keys(menuToday).forEach(meal => {
        const skippedCount = mealSkips.filter(s => s.mealType === meal).length;
        csvContent += `"${meal}","${menuToday[meal]}",${activeMessMembers},${skippedCount},${activeMessMembers - skippedCount}\n`;
      });
    } else if (reportType === 'defaulters') {
      csvContent += "ID,Name,Type,Room,Unpaid Months,Outstanding Dues\n";
      students.forEach(s => {
        const unpaidMonths = s.monthlyLedger.filter((m: any) => m.status === 'Unpaid');
        const outstanding = unpaidMonths.reduce((sum: number, m: any) => sum + m.amountDue, 0);
        if (outstanding > 0) {
          const monthsStr = unpaidMonths.map((m: any) => m.monthName).join('; ');
          csvContent += `${s.id},"${s.name}","${s.studentType}",${s.room},"${monthsStr}",${outstanding}\n`;
        }
      });
    } else if (reportType === 'monthly_report') {
      // Matches PDF format: Room No, S.No, Name, Phone No, Paid Amount, Date, Receipt No, Mode, Balance
      csvContent += "A1 Boys Hostel,,,,,,,,\n";
      csvContent += "June,,,,,,,,\n";
      csvContent += "Room No,S.No,Name,Phone No,Paid Amount,Date,Receipt No,Mode,Balance\n";

      ALL_ROOMS.forEach(roomNo => {
        const roomOccupants = students.filter(s => s.room === roomNo && isAccommodation(s.studentType));
        const cap = getRoomCapacity(roomNo);
        // Draw standard room capacity rows, but expand if there are over-capacity students (e.g. 103, 303)
        const displayRows = Math.max(cap, roomOccupants.length);

        for (let idx = 0; idx < displayRows; idx++) {
          const s = roomOccupants[idx];
          const roomCol = idx === 0 ? roomNo : "";
          const sno = idx + 1;

          if (s) {
            const juneLedger = s.monthlyLedger?.find((m: any) => m.monthName.includes('June'));
            let paidAmount = "";
            let paymentDate = "";
            let receiptNo = "";
            let mode = "";
            let balance = "";

            if (juneLedger) {
              if (juneLedger.status === 'Paid') {
                paidAmount = juneLedger.amountDue.toString();
                paymentDate = juneLedger.paymentDate || "";
                receiptNo = juneLedger.txRef || "";
                
                if (receiptNo) {
                  const upperRef = receiptNo.toUpperCase();
                  if (upperRef.includes('UPI')) mode = 'UPI';
                  else if (upperRef.includes('NET')) mode = 'NetBanking';
                  else if (upperRef.includes('CASH')) mode = 'Cash';
                  else mode = 'UPI';
                } else {
                  mode = 'UPI';
                }
                balance = "0";
              } else {
                paidAmount = "0";
                paymentDate = "";
                receiptNo = "";
                mode = "";
                balance = juneLedger.amountDue.toString();
              }
            }

            const cleanName = s.name.replace(/"/g, '""');
            csvContent += `"${roomCol}",${sno},"${cleanName}","${s.contact}",${paidAmount},"${paymentDate}","${receiptNo}","${mode}",${balance}\n`;
          } else {
            csvContent += `"${roomCol}",${sno},"","","","","","",""\n`;
          }
        }
        // Blank row separator between rooms to match visual design in PDF
        csvContent += ",,,,,,,,\n";
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const fileName = reportType === 'monthly_report' 
      ? 'A1_BOYS_HOSTEL_June.csv' 
      : `A1_boys_hostel_${reportType}_${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast("Export complete! CSV downloaded successfully.", "success");
  };

  function getCurrentDay() {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const d = new Date();
    return days[d.getDay()];
  }

  const stats = useMemo(() => {
    const totalCapacity = 100;
    const occupied = students.filter(s => isAccommodation(s.studentType)).length;
    const available = totalCapacity - occupied;
    
    const totalDues = students.reduce((acc, student) => {
      const unpaidSum = student.monthlyLedger.reduce((sum: number, month: any) => {
        return month.status === 'Unpaid' ? sum + month.amountDue : sum;
      }, 0);
      return acc + unpaidSum;
    }, 0);
    
    const today = getCurrentDay();
    const activeMessUsers = students.filter(s => s.messEnrolled).length;
    const totalSkipsToday = mealSkips.length;
    const estimatedKgsSaved = (totalSkipsToday * 0.35).toFixed(2);
    
    const accommodationCount = students.filter(s => isAccommodation(s.studentType)).length;
    const messOnlyCount = students.filter(s => !isAccommodation(s.studentType)).length;

    return {
      totalCapacity,
      occupied,
      available,
      totalDues,
      activeMessUsers,
      today,
      totalSkipsToday,
      estimatedKgsSaved,
      accommodationCount,
      messOnlyCount
    };
  }, [students, mealSkips]);

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = 
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.room.includes(searchQuery) ||
        student.year.toLowerCase().includes(searchQuery.toLowerCase());
      
      const unpaidMonths = student.monthlyLedger.filter((m: any) => m.status === 'Unpaid');
      const hasOutstanding = unpaidMonths.length > 0;
      
      let matchesHostel = true;
      if (filterHostelFee !== 'all') {
        if (filterHostelFee === 'Unpaid') matchesHostel = hasOutstanding;
        if (filterHostelFee === 'Paid') matchesHostel = !hasOutstanding;
      }

      let matchesType = filterStudentType === 'all' || 
        (filterStudentType === 'Accommodation & Food' && isAccommodation(student.studentType)) ||
        (filterStudentType === 'Mess Only' && !isAccommodation(student.studentType));

      let matchesRoom = filterRoom === 'all' || student.room === filterRoom;

      return matchesSearch && matchesHostel && matchesType && matchesRoom;
    });
  }, [students, searchQuery, filterHostelFee, filterStudentType, filterRoom]);

  const handleClearNotifications = async () => {
    try {
      const response = await fetch('/api/admin/notifications', { method: 'DELETE' });
      if (!response.ok) throw new Error("Clear notifications failed");
      await loadDatabaseData();
      addToast("Warden activity logs cleared.", "info");
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      <style>{`
        input, select, textarea {
          color: #0f172a !important; 
          background-color: #ffffff !important; 
        }
        
        .dark input, .dark select, .dark textarea {
          color: #f8fafc !important; 
          background-color: #1e293b !important; 
        }

        input::placeholder, textarea::placeholder {
          color: #94a3b8 !important; 
        }

        .dark input::placeholder, .dark textarea::placeholder {
          color: #64748b !important; 
        }

        select option {
          color: #0f172a !important;
          background-color: #ffffff !important;
        }

        .dark select option {
          color: #f8fafc !important;
          background-color: #1e293b !important;
        }

        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus,
        textarea:-webkit-autofill,
        textarea:-webkit-autofill:hover,
        textarea:-webkit-autofill:focus,
        select:-webkit-autofill,
        select:-webkit-autofill:hover,
        select:-webkit-autofill:focus {
          -webkit-text-fill-color: inherit !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>

      {/* Toast Notification Area */}
      <div className="fixed top-24 right-4 z-50 space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map(t => (
          <div key={t.id} className={`p-4 rounded-xl shadow-lg border text-sm flex items-center gap-3 animate-slide-in pointer-events-auto transition-all ${
            t.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 border-emerald-100 dark:border-emerald-900/50' :
            t.type === 'warning' ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-200 border-amber-100 dark:border-amber-900/50' :
            'bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 border-rose-100 dark:border-rose-900/50'
          }`}>
            {t.type === 'success' && <SuccessIcon />}
            {t.type === 'warning' && <WarningIcon />}
            {t.type === 'error' && <ErrorIcon />}
            <span className="flex-1">{t.message}</span>
          </div>
        ))}
      </div>

      {/* --- PUBLIC GLOBAL HEADER --- */}
      <header className="sticky top-0 z-40 bg-black text-white border-b border-slate-800 px-4 py-3 flex flex-wrap gap-4 items-center justify-between shadow-md">
        <div 
          className="flex items-center gap-3 cursor-pointer select-none" 
          onClick={() => {
            setCurrentScreen('landing');
            addToast("Session preserved. Welcome back to primary workspace.", "info");
          }}
        >
          <A1HostelLogo className="h-11 w-auto" />
          <div className="flex flex-col leading-tight">
            <div className="flex items-baseline gap-1">
              <span className="text-[#FFC300] text-xl font-bold tracking-tight">A1</span>
              <span className="text-white text-xs font-semibold tracking-wider">BOYS</span>
            </div>
            <span className="text-white text-sm font-semibold tracking-wide">HOSTEL</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
                <span className="text-[10px] uppercase font-black text-[#FFC300] px-2">
                  Session: {role === 'admin' ? "Warden" : "Student Portal"}
                </span>
                

              </div>

              <button
                onClick={() => {
                  setCurrentScreen('app');
                  addToast("Entering dashboard console...", "success");
                }}
                className="bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-extrabold px-3.5 py-2 rounded-xl transition-all"
              >
                Go to Dashboard
              </button>

              <button
                onClick={triggerLogout}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setLoginForm({ email: '', password: '', userType: 'student' });
                  setCurrentScreen('login');
                }}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${currentScreen === 'login' ? 'bg-[#FFC300] text-black' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setSignupForm({ name: '', email: '', contact: '', password: '', userType: 'student', studentType: 'Accommodation & Food', room: '', year: '1st Year', dateOfJoining: '2026-01-01' });
                  setCurrentScreen('signup');
                }}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${currentScreen === 'signup' ? 'bg-[#FFC300] text-black' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                Sign Up
              </button>
            </div>
          )}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 bg-slate-900 hover:bg-slate-800 rounded-xl transition-all border border-slate-800"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      {/* --- SCREEN 1: LANDING PAGE --- */}
      {currentScreen === 'landing' && (
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 animate-fade-in space-y-16">
          
          {isLoggedIn && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-2 text-emerald-400 text-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Active Session: Logged in as <strong className="text-white">{role === 'admin' ? 'Warden' : activeStudent.name}</strong></span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentScreen('app')}
                  className="bg-[#FFC300] hover:bg-amber-500 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all"
                >
                  Return to Active Workspace &rarr;
                </button>
                <button
                  onClick={triggerLogout}
                  className="bg-transparent hover:bg-slate-850 border border-slate-800 text-xs font-bold px-4 py-2 rounded-xl transition-all"
                >
                  Disconnect Session
                </button>
              </div>
            </div>
          )}

          <div className="text-center space-y-6 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-4 py-1.5 rounded-full text-xs font-bold text-[#FFC300]">
              ✨ Official Portal for A1 Boys Hostel Students & Wardens
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
              Premium Living. <br />
              <span className="text-[#FFC300]">Smart Dining Management.</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg">
              Manage student accommodation profiles, chronological monthly fees, live mess menu editors, and parent contacts securely synced.
            </p>
            
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              {isLoggedIn ? (
                <button
                  onClick={() => setCurrentScreen('app')}
                  className="bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold px-8 py-3.5 rounded-2xl shadow-lg transition-all flex items-center gap-2"
                >
                  <HomeIcon className="w-4 h-4" /> Go to Dashboard Console
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setCurrentScreen('login')}
                    className="bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold px-8 py-3.5 rounded-2xl shadow-lg transition-all flex items-center gap-2"
                  >
                    <UserIcon className="w-4 h-4" /> Go to Login Portal
                  </button>
                  <button
                    onClick={() => setCurrentScreen('signup')}
                    className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-white font-bold px-8 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-800 transition-all"
                  >
                    Register New Student
                  </button>
                </>
              )}
            </div>
          </div>

          {/* A1 Interactive Hostel Hub & Eco-Dining Map */}
          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl space-y-8 shadow-sm">
            <div className="text-center md:text-left space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-4">
              <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Live Real-time Residential Portal</span>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white">Interactive Room Bed Map & Eco-Dining Analytics</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Click any room in the floor plan to view live bed allocation. Select a vacant bed to register and reserve instantly.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Floor Plan Layout Map */}
              <div className="lg:col-span-7 space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Floor Layout Plan (Block A)</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ALL_ROOMS.map(roomNo => {
                    const roomOccupants = students.filter(s => s.room === roomNo && isAccommodation(s.studentType));
                    const isSelected = visualSelectedRoom === roomNo;
                    const cap = getRoomCapacity(roomNo);
                    const isFull = roomOccupants.length >= cap;

                    return (
                      <div
                        key={roomNo}
                        onClick={() => {
                          setVisualSelectedRoom(roomNo);
                          addToast(`Viewing Room ${roomNo} bed map`, 'info');
                        }}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between h-28 hover:scale-[1.02] ${
                          isSelected ? 'border-amber-500 bg-amber-500/5 shadow-md shadow-amber-500/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-slate-350 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-extrabold text-lg text-slate-800 dark:text-white">Room {roomNo}</span>
                          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                            isFull ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'
                          }`}>
                            {isFull ? 'FULL' : 'VACANT'}
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 block font-medium">{cap === 6 ? '6 Sharing' : '3 Sharing'}</span>
                          {/* Bed Indicators */}
                          <div className="flex flex-wrap gap-1 pt-1">
                            {Array.from({ length: cap }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-2 w-2 rounded-full ${
                                  idx < roomOccupants.length ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-800'
                                }`}
                              ></span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bed Map Details for Selected Room */}
              <div className="lg:col-span-5 space-y-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Bed Slots (Room {visualSelectedRoom})</span>
                <div className="space-y-3">
                  {(() => {
                    const roomOccupants = students.filter(s => s.room === visualSelectedRoom && isAccommodation(s.studentType));
                    const cap = getRoomCapacity(visualSelectedRoom);
                    const slots = Array.from({ length: cap }, (_, i) => `Bed ${String.fromCharCode(65 + i)}`);
                    
                    return slots.map((bedName, idx) => {
                      const occupant = roomOccupants[idx];

                      if (occupant) {
                        const hasDues = occupant.monthlyLedger?.some((m: any) => m.status === 'Unpaid');
                        return (
                          <div key={bedName} className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3">
                              <div className={`h-9 w-9 rounded-full bg-gradient-to-tr ${occupant.avatarColor || 'from-[#FFC300] to-[#E5B000]'} flex items-center justify-center font-extrabold text-sm text-black shadow-sm`}>
                                {occupant.name.charAt(0)}
                              </div>
                              <div>
                                <span className="text-[10px] font-extrabold text-amber-500 uppercase tracking-wider block">{bedName}</span>
                                <span className="font-extrabold text-sm text-slate-800 dark:text-slate-100 block">{occupant.name}</span>
                                <span className="text-[10px] text-slate-400 block font-mono">{occupant.year}</span>
                              </div>
                            </div>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              hasDues ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'
                            }`}>
                              {hasDues ? 'Dues Pending' : 'Clear'}
                            </span>
                          </div>
                        );
                      } else {
                        return (
                          <div 
                            key={bedName}
                            onClick={() => {
                              setSignupForm(prev => ({
                                ...prev,
                                room: visualSelectedRoom,
                                studentType: 'Accommodation & Food'
                              }));
                              setCurrentScreen('signup');
                              addToast(`Reserve slot initialized: Pre-selected Room ${visualSelectedRoom}`, 'success');
                            }}
                            className="p-4 bg-slate-50/55 dark:bg-slate-900/20 border border-dashed border-slate-350 dark:border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/5 dark:hover:bg-amber-500/5 rounded-2xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01]"
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-full border border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-center text-slate-400 font-bold text-lg">
                                +
                              </div>
                              <div>
                                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">{bedName}</span>
                                <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400 block">Vacant Slot</span>
                                <span className="text-[10px] text-slate-450 block">Click to register and book bed</span>
                              </div>
                            </div>
                            <span className="text-[10px] font-extrabold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-xl uppercase tracking-wider">Book Bed</span>
                          </div>
                        );
                      }
                    });
                  })()}
                </div>
              </div>

            </div>



          </div>
        </div>
      )}

      {/* --- SCREEN 2: LOGIN PORTAL --- */}
      {currentScreen === 'login' && (
        <div className="max-w-md mx-auto px-4 py-16 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
            
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                <div className="p-3 bg-black rounded-2xl">
                  <A1HostelLogo className="h-10 w-auto" />
                </div>
              </div>
              <h2 className="text-2xl font-black">Sign Into A1 Portal</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Access your academic residential account</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-2">Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLoginForm(prev => ({ ...prev, userType: 'student' }))}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      loginForm.userType === 'student' ? 'border-amber-500 bg-amber-500/10 text-[#FFC300]' : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    👨‍🎓 Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginForm(prev => ({ ...prev, userType: 'admin' }))}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      loginForm.userType === 'admin' ? 'border-amber-500 bg-amber-500/10 text-[#FFC300]' : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    🛡️ Warden
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Email / ID</label>
                <input
                  type="text"
                  required
                  placeholder={loginForm.userType === 'admin' ? "warden@a1boyshostel.com" : "e.g. aarav.patel@a1boyshostel.com"}
                  value={loginForm.email}
                  onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="flex justify-end -mt-2 pb-2">
                <button type="button" onClick={() => setCurrentScreen('forgot-password')} className="text-[11px] font-bold text-slate-500 hover:text-[#FFC300] transition-colors">Forgot Password?</button>
              </div>

              <button
                type="submit"
                className="w-full bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold py-3 rounded-xl text-xs transition-all shadow-sm"
              >
                Sign In
              </button>
            </form>

            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              <span className="flex-shrink-0 mx-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Or</span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            </div>

            <button
              onClick={handleGoogleLogin}
              type="button"
              className="w-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-white border border-slate-200 dark:border-slate-700 font-extrabold py-3 rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-2 mb-6"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            <div className="text-center">
              <span className="text-xs text-slate-500">Don't have an account? </span>
              <button
                onClick={() => {
                  setSignupForm({ name: '', email: '', contact: '', password: '', userType: 'student', studentType: 'Accommodation & Food', room: '', year: '1st Year', dateOfJoining: '2026-01-01' });
                  setCurrentScreen('signup');
                }}
                className="text-xs font-bold text-[#FFC300] hover:underline"
              >
                Register here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- FORGOT PASSWORD PORTAL --- */}
      {currentScreen === 'forgot-password' && (
        <div className="max-w-md mx-auto px-4 py-12 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-6 relative overflow-hidden">
            <div className="text-center space-y-2 relative z-10">
              <h2 className="text-2xl font-black">Reset Password</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enter your email to receive a secure reset link</p>
            </div>

            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 relative z-10">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Registered Email</label>
                <input
                  type="email"
                  required
                  value={forgotPasswordForm.email}
                  onChange={(e) => setForgotPasswordForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold py-3 rounded-xl text-xs transition-all shadow-sm mt-2"
              >
                Send Reset Link
              </button>
            </form>

            <div className="text-center relative z-10">
              <button onClick={() => setCurrentScreen('login')} className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                ← Back to Login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ONBOARDING PORTAL --- */}
      {currentScreen === 'onboarding' && (
        <div className="max-w-xl mx-auto px-4 py-12 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black">Complete Your Profile</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Welcome {signupForm.name}! We just need a few more details to set up your hostel access.</p>
            </div>

            <form onSubmit={handleOnboardingSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Contact Number *</label>
                  <input required type="text" value={signupForm.contact} onChange={e => setSignupForm(p => ({ ...p, contact: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Room Selection *</label>
                  <select required value={signupForm.room} onChange={e => setSignupForm(p => ({ ...p, room: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none appearance-none bg-transparent">
                    <option value="" disabled>Select Room</option>
                    {ALL_ROOMS.map(r => <option key={r} value={r}>Room {r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Academic Year *</label>
                  <select required value={signupForm.year} onChange={e => setSignupForm(p => ({ ...p, year: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none appearance-none bg-transparent">
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Date of Joining *</label>
                  <input required type="date" value={signupForm.dateOfJoining} onChange={e => setSignupForm(p => ({ ...p, dateOfJoining: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none" />
                </div>
              </div>

              <button type="submit" className="w-full bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold py-3 rounded-xl text-xs transition-all shadow-sm mt-4">
                Finish Registration
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- SCREEN 3: SIGNUP PORTAL --- */}
      {currentScreen === 'signup' && (
        <div className="max-w-xl mx-auto px-4 py-12 animate-scale-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
            
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                <div className="p-3 bg-black rounded-2xl">
                  <A1HostelLogo className="h-10 w-auto" />
                </div>
              </div>
              <h2 className="text-2xl font-black">Join A1 Boys Hostel</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Create your student or admin profile</p>
            </div>

            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-2">Register As:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSignupForm(prev => ({ ...prev, userType: 'student' }))}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      signupForm.userType === 'student' ? 'border-amber-500 bg-amber-500/10 text-[#FFC300]' : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    👨‍🎓 Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignupForm(prev => ({ ...prev, userType: 'admin' }))}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      signupForm.userType === 'admin' ? 'border-amber-500 bg-amber-500/10 text-[#FFC300]' : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    🛡️ Warden
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Patel"
                    value={signupForm.name}
                    onChange={(e) => setSignupForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@college.com"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Contact No</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={signupForm.contact}
                    onChange={(e) => setSignupForm(prev => ({ ...prev, contact: e.target.value }))}
                    className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={signupForm.password}
                    onChange={(e) => setSignupForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>

              {signupForm.userType === 'student' && (
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-4">
                  <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider block">Student Program Configurations</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Housing & Food Category</label>
                      <select
                        value={signupForm.studentType}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, studentType: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <option value="Accommodation & Food">Accommodation & Food (Resident)</option>
                        <option value="Mess Only">Mess Only (Day Scholar / Commuter)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Date of Joining *</label>
                      <input
                        type="date"
                        value={signupForm.dateOfJoining}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, dateOfJoining: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Room No</label>
                      <select
                        disabled={!isAccommodation(signupForm.studentType)}
                        value={!isAccommodation(signupForm.studentType) ? 'N/A' : signupForm.room}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, room: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs disabled:opacity-50 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-amber-500"
                      >
                        {!isAccommodation(signupForm.studentType) ? (
                          <option value="N/A">N/A</option>
                        ) : (
                          <>
                            <option value="">-- Select Room --</option>
                            {ALL_ROOMS.map(r => {
                              const { isFull, label } = getRoomStatusLabel(r, students);
                              return (
                                <option key={r} value={r} disabled={isFull} className="text-slate-850 dark:text-slate-100 bg-white dark:bg-slate-900">
                                  {label}
                                </option>
                              );
                            })}
                          </>
                        )}
                      </select>
                    </div>



                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Study Year</label>
                      <select
                        value={signupForm.year}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, year: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold py-3 rounded-xl text-xs transition-all"
              >
                Complete Registration
              </button>
            </form>

            <div className="text-center">
              <span className="text-xs text-slate-500">Already registered? </span>
              <button onClick={() => setCurrentScreen('login')} className="text-xs font-bold text-[#FFC300] hover:underline">Sign in here</button>
            </div>
          </div>
        </div>
      )}

      {/* --- SCREEN 4: DASHBOARD WORKSPACE --- */}
      {currentScreen === 'app' && (
        <div className="animate-fade-in">
          {role === 'admin' ? (
            <div className="flex min-h-[calc(100vh-64px)]">
              {/* Sidebar Panel */}
              <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex-shrink-0 hidden md:flex flex-col justify-between">
                <div className="space-y-6">
                  <div className="px-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main Modules</p>
                  </div>
                  <nav className="space-y-1">
                    <button
                      onClick={() => setActiveTab('dashboard')}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                    >
                      <HomeIcon className="w-4 h-4" /> Overview Dashboard
                    </button>
                    <button
                      onClick={() => setActiveTab('directory')}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'directory' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                    >
                      <UsersIcon className="w-4 h-4" /> Student Directory
                    </button>
                    <button
                      onClick={() => setActiveTab('rooms')}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'rooms' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M3 21h18"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/><path d="M9 7h6"/><path d="M9 11h6"/></svg> Room Allocation
                    </button>
                    <button
                      onClick={() => setActiveTab('financials')}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'financials' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                    >
                      <CreditCardIcon className="w-4 h-4" /> Financial Audits
                    </button>
                    <button
                      onClick={() => setActiveTab('mess')}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'mess' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                    >
                      <UtensilsIcon className="w-4 h-4" /> Mess Intelligence
                    </button>
                    <button
                      onClick={() => setActiveTab('announcements')}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'announcements' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                    >
                      <BellIcon className="w-4 h-4" /> Notice Management
                    </button>
                  </nav>
                </div>
                
                <div className="bg-[#FFC300]/10 border border-[#FFC300]/20 p-3 rounded-xl">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Warden Portal</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">A1 Boys Hostel</p>
                </div>
              </aside>

              {/* Main Admin Section */}
              <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white">Warden Control Center</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Consolidated single-fees billing & smart mess scheduling controls.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => {
                        setEditingStudent(null);
                        setStudentForm({
                          name: '', email: '', contact: '', parentName: '', parentContact: '',
                          studentType: 'Accommodation & Food', room: '', year: '1st Year', dateOfJoining: '2026-01-01'
                        });
                        setIsStudentModalOpen(true);
                      }}
                      className="bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <PlusIcon className="w-4 h-4" /> Register Student
                    </button>
                  </div>
                </div>

                {/* Mobile Icons Header */}
                <div className="flex md:hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 rounded-xl mb-6 overflow-x-auto justify-between gap-1">
                  {['dashboard', 'directory', 'rooms', 'financials', 'mess', 'announcements'].map(tabId => (
                    <button
                      key={tabId}
                      onClick={() => setActiveTab(tabId)}
                      className={`flex flex-col items-center gap-1 flex-1 py-1 px-2 rounded-lg text-[10px] font-bold ${activeTab === tabId ? 'bg-amber-500 text-black' : 'text-slate-600 dark:text-slate-400'}`}
                    >
                      {tabId === 'dashboard' && <HomeIcon className="w-4 h-4" />}
                      {tabId === 'directory' && <UsersIcon className="w-4 h-4" />}
                      {tabId === 'rooms' && <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M3 21h18"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/><path d="M9 7h6"/><path d="M9 11h6"/></svg>}
                      {tabId === 'financials' && <CreditCardIcon className="w-4 h-4" />}
                      {tabId === 'mess' && <UtensilsIcon className="w-4 h-4" />}
                      {tabId === 'announcements' && <BellIcon className="w-4 h-4" />}
                      <span className="capitalize">{tabId}</span>
                    </button>
                  ))}
                </div>

                {/* OVERVIEW TAB */}
                {activeTab === 'dashboard' && (
                  <div className="space-y-8 animate-fade-in">
                    
                    {/* Live Student Self-Registration Alerts Panel */}
                    {adminNotifications.length > 0 && (
                      <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-xs font-black uppercase text-[#FFC300] flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
                            Live Warden Notification Feed
                          </h4>
                          <button 
                            onClick={handleClearNotifications} 
                            className="text-[10px] font-bold text-slate-400 hover:text-white hover:underline"
                          >
                            Clear Feed Logs
                          </button>
                        </div>
                        <div className="space-y-2">
                          {adminNotifications.map(notification => (
                            <div key={notification.id} className="p-3 bg-black/40 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                              <span className="text-slate-300 font-medium">{notification.message}</span>
                              <span className="text-[10px] text-[#FFC300] font-bold">{notification.date}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl text-amber-600 dark:text-amber-400">
                            <UsersIcon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#FFC300]/20 text-amber-500">Accommodation</span>
                        </div>
                        <div className="mt-4">
                          <h3 className="text-2xl font-black">{stats.accommodationCount} Students</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Room Boarders ({stats.available} Beds Available)</p>
                        </div>
                        <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                          <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${(stats.accommodationCount/stats.totalCapacity)*100}%` }}></div>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-rose-600 dark:text-rose-400">
                            <CreditCardIcon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-extrabold">Outstanding</span>
                        </div>
                        <div className="mt-4">
                          <h3 className="text-2xl font-black">₹{stats.totalDues.toLocaleString()}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Total Month-wise Pending Dues</p>
                        </div>
                        <div className="mt-3 flex items-center gap-1 text-xs text-rose-500 font-semibold">
                          <AlertTriangleIcon className="w-3.5 h-3.5 animate-pulse" /> Live active ledger audits
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-600 dark:text-emerald-400">
                            <UtensilsIcon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#FFC300]/15 text-amber-500">Mess Only</span>
                        </div>
                        <div className="mt-4">
                          <h3 className="text-2xl font-black">{stats.messOnlyCount} Students</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Only enrolled in Mess plans</p>
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 border-slate-800 shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl text-amber-600 dark:text-[#FFC300]">
                            <ClockIcon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">Saves Today</span>
                        </div>
                        <div className="mt-4">
                          <h3 className="text-2xl font-black">{stats.estimatedKgsSaved} kg</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Catering Food Waste Avoided</p>
                        </div>
                      </div>

                    </div>

                    {/* Prep planning & notices */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm lg:col-span-2 space-y-6">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                          <div>
                            <h2 className="font-extrabold text-lg">Smart Prep & Kitchen Headcounts</h2>
                            <p className="text-xs text-slate-400">Live counts adjusted dynamically based on opt-out meal skips.</p>
                          </div>
                          <button onClick={() => handleExportCSV('prep')} className="text-xs font-bold text-amber-500 hover:underline flex items-center gap-1">
                            <DownloadIcon className="w-3.5 h-3.5" /> Export Prep
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {['Breakfast', 'Lunch', 'Dinner'].map(meal => {
                            const skippedCount = mealSkips.filter(s => s.mealType === meal).length;
                            const finalPrep = stats.activeMessUsers - skippedCount;
                            const progressPercent = stats.activeMessUsers > 0 ? (finalPrep / stats.activeMessUsers) * 100 : 0;

                            return (
                              <div key={meal} className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                                <div>
                                  <span className="font-bold text-sm text-slate-800 dark:text-slate-200 block">{meal}</span>
                                  <p className="text-xs text-slate-400 mt-1 truncate">{messMenu[stats.today]?.[meal]}</p>
                                </div>
                                <div className="my-4">
                                  <div className="text-2xl font-extrabold text-[#FFC300]">{finalPrep} <span className="text-xs text-slate-400 font-normal">portions</span></div>
                                  <p className="text-[10px] text-slate-400">({skippedCount} skips logged)</p>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                                  <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center mb-4">
                            <h2 className="font-extrabold text-lg">A1 Bulletin</h2>
                            <button onClick={() => setIsNoticeModalOpen(true)} className="text-xs font-bold text-amber-500 hover:underline flex items-center gap-1">
                              <PlusIcon className="w-3 h-3" /> Pin
                            </button>
                          </div>
                          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                            {notices.map(notice => (
                              <div key={notice.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex flex-col justify-between">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700">{notice.type}</span>
                                  <span className="text-[10px] text-slate-400">{notice.date}</span>
                                </div>
                                <h3 className="font-bold text-xs">{notice.title}</h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{notice.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* DIRECTORY TAB */}
                {activeTab === 'directory' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                      <div className="flex flex-col md:flex-row gap-3 items-center">
                        <div className="relative w-full md:flex-1">
                          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                          <input 
                            type="text" 
                            placeholder="Search by student name, room, year or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2 w-full md:w-auto">
                          <button onClick={() => handleExportCSV('students')} className="flex-1 md:flex-initial text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1.5 transition-all">
                            <DownloadIcon className="w-3.5 h-3.5" /> Export List
                          </button>
                          <button onClick={() => handleExportCSV('monthly_report')} className="flex-1 md:flex-initial text-xs font-bold bg-amber-500 hover:bg-amber-600 text-black px-3.5 py-2.5 rounded-xl border border-amber-600 flex items-center justify-center gap-1.5 transition-all shadow-md">
                            <DownloadIcon className="w-3.5 h-3.5" /> Download June Fee Ledger
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">Housing/Dining Program</label>
                          <select 
                            value={filterStudentType} 
                            onChange={(e) => setFilterStudentType(e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                          >
                            <option value="all">All Admissions</option>
                            <option value="Accommodation & Food">Accommodation & Food</option>
                            <option value="Mess Only">Mess Only</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">Room Number</label>
                          <select 
                            value={filterRoom} 
                            onChange={(e) => setFilterRoom(e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                          >
                            <option value="all">All Rooms</option>
                            {ALL_ROOMS.map(r => (
                              <option key={r} value={r}>Room {r}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">Overall Monthly Compliance</label>
                          <select 
                            value={filterHostelFee} 
                            onChange={(e) => setFilterHostelFee(e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                          >
                            <option value="all">All Ledgers</option>
                            <option value="Paid">Completely Paid (Clear Dues)</option>
                            <option value="Unpaid">Has Outstanding Dues</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              <th className="py-4 px-6">Student Info</th>
                              <th className="py-4 px-6">Type / Room</th>
                              <th className="py-4 px-6">Joining Month</th>
                              <th className="py-4 px-6">Outstanding Dues Status</th>
                              <th className="py-4 px-6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm">
                            {filteredStudents.map(student => {
                              const isResident = isAccommodation(student.studentType);
                              
                              const unpaidMonths = student.monthlyLedger.filter((m: any) => m.status === 'Unpaid');
                              const totalOutstandingSum = unpaidMonths.reduce((sum: number, m: any) => sum + m.amountDue, 0);

                              return (
                                <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                  <td className="py-4 px-6">
                                    <div className="flex items-center gap-3">
                                      <div className={`h-9 w-9 rounded-full bg-gradient-to-tr ${student.avatarColor || 'from-[#FFC300] to-[#E5B000]'} flex items-center justify-center font-extrabold text-sm text-black shadow-sm`}>
                                        {student.name.charAt(0)}
                                      </div>
                                      <div>
                                        <span className="font-extrabold block">{student.name}</span>
                                        <span className="text-[10px] text-slate-400 font-mono">{student.id} • {student.year}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-4 px-6">
                                    <div>
                                      <span className="inline-block px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-black">
                                        {isResident ? `Room ${student.room}` : 'Mess Only Commuter'}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-4 px-6 text-slate-600 dark:text-slate-300 font-semibold text-xs">
                                    {student.dateOfJoining}
                                  </td>
                                  <td className="py-4 px-6">
                                    {totalOutstandingSum > 0 ? (
                                      <div>
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600">
                                          ₹{totalOutstandingSum.toLocaleString()} Due
                                        </span>
                                        <span className="text-[10px] text-slate-400 block mt-1">({unpaidMonths.length} months unpaid)</span>
                                      </div>
                                    ) : (
                                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
                                        All Clear
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-4 px-6 text-right space-x-1">
                                    <button onClick={() => handleOpenFeeModal(student)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 rounded-lg inline-flex"><CreditCardIcon className="w-4 h-4" /></button>
                                    <button onClick={() => handleEditClick(student)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-500 rounded-lg inline-flex"><EditIcon className="w-4 h-4" /></button>
                                    <button onClick={() => handleDeleteStudent(student.id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg inline-flex"><TrashIcon className="w-4 h-4" /></button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ROOM ALLOCATION TAB */}
                {activeTab === 'rooms' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-black">Room Allocation & Vacancy Map</h2>
                        <p className="text-sm text-slate-500">Live visualizer of room occupancy and empty beds.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {Object.entries(
                        students.reduce((acc: any, student: any) => {
                          const room = student.room || 'Unassigned';
                          if (!acc[room]) acc[room] = [];
                          acc[room].push(student);
                          return acc;
                        }, {
                          ...Object.fromEntries(
                            [
                              ...Array.from({length: 10}, (_, i) => `1${(i + 1).toString().padStart(2, '0')}`),
                              ...Array.from({length: 10}, (_, i) => `2${(i + 1).toString().padStart(2, '0')}`),
                              ...Array.from({length: 10}, (_, i) => `3${(i + 1).toString().padStart(2, '0')}`)
                            ].map(room => [room, []])
                          )
                        })
                      ).sort((a: any, b: any) => a[0].localeCompare(b[0])).map(([room, occupants]: any) => {
                        const capacity = 3; // Standard capacity
                        const isFull = occupants.length >= capacity;
                        const available = Math.max(0, capacity - occupants.length);

                        return (
                          <div key={room} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4 relative overflow-hidden">
                            {isFull && <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/10 rounded-bl-full flex items-start justify-end p-3"><span className="text-rose-500 text-[10px] font-bold">FULL</span></div>}
                            
                            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                              <h3 className="text-xl font-black">Room {room}</h3>
                              {!isFull && <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full">{available} beds empty</span>}
                            </div>

                            <div className="space-y-3">
                              {occupants.map((student: any) => (
                                <div key={student.id} className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${student.avatarColor} flex items-center justify-center text-white text-xs font-bold shadow-inner`}>
                                    {student.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold leading-tight">{student.name}</p>
                                    <p className="text-[10px] text-slate-500">{student.studentType}</p>
                                  </div>
                                </div>
                              ))}
                              {Array.from({ length: available }).map((_, i) => (
                                <div key={`empty-${i}`} className="flex items-center gap-3 opacity-40 border border-dashed border-slate-300 dark:border-slate-700 p-2 rounded-xl">
                                  <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                    <PlusIcon className="w-3 h-3" />
                                  </div>
                                  <p className="text-xs font-semibold text-slate-500">Available Bed</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* FINANCIAL AUDITS TAB */}
                {activeTab === 'financials' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="bg-gradient-to-r from-slate-900 to-black text-white p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
                      <div>
                        <h2 className="text-xl font-bold">Month-wise Billing & Housing Ledger</h2>
                        <p className="text-xs text-slate-300 mt-1 max-w-xl">
                          Accommodation & Food residents pay ₹6,000/month. Mess-only Day Scholar commuters pay subscription rates of ₹2,500/month.
                        </p>
                      </div>
                      <div className="text-center bg-slate-900 px-4 py-3 rounded-xl border border-slate-800 backdrop-blur-sm">
                        <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">Total Outstanding Month Dues</p>
                        <p className="text-xl font-black text-rose-400">₹{stats.totalDues.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-extrabold text-lg">Active Monthly Audit Registry</h3>
                        <button onClick={() => handleExportCSV('defaulters')} className="text-xs font-bold text-amber-500 hover:underline flex items-center gap-1">
                          <DownloadIcon className="w-3.5 h-3.5" /> Defaulters List
                        </button>
                      </div>

                      {students.map(student => {
                        const unpaidMonths = student.monthlyLedger.filter((m: any) => m.status === 'Unpaid');
                        const totalOutstanding = unpaidMonths.reduce((sum: number, m: any) => sum + m.amountDue, 0);

                        return (
                          <div key={student.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex flex-wrap md:flex-nowrap items-center justify-between gap-4">
                            <div>
                              <span className="font-bold block">{student.name}</span>
                              <span className="text-[10px] text-slate-400">Joining Date: {student.dateOfJoining} • {student.studentType} • Room {student.room}</span>
                            </div>

                            <div className="flex gap-8">
                              <div>
                                <span className="text-[10px] text-slate-400 block uppercase font-bold">Billing Structure</span>
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                  {isAccommodation(student.studentType) ? '₹6,000 / month' : '₹2,500 / month'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 block uppercase font-bold">Month Compliance</span>
                                <span className={`text-xs font-bold ${totalOutstanding === 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                  {totalOutstanding === 0 ? 'Fully Settled' : `${unpaidMonths.length} Months Overdue (₹${totalOutstanding.toLocaleString()} Due)`}
                                </span>
                              </div>
                            </div>

                            <button onClick={() => handleOpenFeeModal(student)} className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 px-3 py-1.5 rounded-lg border border-amber-500/20">
                              Audit Monthly Ledger
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* MESS INTELLIGENCE TAB */}
                {activeTab === 'mess' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm md:col-span-2">
                        <h3 className="font-extrabold text-lg mb-2">Weekly Mess Menu Master Control</h3>
                        <p className="text-xs text-slate-400 mb-6">Modify breakfast, lunch, and dinner configurations across all seven days of the semester.</p>

                        <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
                          {Object.keys(messMenu).map(day => (
                            <div key={day} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 space-y-3">
                              <span className="font-extrabold text-xs text-amber-500 uppercase tracking-widest block">{day}</span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                                  <div key={meal}>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{meal}</label>
                                    <input 
                                      type="text"
                                      value={messMenu[day]?.[meal] || ''}
                                      onChange={(e) => handleMenuUpdate(day, meal, e.target.value)}
                                      className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-amber-500"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                          <h3 className="font-extrabold text-sm mb-3">Dining Suspensions</h3>
                          <p className="text-xs text-slate-400 mb-4">Delinquents with unpaid monthly fees are flagged for suspension at dining counters.</p>
                          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
                            {students.filter(s => {
                              const unpaidMonths = s.monthlyLedger.filter((m: any) => m.status === 'Unpaid');
                              return unpaidMonths.length > 0;
                            }).map(s => {
                              const dues = s.monthlyLedger.reduce((sum: number, m: any) => m.status === 'Unpaid' ? sum + m.amountDue : sum, 0);
                              return (
                                <div key={s.id} className="p-3 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 rounded-lg flex items-center justify-between">
                                  <div>
                                    <span className="text-xs font-bold block">{s.name}</span>
                                    <span className="text-[10px] text-slate-400">Room {s.room} • ₹{dues.toLocaleString()} Overdue</span>
                                  </div>
                                  <span className="text-[9px] font-bold text-rose-600 uppercase bg-rose-100 dark:bg-rose-900 px-2 py-0.5 rounded">Suspended</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ANNOUNCEMENTS TAB */}
                {activeTab === 'announcements' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="font-extrabold text-lg">Broadcast Circulars</h3>
                          <p className="text-xs text-slate-400">Manage notices pinned dynamically across academic profiles.</p>
                        </div>
                        <button onClick={() => setIsNoticeModalOpen(true)} className="bg-amber-500 hover:bg-amber-650 text-black text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 shadow-sm transition-all">
                          <PlusIcon className="w-3.5 h-3.5" /> Post Announcement
                        </button>
                      </div>

                      <div className="space-y-4">
                        {notices.map(notice => (
                          <div key={notice.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700">{notice.type}</span>
                                <span className="text-[10px] text-slate-400">{notice.date}</span>
                              </div>
                              <h4 className="font-extrabold text-base">{notice.title}</h4>
                              <p className="text-sm text-slate-600 dark:text-slate-400">{notice.content}</p>
                            </div>
                            <button onClick={() => handleDeleteNotice(notice.id)} className="text-xs font-bold text-rose-600 hover:underline">Remove</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </main>
            </div>
          ) : (
            /* STUDENT VIEW TERMINAL */
            <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
              <div className="bg-gradient-to-tr from-slate-950 via-black to-slate-900 rounded-3xl p-6 md:p-8 text-white border border-slate-800 shadow-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold bg-amber-500/20 text-[#FFC300] py-1 px-3 rounded-full border border-amber-500/30 uppercase tracking-widest">
                    {activeStudent.studentType} Portal
                  </span>
                  <h1 className="text-2xl md:text-3xl font-black">Welcome back, {activeStudent.name}!</h1>
                  <p className="text-xs text-slate-300">
                    Study Year: <span className="font-bold text-amber-400">{activeStudent.year}</span> • 
                    Housing: <span className="font-extrabold text-white">{!isAccommodation(activeStudent.studentType) ? 'Day Scholar Commuter' : `Hostel Room ${activeStudent.room}`}</span> • 
                    Joined: <span className="font-semibold text-amber-400">{activeStudent.dateOfJoining}</span>
                  </p>
                </div>
                
                <div className="flex gap-4">
                  <div className="bg-white/5 border border-white/10 backdrop-blur-md py-3 px-4 rounded-2xl text-center">
                    <span className="text-[10px] text-amber-400 block font-bold uppercase tracking-wider">Month-wise Compliance</span>
                    <span className={`text-sm font-bold ${activeStudent.monthlyLedger?.some((m: any) => m.status === 'Unpaid') ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {activeStudent.monthlyLedger?.some((m: any) => m.status === 'Unpaid') ? 'Dues Outstanding' : 'All Settled'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Outstanding Billing Lockout Notice */}
              {activeStudent.monthlyLedger?.some((m: any) => m.status === 'Unpaid') && (
                <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 p-4 rounded-2xl mb-8 flex items-start gap-3">
                  <AlertTriangleIcon className="text-rose-600 dark:text-rose-400 w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-sm text-rose-800 dark:text-rose-300">Outstanding Overdue Balances Detected</h4>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">Please settle outstanding monthly dues to prevent service limitations.</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  
                  {/* Scheduling Menu */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h3 className="font-extrabold text-lg mb-2">Live Mess Meal Scheduling</h3>
                    <p className="text-xs text-slate-400 mb-6">Skip upcoming meals 2-3 hours beforehand to let catering staff minimize campus food waste.</p>

                    <div className="space-y-6">
                      <div className="bg-slate-50 dark:bg-slate-800/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-black text-amber-500 uppercase block mb-3">Today's Kitchen Recipe ({stats.today})</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {['Breakfast', 'Lunch', 'Dinner'].map(meal => {
                            const isSkipped = mealSkips.some(s => s.studentId === activeStudent.id && s.mealType === meal);
                            const hasDues = activeStudent.monthlyLedger?.some((m: any) => m.status === 'Unpaid');

                            return (
                              <div key={meal} className={`p-4 rounded-xl border ${isSkipped ? 'bg-rose-50/20 border-rose-200/50 dark:border-rose-950 text-slate-400' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'} flex flex-col justify-between`}>
                                <div className="flex justify-between items-start mb-1">
                                  <span className="text-xs font-extrabold uppercase text-slate-500">{meal}</span>
                                  {isSkipped && <span className="text-[9px] font-bold text-rose-500 uppercase tracking-widest">Skipping</span>}
                                </div>
                                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{messMenu[stats.today]?.[meal]}</h4>
                                <button
                                  onClick={() => handleToggleSkipMeal(meal)}
                                  disabled={hasDues}
                                  className={`mt-4 w-full py-1.5 rounded-lg text-[11px] font-bold transition-all border ${
                                    hasDues ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent cursor-not-allowed' :
                                    isSkipped ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/50'
                                  }`}
                                >
                                  {isSkipped ? "Opt Back In" : "Skip This Meal"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bulletins Board */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h3 className="font-extrabold text-lg mb-4">Warden Bulletins Board</h3>
                    <div className="space-y-4">
                      {notices.map(notice => (
                        <div key={notice.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 flex flex-col justify-between">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700">{notice.type}</span>
                            <span className="text-[10px] text-slate-400">{notice.date}</span>
                          </div>
                          <h4 className="font-bold text-sm">{notice.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{notice.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Profile Settings */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm mt-8">
                    <h3 className="font-extrabold text-lg mb-2">My Profile Settings</h3>
                    <p className="text-xs text-slate-400 mb-6">Keep your contact and emergency details up to date.</p>
                    
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">My Contact Number</label>
                          <input type="text" value={profileForm.contact} onChange={e => setProfileForm(p => ({ ...p, contact: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Parent/Guardian Name</label>
                          <input type="text" value={profileForm.parentName} onChange={e => setProfileForm(p => ({ ...p, parentName: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Parent Contact Number</label>
                          <input type="text" value={profileForm.parentContact} onChange={e => setProfileForm(p => ({ ...p, parentContact: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Change Password (Optional)</label>
                          <input type="password" placeholder="Leave blank to keep current" value={profileForm.password} onChange={e => setProfileForm(p => ({ ...p, password: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs" />
                        </div>
                      </div>
                      <button type="submit" className="mt-4 bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold px-5 py-2 rounded-xl transition-colors">Save Profile Changes</button>
                    </form>
                  </div>

                </div>

                {/* Right Ledger Side */}
                <div className="space-y-8">
                  {/* Ledger of Monthly Dues */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                    <div>
                      <h3 className="font-extrabold text-lg">My Month-wise Ledger</h3>
                      <p className="text-xs text-slate-400">Monthly invoice history from your date of joining ({activeStudent.dateOfJoining})</p>
                    </div>
                    
                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                      {activeStudent.monthlyLedger?.map((month: any) => (
                        <div key={month.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-150 dark:border-slate-800 flex flex-col gap-2">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-100">{month.monthName}</span>
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              month.status === 'Paid' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : month.status === 'Pending Verification' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                            }`}>
                              {month.status}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-xs text-slate-500">
                            <span>Amount: ₹{month.amountDue.toLocaleString()}</span>
                            {month.txRef && <span className="font-mono text-[9px] truncate max-w-[120px]">Ref: {month.txRef}</span>}
                          </div>

                          {month.status === 'Paid' && (
                            <button
                              onClick={() => {
                                const element = document.createElement("a");
                                const file = new Blob([`RECEIPT: A1 BOYS HOSTEL\nName: ${activeStudent.name}\nMonth: ${month.monthName}\nAmount Paid: Rs. ${month.amountDue}\nStatus: PAID\nRef: ${month.txRef || 'N/A'}`], {type: 'text/plain'});
                                element.href = URL.createObjectURL(file);
                                element.download = `receipt_${activeStudent.name.replace(/\\s+/g, '_')}_${month.monthName.replace(/\\s+/g, '_')}.txt`;
                                document.body.appendChild(element);
                                element.click();
                              }}
                              className="mt-1 w-full bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold py-1.5 rounded-lg shadow-sm transition-all"
                            >
                              Download Ledger
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div>
                      <h4 className="font-extrabold text-xs text-slate-400 uppercase mb-2">Transaction Receipts</h4>
                      <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                        {activeStudent.transactions?.map((t: any, idx: number) => (
                          <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/50 flex justify-between items-center text-xs">
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-200 block truncate max-w-[180px]">{t.type}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{t.ref}</span>
                            </div>
                            <span className="font-black text-emerald-600">₹{t.amount.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Meal Quality rating */}
                  {(!activeStudent.monthlyLedger?.some((m: any) => m.status === 'Unpaid')) && (
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                      <h3 className="font-extrabold text-lg mb-2">Rate Today's Quality</h3>
                      <form onSubmit={handlePostFeedback} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Meal</label>
                          <select value={mealRating.mealType} onChange={(e) => setMealRating(prev => ({ ...prev, mealType: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs">
                            <option value="Breakfast">Breakfast</option>
                            <option value="Lunch">Lunch</option>
                            <option value="Dinner">Dinner</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Score Out Of 5</label>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((starVal) => (
                              <button type="button" key={starVal} onClick={() => setMealRating(prev => ({ ...prev, rating: starVal }))} className={`text-2xl transition-all ${starVal <= mealRating.rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}`}>★</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Catering Review</label>
                          <textarea rows={2} placeholder="Write a short comment..." value={mealRating.comment} onChange={(e) => setMealRating(prev => ({ ...prev, comment: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"></textarea>
                        </div>
                        <button type="submit" className="w-full bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold py-2 rounded-xl">Post Review</button>
                      </form>
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GLOBAL HIGH-FIDELITY FOOTER */}
      <Footer onNavigate={(screen: string) => setCurrentScreen(screen)} isLoggedIn={isLoggedIn} role={role} />

      {/* MODAL: REGISTER / EDIT STUDENT */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-extrabold text-base">{editingStudent ? `Update Record: ${editingStudent.name}` : "Register New Student"}</h3>
              <button onClick={() => setIsStudentModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>

            <form onSubmit={handleSaveStudent} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Residency & Dining Category</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleStudentFormChange({ studentType: 'Accommodation & Food' })}
                    className={`p-3 rounded-xl border text-xs font-extrabold transition-all ${
                      isAccommodation(studentForm.studentType) ? 'border-amber-500 bg-amber-500/10 text-[#FFC300]' : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    🏢 Accommodation & Food
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStudentFormChange({ studentType: 'Mess Only' })}
                    className={`p-3 rounded-xl border text-xs font-extrabold transition-all ${
                      !isAccommodation(studentForm.studentType) ? 'border-amber-500 bg-amber-500/10 text-[#FFC300]' : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    🍽️ Mess Only
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Full Name *</label>
                  <input type="text" required value={studentForm.name} onChange={(e) => handleStudentFormChange({ name: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Email Address *</label>
                  <input type="email" required value={studentForm.email} onChange={(e) => handleStudentFormChange({ email: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Primary Contact No</label>
                  <input type="text" value={studentForm.contact} onChange={(e) => handleStudentFormChange({ contact: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Parent/Guardian Name</label>
                  <input type="text" value={studentForm.parentName} onChange={(e) => handleStudentFormChange({ parentName: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Room Number *</label>
                  <select
                    disabled={!isAccommodation(studentForm.studentType)}
                    value={!isAccommodation(studentForm.studentType) ? 'N/A' : studentForm.room}
                    onChange={(e) => handleStudentFormChange({ room: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs disabled:opacity-50 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-amber-500"
                  >
                    {!isAccommodation(studentForm.studentType) ? (
                      <option value="N/A">N/A</option>
                    ) : (
                      <>
                        <option value="">-- Select Room --</option>
                        {ALL_ROOMS.map(r => {
                          const { isFull, label } = getRoomStatusLabel(r, students, editingStudent?.id);
                          return (
                            <option key={r} value={r} disabled={isFull} className="text-slate-850 dark:text-slate-100 bg-white dark:bg-slate-900">
                              {label}
                            </option>
                          );
                        })}
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Study Year</label>
                  <select value={studentForm.year} onChange={(e) => handleStudentFormChange({ year: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs">
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>

              </div>

              {/* MONTH-WISE DATE OF JOINING BLOCK */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider block">Joining & Term Ledger</span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Date of Joining *</label>
                  <input
                    type="date"
                    value={studentForm.dateOfJoining}
                    onChange={(e) => handleStudentFormChange({ dateOfJoining: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">A1 Hostel automatically calculates and builds monthly ledger invoices beginning from this chosen date.</span>
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <button type="submit" className="flex-1 bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold py-2.5 rounded-xl">Save Student</button>
                <button type="button" onClick={() => setIsStudentModalOpen(false)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white text-xs font-bold py-2.5 rounded-xl">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: UPDATE MONTH-WISE FEE STATUS */}
      {isFeeUpdateModalOpen && feeTargetStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-extrabold text-base">Modify Monthly Ledger: {feeTargetStudent.name}</h3>
              <button onClick={() => setIsFeeUpdateModalOpen(false)} className="text-slate-400 hover:text-slate-650">✕</button>
            </div>

            <div className="p-6 space-y-6">
              
              <form onSubmit={handleSaveFeeUpdate} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Month to Update</label>
                  <select 
                    value={selectedLedgerMonthId} 
                    onChange={(e) => handleLedgerMonthChange(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                  >
                    {feeTargetStudent.monthlyLedger.map((m: any) => (
                      <option key={m.id} value={m.id}>
                        {m.monthName} (Rate: ₹{m.amountDue.toLocaleString()} - {m.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Payment Status</label>
                    <select 
                      value={ledgerMonthForm.status} 
                      onChange={(e) => setLedgerMonthForm(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Reference ID</label>
                    <input 
                      type="text" 
                      placeholder="e.g. UPI-WDR-99"
                      value={ledgerMonthForm.txRef} 
                      onChange={(e) => setLedgerMonthForm(prev => ({ ...prev, txRef: e.target.value }))}
                      className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Readonly Summary of target month */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs space-y-1">
                  <span className="font-bold block uppercase text-[10px] text-amber-500">History Log Checklist</span>
                  <div>Monthly charge: <span className="font-bold">₹{
                    (feeTargetStudent.monthlyLedger.find((m: any) => m.id === selectedLedgerMonthId)?.amountDue || 0).toLocaleString()
                  }</span></div>
                  <div>Status from joining date: <span className="font-semibold">{feeTargetStudent.dateOfJoining}</span></div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button type="submit" className="flex-1 bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold py-2 rounded-xl">Update Status</button>
                  <button type="button" onClick={() => setIsFeeUpdateModalOpen(false)} className="flex-1 bg-slate-150 dark:bg-slate-850 text-slate-700 dark:text-white text-xs font-bold py-2 rounded-xl">Cancel</button>
                </div>
              </form>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <form onSubmit={handleAddFine} className="space-y-4">
                  <span className="font-bold block uppercase text-[10px] text-rose-500">Ad-hoc Fines & Adjustments</span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <input 
                        type="text" 
                        placeholder="Reason (e.g., Late Fee)"
                        value={fineForm.reason} 
                        onChange={(e) => setFineForm(prev => ({ ...prev, reason: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="col-span-1">
                      <input 
                        type="number" 
                        placeholder="Amount (₹)"
                        value={fineForm.amount} 
                        onChange={(e) => setFineForm(prev => ({ ...prev, amount: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold py-2 rounded-xl">Add Fine to Month</button>
                </form>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL: POST NOTICE */}
      {isNoticeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-extrabold text-base">Post Announcement</h3>
              <button onClick={() => setIsNoticeModalOpen(false)} className="text-slate-400 hover:text-slate-655">✕</button>
            </div>
            <form onSubmit={handleSaveNotice} className="p-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Type</label>
                <select value={noticeForm.type} onChange={(e) => setNoticeForm(prev => ({ ...prev, type: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white">
                  <option value="info">General Info</option>
                  <option value="warning">Maintenance Warning</option>
                  <option value="urgent">Urgent Circular</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Notice Title</label>
                <input type="text" required value={noticeForm.title} onChange={(e) => setNoticeForm(prev => ({ ...prev, title: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Content</label>
                <textarea rows={4} required value={noticeForm.content} onChange={(e) => setNoticeForm(prev => ({ ...prev, content: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"></textarea>
              </div>
              <div className="pt-4 flex gap-2">
                <button type="submit" className="flex-1 bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold py-2 rounded-xl">Broadcast</button>
                <button type="button" onClick={() => setIsNoticeModalOpen(false)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-xs font-bold py-2 rounded-xl">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function HomeIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>; }
function UsersIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>; }
function CreditCardIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>; }
function UtensilsIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><line x1="7" x2="7" y1="2" y2="15" /><line x1="9" x2="9" y1="15" y2="22" /><path d="M17 2v13h2v7h-2v-7h-4V2a4 4 0 0 1 4-4Z" /></svg>; }
function BellIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>; }
function PlusIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14" /><path d="M12 5v14" /></svg>; }
function EditIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>; }
function TrashIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>; }
function SearchIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>; }
function UserIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>; }
function DownloadIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>; }
function SunIcon() { return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></svg>; }
function MoonIcon() { return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>; }
function SuccessIcon() { return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>; }
function WarningIcon() { return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>; }
function ErrorIcon() { return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" x2="9" y1="9" y2="15" /><line x1="9" x2="15" y1="9" y2="15" /></svg>; }
function AlertTriangleIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" x2="12" y1="9" y2="13" /><line x1="12" x2="12.01" y1="17" y2="17" /></svg>; }
function ClockIcon({ className }) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>; }
