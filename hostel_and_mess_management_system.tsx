import React, { useState, useEffect, useMemo } from 'react';

// --- TYPO-TOLERANT NORMALIZATION HELPER ---
const isAccommodation = (type) => {
  if (!type) return false;
  const normalized = type.toLowerCase().trim();
  return normalized.includes('accom') || normalized.includes('food') || normalized.includes('resident');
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

const INITIAL_STUDENTS = [
  {
    id: "A1-2026-001",
    name: "Aarav Patel",
    email: "aarav.patel@a1boyshostel.com",
    contact: "+91 98765 43210",
    parentName: "Rajesh Patel",
    parentContact: "+91 98765 43211",
    studentType: "Accommodation & Food", 
    room: "101",
    branch: "CSE",
    year: "3rd Year",
    dateOfJoining: "2026-01-01",
    avatarColor: "from-amber-400 to-amber-600",
    messEnrolled: true,
    monthlyLedger: [
      { id: "M1", monthName: "January 2026", amountDue: 6000, status: "Paid", txRef: "UPI-ARAV-JAN", paymentDate: "2026-01-05" },
      { id: "M2", monthName: "February 2026", amountDue: 6000, status: "Paid", txRef: "UPI-ARAV-FEB", paymentDate: "2026-02-04" },
      { id: "M3", monthName: "March 2026", amountDue: 6000, status: "Paid", txRef: "UPI-ARAV-MAR", paymentDate: "2026-03-05" },
      { id: "M4", monthName: "April 2026", amountDue: 6000, status: "Paid", txRef: "UPI-ARAV-APR", paymentDate: "2026-04-05" },
      { id: "M5", monthName: "May 2026", amountDue: 6000, status: "Paid", txRef: "UPI-ARAV-MAY", paymentDate: "2026-05-02" },
      { id: "M6", monthName: "June 2026", amountDue: 6000, status: "Paid", txRef: "UPI-ARAV-JUN", paymentDate: "2026-06-01" }
    ],
    transactions: [
      { id: "TXN-9821A", type: "Consolidated Fees", amount: 36000, date: "2026-01-05", ref: "UPI-ARAV-CON", status: "Success" }
    ]
  },
  {
    id: "A1-2026-002",
    name: "Vikram Malhotra",
    email: "vikram.m@a1boyshostel.com",
    contact: "+91 91234 56789",
    parentName: "Anil Malhotra",
    parentContact: "+91 91234 56780",
    studentType: "Accommodation & Food",
    room: "102",
    branch: "ECE",
    year: "2nd Year",
    dateOfJoining: "2026-01-01",
    avatarColor: "from-rose-400 to-rose-600",
    messEnrolled: true,
    monthlyLedger: [
      { id: "M1", monthName: "January 2026", amountDue: 6000, status: "Paid", txRef: "NET-VIK-JAN", paymentDate: "2026-01-12" },
      { id: "M2", monthName: "February 2026", amountDue: 6000, status: "Paid", txRef: "NET-VIK-FEB", paymentDate: "2026-02-10" },
      { id: "M3", monthName: "March 2026", amountDue: 6000, status: "Paid", txRef: "NET-VIK-MAR", paymentDate: "2026-03-11" },
      { id: "M4", monthName: "April 2026", amountDue: 6000, status: "Paid", txRef: "NET-VIK-APR", paymentDate: "2026-04-12" },
      { id: "M5", monthName: "May 2026", amountDue: 6000, status: "Unpaid", txRef: "", paymentDate: null },
      { id: "M6", monthName: "June 2026", amountDue: 6000, status: "Unpaid", txRef: "", paymentDate: null }
    ],
    transactions: [
      { id: "TXN-1120A", type: "Consolidated Fees", amount: 24000, date: "2026-01-12", ref: "NET-VIKR-5542", status: "Success" }
    ]
  },
  {
    id: "A1-2026-003",
    name: "Rohan Das",
    email: "rohan.das@a1boyshostel.com",
    contact: "+91 88990 11223",
    parentName: "Sanjay Das",
    parentContact: "+91 88990 11224",
    studentType: "Mess Only", 
    room: "N/A",
    branch: "MEC",
    year: "4th Year",
    dateOfJoining: "2026-03-01",
    avatarColor: "from-blue-400 to-blue-600",
    messEnrolled: true,
    monthlyLedger: [
      { id: "M1", monthName: "March 2026", amountDue: 2500, status: "Paid", txRef: "UPI-ROH-MAR", paymentDate: "2026-03-04" },
      { id: "M2", monthName: "April 2026", amountDue: 2500, status: "Paid", txRef: "UPI-ROH-APR", paymentDate: "2026-04-05" },
      { id: "M3", monthName: "May 2026", amountDue: 2500, status: "Paid", txRef: "UPI-ROH-MAY", paymentDate: "2026-05-02" },
      { id: "M4", monthName: "June 2026", amountDue: 2500, status: "Unpaid", txRef: "", paymentDate: null }
    ],
    transactions: [
      { id: "TXN-3301", type: "Mess Only Fees", amount: 7500, date: "2026-03-04", ref: "UPI-ROH-MAR", status: "Success" }
    ]
  },
  {
    id: "A1-2026-004",
    name: "Siddharth Verma",
    email: "sid.verma@a1boyshostel.com",
    contact: "+91 77665 54433",
    parentName: "Manoj Verma",
    parentContact: "+91 77665 54434",
    studentType: "Accommodation & Food",
    room: "105",
    branch: "CSD",
    year: "1st Year",
    dateOfJoining: "2026-01-01",
    avatarColor: "from-indigo-400 to-indigo-600",
    messEnrolled: true,
    monthlyLedger: [
      { id: "M1", monthName: "January 2026", amountDue: 6000, status: "Paid", txRef: "UPI-SID-JAN", paymentDate: "2026-01-08" },
      { id: "M2", monthName: "February 2026", amountDue: 6000, status: "Paid", txRef: "UPI-SID-FEB", paymentDate: "2026-02-05" },
      { id: "M3", monthName: "March 2026", amountDue: 6000, status: "Paid", txRef: "UPI-SID-MAR", paymentDate: "2026-03-05" },
      { id: "M4", monthName: "April 2026", amountDue: 6000, status: "Paid", txRef: "UPI-SID-APR", paymentDate: "2026-04-06" },
      { id: "M5", monthName: "May 2026", amountDue: 6000, status: "Paid", txRef: "UPI-SID-MAY", paymentDate: "2026-05-04" },
      { id: "M6", monthName: "June 2026", amountDue: 6000, status: "Paid", txRef: "UPI-SID-JUN", paymentDate: "2026-06-01" }
    ],
    transactions: [
      { id: "TXN-4421Z", type: "Consolidated Fees", amount: 36000, date: "2026-01-08", ref: "UPI-SID-7763", status: "Success" }
    ]
  }
];

const INITIAL_MESS_MENU = {
  Monday: { Breakfast: "Aloo Paratha & Curd", Lunch: "Veg Thali (Dal, Rice, Roti, Subji)", Dinner: "Paneer Masala & Tandoori Roti" },
  Tuesday: { Breakfast: "Idli Sambar & Chutney", Lunch: "Rajma Chawal & Papad", Dinner: "Alu Gobi, Dal fry & Phulka" },
  Wednesday: { Breakfast: "Poha & Sev, Tea", Lunch: "Kadahi Paneer, Rice, Roti", Dinner: "Chicken Curry / Paneer Bhurji & Chapati" },
  Thursday: { Breakfast: "Uttapam & Coconut Chutney", Lunch: "Kadi Chawal & Bhindi Fry", Dinner: "Mix Veg, Dal Tadka, Jeera Rice" },
  Friday: { Breakfast: "Bread Omlette / Butter Toast", Lunch: "Chole Bhature & Lassi", Dinner: "Egg Curry / Malai Kofta & Roti" },
  Saturday: { Breakfast: "Veg Sandwich & Coffee", Lunch: "Veg Pulav & Raita", Dinner: "Mushroom Masala, Butter Naan" },
  Sunday: { Breakfast: "Special Puri Bhaji", Lunch: "Dum Biryani (Veg/Chicken)", Dinner: "Special Feast: Paneer Tikka & Chocolate Lava Cake" },
};

const INITIAL_NOTICES = [
  { id: 1, title: "Maintenance Shutdown", content: "Geyser repairs in Block A scheduled on Wednesday from 9:00 AM to 12:00 PM. Water supply might be temporarily unavailable.", date: "2026-06-01", type: "warning" },
  { id: 2, title: "Sunday Grand Feast Menu", content: "Sunday dinner will feature live counter Paneer Tikka, Butter Naan, and Chocolate Lava Cake for all enrolled mess members!", date: "2026-05-31", type: "info" },
  { id: 3, title: "Hostel & Mess Fee Due Reminder", content: "Dues for the current term must be cleared by June 10th to avoid a late penalty or suspension of mess privileges.", date: "2026-05-28", type: "urgent" }
];

const INITIAL_RATINGS = [
  { id: 1, studentName: "Aarav Patel", meal: "Breakfast (Aloo Paratha)", rating: 5, comment: "Parathas were hot and amazing!", date: "Today" }
];

const INITIAL_COMPLAINTS = [
  { id: 1, studentId: "A1-2026-001", studentName: "Aarav Patel", category: "Plumbing", room: "101", title: "Bathroom tap leak", description: "The faucet in the toilet toilet faucet drips continuously, making the floor wet.", date: "2026-06-02", status: "Pending" },
  { id: 2, studentId: "A1-2026-002", studentName: "Vikram Malhotra", category: "Electrical", room: "102", title: "Ceiling fan making clicking noises", description: "The ceiling fan at regulator speed 3 makes a loud clicking noise.", date: "2026-06-01", status: "In Progress" }
];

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
            Premium student living & automated mess compliance. Designed for dynamic portion scheduling, waste-minimization, and transparent ledger audits.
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
            <li className="flex items-center gap-2">📍 Block-A & B, University Campus Rd</li>
            <li className="flex items-center gap-2">📞 Office: +91 98765 43210</li>
            <li className="flex items-center gap-2">✉️ <span className="hover:text-[#FFC300] cursor-pointer">warden@a1boyshostel.com</span></li>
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
            <a href="tel:+919999988888" className="inline-flex items-center gap-1.5 bg-red-950/40 border border-red-900 text-red-400 px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-red-900 hover:text-white transition-all">
              📞 Hotline: +91 99999 88888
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
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [messMenu, setMessMenu] = useState(INITIAL_MESS_MENU);
  const [notices, setNotices] = useState(INITIAL_NOTICES);
  const [feedback, setFeedback] = useState(INITIAL_RATINGS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [mealSkips, setMealSkips] = useState([
    { studentId: "A1-2026-002", mealType: "Lunch", date: "Today" }
  ]);
  
  // Real-time Warden notifications for student registrations
  const [adminNotifications, setAdminNotifications] = useState([
    { id: 1, message: "System Initialized: 4 pre-registered students synced to the roster.", date: "Today", read: false }
  ]);
  
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterHostelFee, setFilterHostelFee] = useState('all');
  const [filterMessFee, setFilterMessFee] = useState('all');
  const [filterStudentType, setFilterStudentType] = useState('all');
  const [toasts, setToasts] = useState([]);
  
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isFeeUpdateModalOpen, setIsFeeUpdateModalOpen] = useState(false);
  const [feeTargetStudent, setFeeTargetStudent] = useState(null);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '', userType: 'student' });
  const [signupForm, setSignupForm] = useState({
    name: '', email: '', contact: '', password: '', userType: 'student',
    studentType: 'Accommodation & Food', room: '', branch: 'CSE', year: '1st Year', dateOfJoining: '2026-01-01'
  });

  const [studentForm, setStudentForm] = useState({
    name: '', email: '', contact: '', parentName: '', parentContact: '',
    studentType: 'Accommodation & Food', room: '', branch: 'CSE', year: '1st Year', dateOfJoining: '2026-01-01'
  });
  
  // Custom states to handle the newly updated month-wise editor
  const [selectedLedgerMonthId, setSelectedLedgerMonthId] = useState('');
  const [ledgerMonthForm, setLedgerMonthForm] = useState({
    status: 'Unpaid',
    txRef: ''
  });

  const [noticeForm, setNoticeForm] = useState({ title: '', content: '', type: 'info' });
  const [mealRating, setMealRating] = useState({ rating: 5, comment: '', mealType: 'Breakfast' });
  const [studentComplaint, setStudentComplaint] = useState({ category: 'Plumbing', title: '', description: '' });

  const activeStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || students[0];
  }, [students, selectedStudentId]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      addToast("Please fill in all details.", "error");
      return;
    }

    if (loginForm.userType === 'admin') {
      setRole('admin');
      setIsLoggedIn(true);
      setCurrentScreen('app');
      setActiveTab('dashboard');
      addToast("Successfully authorized as Warden!", "success");
    } else {
      const foundStudent = students.find(s => s.email.toLowerCase() === loginForm.email.toLowerCase());
      if (foundStudent) {
        setSelectedStudentId(foundStudent.id);
        setRole('student');
        setIsLoggedIn(true);
        setCurrentScreen('app');
        addToast(`Welcome back, ${foundStudent.name}!`, "success");
      } else {
        addToast("No student registered with this email. Creating a demo student session.", "warning");
        const demoStudent = students[0];
        setSelectedStudentId(demoStudent.id);
        setRole('student');
        setIsLoggedIn(true);
        setCurrentScreen('app');
      }
    }
  };

  const generateMonthlyLedger = (joiningDate, isResident) => {
    const monthsList = [
      "January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026"
    ];
    
    // Parse month from joining date (Format expected: YYYY-MM-DD)
    const joinMonthIndex = joiningDate ? parseInt(joiningDate.split('-')[1], 10) - 1 : 0;
    const monthlyRate = isResident ? 6000 : 2500;
    
    const ledger = [];
    for (let i = joinMonthIndex; i < monthsList.length; i++) {
      if (monthsList[i]) {
        ledger.push({
          id: `M-${Date.now()}-${i}`,
          monthName: monthsList[i],
          amountDue: monthlyRate,
          status: "Unpaid",
          txRef: "",
          paymentDate: null
        });
      }
    }
    return ledger;
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    if (!signupForm.name || !signupForm.email || !signupForm.password) {
      addToast("Please fill in the required fields.", "error");
      return;
    }

    if (signupForm.userType === 'admin') {
      setRole('admin');
      setIsLoggedIn(true);
      setCurrentScreen('app');
      setActiveTab('dashboard');
      addToast("Admin Account Created! Warden status granted.", "success");
    } else {
      const newId = `A1-2026-${String(students.length + 101).padStart(3, '0')}`;
      const normalizedType = isAccommodation(signupForm.studentType) ? 'Accommodation & Food' : 'Mess Only';
      const isResident = isAccommodation(normalizedType);
      
      const newStudent = {
        id: newId,
        name: signupForm.name,
        email: signupForm.email,
        contact: signupForm.contact || "+91 99999 88888",
        parentName: "Guardian of " + signupForm.name,
        parentContact: "+91 90000 00000",
        studentType: normalizedType,
        room: !isResident ? 'N/A' : (signupForm.room || "101"),
        branch: signupForm.branch,
        year: signupForm.year,
        dateOfJoining: signupForm.dateOfJoining || "2026-01-01",
        avatarColor: "from-amber-400 to-amber-600",
        messEnrolled: true,
        monthlyLedger: generateMonthlyLedger(signupForm.dateOfJoining || "2026-01-01", isResident),
        transactions: []
      };

      setStudents(prev => [...prev, newStudent]);
      
      setAdminNotifications(prev => [
        {
          id: Date.now(),
          message: `Self-Registration Alert: ${signupForm.name} joined as a ${normalizedType} student (${!isResident ? 'Day Scholar' : 'Room ' + (signupForm.room || "101")}).`,
          date: "Just Now",
          read: false
        },
        ...prev
      ]);

      setSelectedStudentId(newId);
      setRole('student');
      setIsLoggedIn(true);
      setCurrentScreen('app');
      addToast(`Registration Successful! Welcome to A1, ${signupForm.name}!`, "success");
    }
  };

  const triggerLogout = () => {
    setIsLoggedIn(false);
    setCurrentScreen('landing');
    addToast("Logged out successfully.", "info");
  };

  const handleStudentFormChange = (updatedFields) => {
    setStudentForm(prev => {
      const merged = { ...prev, ...updatedFields };
      if (isAccommodation(merged.studentType)) {
        if (!isAccommodation(prev.studentType)) {
          merged.room = '';
          merged.messEnrolled = true;
        }
      } else {
        merged.room = 'N/A';
        merged.messEnrolled = true;
      }
      return merged;
    });
  };

  const handleSaveStudent = (e) => {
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
      // Re-generate ledger only if joining date or student type changed
      const ledgerChanged = editingStudent.dateOfJoining !== studentForm.dateOfJoining || editingStudent.studentType !== normalizedType;
      
      setStudents(prev => prev.map(s => s.id === editingStudent.id ? {
        ...s,
        ...studentForm,
        studentType: normalizedType,
        monthlyLedger: ledgerChanged ? generateMonthlyLedger(studentForm.dateOfJoining, isResident) : s.monthlyLedger
      } : s));
      addToast("Student record updated successfully!", "success");
    } else {
      const newId = `A1-2026-0${students.length + 1}`;
      const newStudent = {
        ...studentForm,
        id: newId,
        studentType: normalizedType,
        avatarColor: randGradient,
        monthlyLedger: generateMonthlyLedger(studentForm.dateOfJoining, isResident),
        transactions: []
      };
      setStudents(prev => [...prev, newStudent]);
      addToast("New student registered successfully!", "success");
    }
    setIsStudentModalOpen(false);
    setEditingStudent(null);
  };

  const handleEditClick = (student) => {
    setEditingStudent(student);
    setStudentForm({
      name: student.name,
      email: student.email,
      contact: student.contact,
      parentName: student.parentName,
      parentContact: student.parentContact,
      studentType: student.studentType || 'Accommodation & Food',
      room: student.room,
      branch: student.branch || 'CSE',
      year: student.year,
      dateOfJoining: student.dateOfJoining || '2026-01-01'
    });
    setIsStudentModalOpen(true);
  };

  const handleDeleteStudent = (id) => {
    if (window.confirm("Delete this student profile from the hostel roster?")) {
      setStudents(prev => prev.filter(s => s.id !== id));
      addToast("Student record removed from hostel ledger.", "warning");
    }
  };

  const handleOpenFeeModal = (student) => {
    setFeeTargetStudent(student);
    
    // Select the first unpaid month as default target month, or default to the first ledger item
    const firstUnpaidMonth = student.monthlyLedger.find(m => m.status === 'Unpaid') || student.monthlyLedger[0];
    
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

  // Switch month selections inside the update modal dynamically
  const handleLedgerMonthChange = (monthId) => {
    setSelectedLedgerMonthId(monthId);
    const targetMonth = feeTargetStudent.monthlyLedger.find(m => m.id === monthId);
    if (targetMonth) {
      setLedgerMonthForm({
        status: targetMonth.status,
        txRef: targetMonth.txRef || ''
      });
    }
  };

  const handleSaveFeeUpdate = (e) => {
    e.preventDefault();
    if (!feeTargetStudent || !selectedLedgerMonthId) return;

    // Create a new transaction log if this month has been marked as Paid
    const targetMonthBefore = feeTargetStudent.monthlyLedger.find(m => m.id === selectedLedgerMonthId);
    const markedPaidNow = ledgerMonthForm.status === 'Paid' && targetMonthBefore.status !== 'Paid';
    
    const updatedTransactions = [...feeTargetStudent.transactions];
    if (markedPaidNow) {
      updatedTransactions.push({
        id: `TXN-${Math.floor(1000 + Math.random() * 9000)}M`,
        type: `Monthly Fee: ${targetMonthBefore.monthName}`,
        amount: targetMonthBefore.amountDue,
        date: new Date().toISOString().split('T')[0],
        ref: ledgerMonthForm.txRef || `A1-WDR-MANUAL`,
        status: "Success"
      });
    }

    setStudents(prev => prev.map(s => {
      if (s.id === feeTargetStudent.id) {
        const updatedLedger = s.monthlyLedger.map(m => m.id === selectedLedgerMonthId ? {
          ...m,
          status: ledgerMonthForm.status,
          txRef: ledgerMonthForm.txRef,
          paymentDate: ledgerMonthForm.status === 'Paid' ? new Date().toISOString().split('T')[0] : null
        } : m);

        return {
          ...s,
          monthlyLedger: updatedLedger,
          transactions: updatedTransactions
        };
      }
      return s;
    }));

    addToast(`Ledger updated successfully for ${feeTargetStudent.name}`, "success");
    setIsFeeUpdateModalOpen(false);
  };

  const handleSaveNotice = (e) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.content) {
      addToast("Please fill out the notice title and body.", "error");
      return;
    }
    const newNotice = {
      id: Date.now(),
      title: noticeForm.title,
      content: noticeForm.content,
      type: noticeForm.type,
      date: new Date().toISOString().split('T')[0]
    };
    setNotices(prev => [newNotice, ...prev]);
    setIsNoticeModalOpen(false);
    setNoticeForm({ title: '', content: '', type: 'info' });
    addToast("New announcement pinned to board!", "success");
  };

  const handleDeleteNotice = (id) => {
    setNotices(prev => prev.filter(n => n.id !== id));
    addToast("Announcement removed.", "info");
  };

  const handleMenuUpdate = (day, mealType, value) => {
    setMessMenu(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: value
      }
    }));
    addToast(`Menu updated for ${day} ${mealType}`, "success");
  };

  const handleToggleSkipMeal = (mealType) => {
    const isAlreadySkipped = mealSkips.some(s => s.studentId === activeStudent.id && s.mealType === mealType);
    if (isAlreadySkipped) {
      setMealSkips(prev => prev.filter(s => !(s.studentId === activeStudent.id && s.mealType === mealType)));
      addToast(`Opted back into ${mealType} meal!`, "success");
    } else {
      setMealSkips(prev => [...prev, { studentId: activeStudent.id, mealType, date: "Today" }]);
      addToast(`Opted out of ${mealType}. Kitchen updated.`, "warning");
    }
  };

  const handleStudentPayMonth = (monthLedgerId) => {
    const mockRef = `UPI-A1-${Math.floor(100000 + Math.random() * 900000)}`;
    
    setStudents(prev => prev.map(s => {
      if (s.id === activeStudent.id) {
        const targetMonth = s.monthlyLedger.find(m => m.id === monthLedgerId);
        if (!targetMonth) return s;

        const updatedLedger = s.monthlyLedger.map(m => m.id === monthLedgerId ? {
          ...m,
          status: "Paid",
          txRef: mockRef,
          paymentDate: new Date().toISOString().split('T')[0]
        } : m);

        const updatedTransactions = [
          {
            id: `TXN-${Math.floor(1000 + Math.random() * 9000)}S`,
            type: `Consolidated payment: ${targetMonth.monthName}`,
            amount: targetMonth.amountDue,
            date: new Date().toISOString().split('T')[0],
            ref: mockRef,
            status: "Success"
          },
          ...s.transactions
        ];

        return {
          ...s,
          monthlyLedger: updatedLedger,
          transactions: updatedTransactions
        };
      }
      return s;
    }));

    addToast(`Month payment authorized! Reference ID: ${mockRef}`, "success");
  };

  const handlePostFeedback = (e) => {
    e.preventDefault();
    if (!mealRating.comment) {
      addToast("Please write a small comment on your rating", "error");
      return;
    }
    const newFb = {
      id: Date.now(),
      studentName: activeStudent.name,
      meal: `${mealRating.mealType} (${messMenu[getCurrentDay()][mealRating.mealType]})`,
      rating: Number(mealRating.rating),
      comment: mealRating.comment,
      date: "Today"
    };
    setFeedback(prev => [newFb, ...prev]);
    addToast("Thank you for rating today's meal!", "success");
    setMealRating({ rating: 5, comment: '', mealType: 'Breakfast' });
  };

  const handlePostComplaint = (e) => {
    e.preventDefault();
    if (!studentComplaint.title || !studentComplaint.description) {
      addToast("Please fill in the complaint details.", "error");
      return;
    }
    const newComplaint = {
      id: Date.now(),
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      category: studentComplaint.category,
      room: activeStudent.room,
      title: studentComplaint.title,
      description: studentComplaint.description,
      date: new Date().toISOString().split('T')[0],
      status: "Pending"
    };
    setComplaints(prev => [newComplaint, ...prev]);
    setStudentComplaint({ category: 'Plumbing', title: '', description: '' });
    addToast("Complaint filed successfully! Warden notified.", "success");
  };

  const handleUpdateComplaintStatus = (complaintId, nextStatus) => {
    setComplaints(prev => prev.map(c => c.id === complaintId ? { ...c, status: nextStatus } : c));
    addToast(`Complaint status updated to: ${nextStatus}`, "info");
  };

  const handleExportCSV = (reportType) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    if (reportType === 'students') {
      csvContent += "ID,Name,Email,Type,Room,Branch,Year,Date of Joining,Outstanding Dues\n";
      students.forEach(s => {
        const outstanding = s.monthlyLedger.reduce((sum, m) => m.status === 'Unpaid' ? sum + m.amountDue : sum, 0);
        csvContent += `${s.id},"${s.name}",${s.email},"${s.studentType}",${s.room},${s.branch},${s.year},${s.dateOfJoining},₹${outstanding}\n`;
      });
    } else if (reportType === 'prep') {
      csvContent += "Meal Type,Menu Item,Total Active Students,Skips Today,Final Headcount\n";
      const today = getCurrentDay();
      const menuToday = messMenu[today];
      const activeMessMembers = students.filter(s => s.messEnrolled).length;
      Object.keys(menuToday).forEach(meal => {
        const skippedCount = mealSkips.filter(s => s.mealType === meal).length;
        csvContent += `"${meal}","${menuToday[meal]}",${activeMessMembers},${skippedCount},${activeMessMembers - skippedCount}\n`;
      });
    } else if (reportType === 'defaulters') {
      csvContent += "ID,Name,Type,Room,Unpaid Months,Outstanding Dues\n";
      students.forEach(s => {
        const unpaidMonths = s.monthlyLedger.filter(m => m.status === 'Unpaid');
        const outstanding = unpaidMonths.reduce((sum, m) => sum + m.amountDue, 0);
        if (outstanding > 0) {
          const monthsStr = unpaidMonths.map(m => m.monthName).join('; ');
          csvContent += `${s.id},"${s.name}","${s.studentType}",${s.room},"${monthsStr}",${outstanding}\n`;
        }
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `A1_boys_hostel_${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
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
    
    // Sum outstanding balances from monthly ledgers of all active students
    const totalDues = students.reduce((acc, student) => {
      const unpaidSum = student.monthlyLedger.reduce((sum, month) => {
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
        student.branch.toLowerCase().includes(searchQuery.toLowerCase());
      
      const unpaidMonths = student.monthlyLedger.filter(m => m.status === 'Unpaid');
      const hasOutstanding = unpaidMonths.length > 0;
      
      let matchesHostel = true;
      if (filterHostelFee !== 'all') {
        if (filterHostelFee === 'Unpaid') matchesHostel = hasOutstanding;
        if (filterHostelFee === 'Paid') matchesHostel = !hasOutstanding;
      }

      let matchesType = filterStudentType === 'all' || 
        (filterStudentType === 'Accommodation & Food' && isAccommodation(student.studentType)) ||
        (filterStudentType === 'Mess Only' && !isAccommodation(student.studentType));

      return matchesSearch && matchesHostel && matchesType;
    });
  }, [students, searchQuery, filterHostelFee, filterStudentType]);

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
                
                {role === 'student' && (
                  <>
                    <div className="h-4 w-[1px] bg-slate-800"></div>
                    <select
                      value={selectedStudentId}
                      onChange={(e) => {
                        setSelectedStudentId(e.target.value);
                        addToast(`Switched workspace: ${students.find(s => s.id === e.target.value)?.name}`, "info");
                      }}
                      className="bg-transparent text-xs font-bold text-slate-300 focus:outline-none max-w-[120px] truncate cursor-pointer"
                    >
                      {students.map(s => (
                        <option key={s.id} value={s.id} className="bg-slate-900 text-white text-xs">
                          {s.name.split(' ')[0]} ({s.room === 'N/A' ? 'Mess Only' : s.room})
                        </option>
                      ))}
                    </select>
                  </>
                )}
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
                  setSignupForm({ name: '', email: '', contact: '', password: '', userType: 'student', studentType: 'Accommodation & Food', room: '', branch: 'CSE', year: '1st Year', dateOfJoining: '2026-01-01' });
                  setCurrentScreen('signup');
                }}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${currentScreen === 'signup' ? 'bg-amber-500 text-black' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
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
              Manage student accommodation profiles, chronological monthly fees, live mess menu editors, and parent contacts in a high-fidelity dashboard.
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

          {/* Quick Demo Access Area */}
          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl space-y-6 shadow-sm">
            <div className="text-center space-y-1">
              <h3 className="text-xl font-bold">Fast Evaluation Access</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">Simulate system behaviors instantly using our demo presets:</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div 
                onClick={() => {
                  setRole('admin');
                  setIsLoggedIn(true);
                  setCurrentScreen('app');
                  setActiveTab('dashboard');
                  addToast("Logged in as Super Admin (Warden)", "success");
                }}
                className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:scale-[1.02] cursor-pointer transition-all space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-amber-50/10 text-amber-500 rounded-xl">🛡️</span>
                  <h4 className="font-bold text-sm">Warden (Admin)</h4>
                </div>
                <p className="text-xs text-slate-400">Manage student CRUD lists, month-wise fees, notices, and dynamic kitchen headcount reports.</p>
                <span className="inline-block text-[10px] font-bold text-amber-500">Instant Access &rarr;</span>
              </div>

              <div 
                onClick={() => {
                  setSelectedStudentId("A1-2026-001");
                  setRole('student');
                  setIsLoggedIn(true);
                  setCurrentScreen('app');
                  addToast("Logged in as Aarav Patel (Resident student)", "success");
                }}
                className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-[#FFC300] hover:scale-[1.02] cursor-pointer transition-all space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-emerald-50/10 text-emerald-500 rounded-xl">🏢</span>
                  <h4 className="font-bold text-sm">Resident (Consolidated Paid)</h4>
                </div>
                <p className="text-xs text-slate-400">Aarav enjoys unified Accommodation & Food access, monthly timelines, and dish feedback features.</p>
                <span className="inline-block text-[10px] font-bold text-amber-500">Instant Access &rarr;</span>
              </div>

              <div 
                onClick={() => {
                  setSelectedStudentId("A1-2026-003");
                  setRole('student');
                  setIsLoggedIn(true);
                  setCurrentScreen('app');
                  addToast("Logged in as Rohan Das (Mess Only)", "warning");
                }}
                className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-[#FFC300] hover:scale-[1.02] cursor-pointer transition-all space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-blue-50/10 text-blue-500 rounded-xl">🍽️</span>
                  <h4 className="font-bold text-sm">Mess Only (Unpaid Commuter)</h4>
                </div>
                <p className="text-xs text-slate-400">Exempt from hostel boarding, has outstanding monthly mess fees.</p>
                <span className="inline-block text-[10px] font-bold text-[#FFC300]">Instant Access &rarr;</span>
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

              <button
                type="submit"
                className="w-full bg-[#FFC300] hover:bg-yellow-500 text-black font-extrabold py-3 rounded-xl text-xs transition-all shadow-sm"
              >
                Sign In
              </button>
            </form>

            <div className="text-center">
              <span className="text-xs text-slate-500">Don't have an account? </span>
              <button
                onClick={() => {
                  setSignupForm({ name: '', email: '', contact: '', password: '', userType: 'student', studentType: 'Accommodation & Food', room: '', branch: 'CSE', year: '1st Year', dateOfJoining: '2026-01-01' });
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
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Joining Month *</label>
                      <select
                        value={signupForm.dateOfJoining}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, dateOfJoining: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <option value="2026-01-01">January 2026</option>
                        <option value="2026-02-01">February 2026</option>
                        <option value="2026-03-01">March 2026</option>
                        <option value="2026-04-01">April 2026</option>
                        <option value="2026-05-01">May 2026</option>
                        <option value="2026-06-01">June 2026</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Room No</label>
                      <input
                        type="text"
                        disabled={!isAccommodation(signupForm.studentType)}
                        placeholder={!isAccommodation(signupForm.studentType) ? 'N/A' : 'e.g. 101'}
                        value={!isAccommodation(signupForm.studentType) ? 'N/A' : signupForm.room}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, room: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Department</label>
                      <select
                        value={signupForm.branch}
                        onChange={(e) => setSignupForm(prev => ({ ...prev, branch: e.target.value }))}
                        className="w-full border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <option value="CSE">CSE (Computer Science)</option>
                        <option value="CSD">CSD (Data Science)</option>
                        <option value="CSB">CSB (Business Systems)</option>
                        <option value="ECE">ECE (Electronics & Comm)</option>
                        <option value="EEE">EEE (Electrical & Electronics)</option>
                        <option value="MEC">MEC (Mechanical)</option>
                        <option value="CIVIL">CIVIL (Civil)</option>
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
                          studentType: 'Accommodation & Food', room: '', branch: 'CSE', year: '1st Year', dateOfJoining: '2026-01-01'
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
                  {['dashboard', 'directory', 'financials', 'mess', 'announcements'].map(tabId => (
                    <button
                      key={tabId}
                      onClick={() => setActiveTab(tabId)}
                      className={`flex flex-col items-center gap-1 flex-1 py-1 px-2 rounded-lg text-[10px] font-bold ${activeTab === tabId ? 'bg-amber-500 text-black' : 'text-slate-600 dark:text-slate-400'}`}
                    >
                      {tabId === 'dashboard' && <HomeIcon className="w-4 h-4" />}
                      {tabId === 'directory' && <UsersIcon className="w-4 h-4" />}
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
                            Live Warden Notification Feed (Instant Registration Sync)
                          </h4>
                          <button 
                            onClick={() => {
                              setAdminNotifications([]);
                              addToast("Warden activity logs cleared.", "info");
                            }} 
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
                          <AlertTriangleIcon className="w-3.5 h-3.5 animate-pulse" /> Unified monthly auditing active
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
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 lg:col-span-2 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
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
                            placeholder="Search by student name, room, department..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl animate-fade-in"
                          />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                          <button onClick={() => handleExportCSV('students')} className="flex-1 md:flex-initial text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-white px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1.5 transition-all">
                            <DownloadIcon className="w-3.5 h-3.5" /> Export List
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                              
                              // Calculate outstanding months & sums
                              const unpaidMonths = student.monthlyLedger.filter(m => m.status === 'Unpaid');
                              const totalOutstandingSum = unpaidMonths.reduce((sum, m) => sum + m.amountDue, 0);

                              return (
                                <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                  <td className="py-4 px-6">
                                    <div className="flex items-center gap-3">
                                      <div className={`h-9 w-9 rounded-full bg-gradient-to-tr ${student.avatarColor || 'from-[#FFC300] to-[#E5B000]'} flex items-center justify-center font-extrabold text-sm text-black shadow-sm`}>
                                        {student.name.charAt(0)}
                                      </div>
                                      <div>
                                        <span className="font-extrabold block">{student.name}</span>
                                        <span className="text-[10px] text-slate-400 font-mono">{student.id} • {student.year} ({student.branch})</span>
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
                        const unpaidMonths = student.monthlyLedger.filter(m => m.status === 'Unpaid');
                        const totalOutstanding = unpaidMonths.reduce((sum, m) => sum + m.amountDue, 0);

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
                                      value={messMenu[day][meal]}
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
                          <div className="space-y-3">
                            {students.filter(s => {
                              const unpaidMonths = s.monthlyLedger.filter(m => m.status === 'Unpaid');
                              return unpaidMonths.length > 0;
                            }).map(s => {
                              const totalDues = s.monthlyLedger.reduce((sum, m) => m.status === 'Unpaid' ? sum + m.amountDue : sum, 0);
                              return (
                                <div key={s.id} className="p-3 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 rounded-lg flex items-center justify-between">
                                  <div>
                                    <span className="text-xs font-bold block">{s.name}</span>
                                    <span className="text-[10px] text-slate-400">Room {s.room} • ₹{totalDues.toLocaleString()} Overdue</span>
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
                  <div className="space-y-6 animate-fade-in animate-scale-in">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="font-extrabold text-lg">Broadcast Circulars</h3>
                          <p className="text-xs text-slate-400">Manage notices pinned dynamically across academic profiles.</p>
                        </div>
                        <button onClick={() => setIsNoticeModalOpen(true)} className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 shadow-sm transition-all">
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
                    Branch: <span className="font-bold text-amber-400">{activeStudent.branch} ({activeStudent.year})</span> • 
                    Housing: <span className="font-extrabold text-white">{!isAccommodation(activeStudent.studentType) ? 'Day Scholar Commuter' : `Hostel Room ${activeStudent.room}`}</span> • 
                    Joined: <span className="font-semibold text-amber-400">{activeStudent.dateOfJoining}</span>
                  </p>
                </div>
                
                <div className="flex gap-4">
                  <div className="bg-white/5 border border-white/10 backdrop-blur-md py-3 px-4 rounded-2xl text-center">
                    <span className="text-[10px] text-amber-400 block font-bold uppercase tracking-wider">Month-wise Compliance</span>
                    <span className={`text-sm font-bold ${activeStudent.monthlyLedger.some(m => m.status === 'Unpaid') ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {activeStudent.monthlyLedger.some(m => m.status === 'Unpaid') ? 'Dues Outstanding' : 'All Settled'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Outstanding Billing Lockout Notice */}
              {activeStudent.monthlyLedger.some(m => m.status === 'Unpaid') && (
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
                            const hasDues = activeStudent.monthlyLedger.some(m => m.status === 'Unpaid');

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
                      {activeStudent.monthlyLedger.map((month) => (
                        <div key={month.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-150 dark:border-slate-800 flex flex-col gap-2">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-100">{month.monthName}</span>
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              month.status === 'Paid' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                            }`}>
                              {month.status}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-xs text-slate-500">
                            <span>Amount: ₹{month.amountDue.toLocaleString()}</span>
                            {month.txRef && <span className="font-mono text-[9px] truncate max-w-[120px]">Ref: {month.txRef}</span>}
                          </div>
                          {month.status !== 'Paid' && (
                            <button
                              onClick={() => handleStudentPayMonth(month.id)}
                              className="mt-1 w-full bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-black py-1.5 rounded-lg shadow-sm transition-all"
                            >
                              Clear Dues (₹{month.amountDue.toLocaleString()})
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div>
                      <h4 className="font-extrabold text-xs text-slate-400 uppercase mb-2">Transaction Receipts</h4>
                      <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                        {activeStudent.transactions.map((t, idx) => (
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
                  {(!activeStudent.monthlyLedger.some(m => m.status === 'Unpaid')) && (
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
                          <textarea rows="2" placeholder="Write a short comment..." value={mealRating.comment} onChange={(e) => setMealRating(prev => ({ ...prev, comment: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"></textarea>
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
      <Footer onNavigate={(screen) => setCurrentScreen(screen)} isLoggedIn={isLoggedIn} role={role} />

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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Room Number *</label>
                  <input type="text" required disabled={!isAccommodation(studentForm.studentType)} placeholder={!isAccommodation(studentForm.studentType) ? 'N/A' : 'e.g. 101'} value={studentForm.room} onChange={(e) => handleStudentFormChange({ room: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs disabled:opacity-50" />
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
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Department *</label>
                  <select value={studentForm.branch} onChange={(e) => handleStudentFormChange({ branch: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs">
                    <option value="CSE">CSE (Computer Science)</option>
                    <option value="CSD">CSD (Data Science)</option>
                    <option value="CSB">CSB (Business Systems)</option>
                    <option value="ECE">ECE (Electronics & Comm)</option>
                    <option value="EEE">EEE (Electrical & Electronics)</option>
                    <option value="MEC">MEC (Mechanical)</option>
                    <option value="CIVIL">CIVIL (Civil)</option>
                  </select>
                </div>
              </div>

              {/* MONTH-WISE DATE OF JOINING BLOCK */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider block">Joining & Term Ledger</span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Date of Joining / Entry Month *</label>
                  <select
                    value={studentForm.dateOfJoining}
                    onChange={(e) => handleStudentFormChange({ dateOfJoining: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="2026-01-01">January 2026</option>
                    <option value="2026-02-01">February 2026</option>
                    <option value="2026-03-01">March 2026</option>
                    <option value="2026-04-01">April 2026</option>
                    <option value="2026-05-01">May 2026</option>
                    <option value="2026-06-01">June 2026</option>
                  </select>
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
              <button onClick={() => setIsFeeUpdateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveFeeUpdate} className="p-6 space-y-4">
              
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Month to Update</label>
                <select 
                  value={selectedLedgerMonthId} 
                  onChange={(e) => handleLedgerMonthChange(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                >
                  {feeTargetStudent.monthlyLedger.map(m => (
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
                  (feeTargetStudent.monthlyLedger.find(m => m.id === selectedLedgerMonthId)?.amountDue || 0).toLocaleString()
                }</span></div>
                <div>Status from joining date: <span className="font-semibold">{feeTargetStudent.dateOfJoining}</span></div>
              </div>

              <div className="pt-4 flex gap-2">
                <button type="submit" className="flex-1 bg-[#FFC300] hover:bg-yellow-500 text-black text-xs font-bold py-2 rounded-xl">Update Settle Month</button>
                <button type="button" onClick={() => setIsFeeUpdateModalOpen(false)} className="flex-1 bg-slate-150 dark:bg-slate-850 text-slate-700 dark:text-white text-xs font-bold py-2 rounded-xl">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: POST NOTICE */}
      {isNoticeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl animate-scale-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-extrabold text-base">Post Announcement</h3>
              <button onClick={() => setIsNoticeModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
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
                <textarea rows="4" required value={noticeForm.content} onChange={(e) => setNoticeForm(prev => ({ ...prev, content: e.target.value }))} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"></textarea>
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