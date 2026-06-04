import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

dotenv.config();

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Seeding Initial Data if DB is Empty
async function seedDatabase() {
  // Seed Warden Admin Account
  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    await prisma.admin.create({
      data: {
        email: "a1boyshostel123@gmail.com",
        password: "admin123"
      }
    });
    console.log("Default admin seeded: a1boyshostel123@gmail.com / admin123");
  }

  const studentCount = await prisma.student.count();
  if (studentCount > 0) {
    console.log("Database already has student records, skipping student seed.");
    return;
  }

  console.log("Seeding initial database values...");

  // Seed Mess Menu
  const initialMenu = {
    Monday: { breakfast: "Aloo Paratha & Curd", lunch: "Veg Thali (Dal, Rice, Roti, Subji)", dinner: "Paneer Masala & Tandoori Roti" },
    Tuesday: { breakfast: "Idli Sambar & Chutney", lunch: "Rajma Chawal & Papad", dinner: "Alu Gobi, Dal fry & Phulka" },
    Wednesday: { breakfast: "Poha & Sev, Tea", lunch: "Kadahi Paneer, Rice, Roti", dinner: "Chicken Curry / Paneer Bhurji & Chapati" },
    Thursday: { breakfast: "Uttapam & Coconut Chutney", lunch: "Kadi Chawal & Bhindi Fry", dinner: "Mix Veg, Dal Tadka, Jeera Rice" },
    Friday: { breakfast: "Bread Omlette / Butter Toast", lunch: "Chole Bhature & Lassi", dinner: "Egg Curry / Malai Kofta & Roti" },
    Saturday: { breakfast: "Veg Sandwich & Coffee", lunch: "Veg Pulav & Raita", dinner: "Mushroom Masala, Butter Naan" },
    Sunday: { breakfast: "Special Puri Bhaji", lunch: "Dum Biryani (Veg/Chicken)", dinner: "Special Feast: Paneer Tikka & Chocolate Lava Cake" },
  };

  for (const [day, meals] of Object.entries(initialMenu)) {
    await prisma.messMenuItem.create({
      data: {
        day,
        breakfast: meals.breakfast,
        lunch: meals.lunch,
        dinner: meals.dinner
      }
    });
  }

  // Seed Notices
  const initialNotices = [
    { title: "Maintenance Shutdown", content: "Geyser repairs in Block A scheduled on Wednesday from 9:00 AM to 12:00 PM. Water supply might be temporarily unavailable.", date: "2026-06-01", type: "warning" },
    { title: "Sunday Grand Feast Menu", content: "Sunday dinner will feature live counter Paneer Tikka, Butter Naan, and Chocolate Lava Cake for all enrolled mess members!", date: "2026-05-31", type: "info" },
    { title: "Hostel & Mess Fee Due Reminder", content: "Dues for the current term must be cleared by June 10th to avoid a late penalty or suspension of mess privileges.", date: "2026-05-28", type: "urgent" }
  ];

  for (const notice of initialNotices) {
    await prisma.notice.create({ data: notice });
  }

  // Seed Students
  let initialStudents: any[] = [];
  try {
    const data = fs.readFileSync('./prisma/students.json', 'utf8');
    initialStudents = JSON.parse(data);
  } catch (err) {
    console.error("Error reading ./prisma/students.json:", err);
  }

  for (const s of initialStudents) {
    await prisma.student.create({
      data: {
        id: s.id,
        name: s.name,
        email: s.email,
        contact: s.contact,
        parentName: s.parentName,
        parentContact: s.parentContact,
        studentType: s.studentType,
        room: s.room,
        year: s.year,
        dateOfJoining: s.dateOfJoining,
        avatarColor: s.avatarColor,
        messEnrolled: s.messEnrolled,
        monthlyLedger: {
          create: s.monthlyLedger
        },
        transactions: {
          create: s.transactions
        }
      }
    });
  }

  // Seed Feedback
  await prisma.feedback.create({
    data: {
      studentName: "Aarav Patel",
      meal: "Breakfast (Aloo Paratha)",
      rating: 5,
      comment: "Parathas were hot and amazing!",
      date: "Today"
    }
  });

  // Seed Complaints
  await prisma.complaint.create({
    data: {
      studentId: "A1-2026-001",
      studentName: "Aarav Patel",
      category: "Plumbing",
      room: "101",
      title: "Bathroom tap leak",
      description: "The faucet in the toilet drips continuously, making the floor wet.",
      date: "2026-06-02",
      status: "Pending"
    }
  });
  await prisma.complaint.create({
    data: {
      studentId: "A1-2026-002",
      studentName: "Vikram Malhotra",
      category: "Electrical",
      room: "102",
      title: "Ceiling fan making clicking noises",
      description: "The ceiling fan at regulator speed 3 makes a loud clicking noise.",
      date: "2026-06-01",
      status: "In Progress"
    }
  });

  // Seed initial Admin Notification
  await prisma.adminNotification.create({
    data: {
      message: "System Initialized: 74 pre-registered students synced to the database.",
      date: "Today"
    }
  });

  console.log("Database seeded successfully!");
}

// ----------------- API ROUTES -----------------

// Login Endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;
    if (!email || !password || !userType) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (userType === 'admin') {
      const admin = await prisma.admin.findUnique({
        where: { email: cleanEmail }
      });
      if (admin && admin.password === password) {
        return res.json({ success: true, role: 'admin', user: { email: admin.email } });
      }
      return res.status(401).json({ error: "Invalid Warden credentials" });
    } else {
      const student = await prisma.student.findUnique({
        where: { email: cleanEmail },
        include: {
          monthlyLedger: true,
          transactions: true
        }
      });
      if (student && student.password === password) {
        return res.json({ success: true, role: 'student', user: student });
      }
      return res.status(401).json({ error: "Invalid student credentials" });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Auth Signup Endpoint
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { userType, email, password, name, contact, studentType, room, year, dateOfJoining } = req.body;
    if (!email || !password || !userType) {
      return res.status(400).json({ error: "Email, password, and account type are required." });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (userType === 'admin') {
      if (cleanEmail !== "a1boyshostel123@gmail.com") {
        return res.status(400).json({ error: "Only the primary hostel email (a1boyshostel123@gmail.com) can register as Warden." });
      }

      const existingAdmin = await prisma.admin.findUnique({ where: { email: cleanEmail } });
      if (existingAdmin) {
        const updatedAdmin = await prisma.admin.update({
          where: { email: cleanEmail },
          data: { password }
        });
        return res.json({ success: true, role: 'admin', user: { email: updatedAdmin.email } });
      }

      const admin = await prisma.admin.create({
        data: {
          email: cleanEmail,
          password
        }
      });
      return res.json({ success: true, role: 'admin', user: { email: admin.email } });
    } else {
      const existingStudent = await prisma.student.findUnique({ where: { email: cleanEmail } });
      if (existingStudent) {
        return res.status(400).json({ error: "Student email is already registered." });
      }

      const count = await prisma.student.count();
      const newId = `A1-2026-${String(count + 101).padStart(3, '0')}`;

      const isResident = studentType.toLowerCase().includes('accom') || studentType.toLowerCase().includes('resident');
      const monthlyRate = isResident ? 6000 : 2500;
      const monthsList = ["January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026"];
      const joinMonthIndex = dateOfJoining ? parseInt(dateOfJoining.split('-')[1], 10) - 1 : 0;
      
      const ledger: any[] = [];
      for (let i = joinMonthIndex; i < monthsList.length; i++) {
        ledger.push({
          monthName: monthsList[i],
          amountDue: monthlyRate,
          status: "Unpaid"
        });
      }

      const student = await prisma.student.create({
        data: {
          id: newId,
          name,
          email: cleanEmail,
          password,
          contact: contact || "+91 99999 88888",
          parentName: `Parent of ${name}`,
          parentContact: "+91 90000 00000",
          studentType,
          room: isResident ? (room || "101") : "N/A",
          year: year || "1st Year",
          dateOfJoining: dateOfJoining || "2026-01-01",
          avatarColor: "from-amber-400 to-amber-600",
          messEnrolled: true,
          monthlyLedger: {
            create: ledger
          }
        },
        include: {
          monthlyLedger: true,
          transactions: true
        }
      });

      return res.json({ success: true, role: 'student', user: student });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// Get all students (with ledger & transactions)
app.get('/api/students', async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        monthlyLedger: true,
        transactions: true
      }
    });
    res.json(students);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single student details
app.get('/api/students/:id', async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: req.params.id },
      include: {
        monthlyLedger: true,
        transactions: true
      }
    });
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(student);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Register a new student (Warden Panel)
app.post('/api/students', async (req, res) => {
  try {
    const { id, name, email, password, contact, parentName, parentContact, studentType, room, year, dateOfJoining, avatarColor, monthlyLedger } = req.body;
    
    const newStudent = await prisma.student.create({
      data: {
        id,
        name,
        email: email.toLowerCase().trim(),
        password: password || "student123",
        contact: contact || "+91 99999 88888",
        parentName: parentName || `Guardian of ${name}`,
        parentContact: parentContact || "+91 90000 00000",
        studentType,
        room,
        year,
        dateOfJoining,
        avatarColor: avatarColor || "from-amber-400 to-amber-600",
        messEnrolled: true,
        monthlyLedger: {
          create: monthlyLedger
        }
      },
      include: {
        monthlyLedger: true,
        transactions: true
      }
    });
    res.status(201).json(newStudent);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update a student record
app.put('/api/students/:id', async (req, res) => {
  try {
    const { name, email, contact, parentName, parentContact, studentType, room, year, dateOfJoining, monthlyLedger } = req.body;
    
    // Check if joining date or student type changed, which requires ledger re-calculation
    const existing = await prisma.student.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Student not found" });

    const needsLedgerReset = existing.dateOfJoining !== dateOfJoining || existing.studentType !== studentType;

    const dataToUpdate: any = {
      name,
      email,
      contact,
      parentName,
      parentContact,
      studentType,
      room,
      year,
      dateOfJoining
    };

    if (needsLedgerReset && monthlyLedger) {
      // Clear existing ledger
      await prisma.ledgerMonth.deleteMany({ where: { studentId: req.params.id } });
      dataToUpdate.monthlyLedger = {
        create: monthlyLedger
      };
    }

    const updated = await prisma.student.update({
      where: { id: req.params.id },
      data: dataToUpdate,
      include: {
        monthlyLedger: true,
        transactions: true
      }
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete student profile
app.delete('/api/students/:id', async (req, res) => {
  try {
    await prisma.student.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Audit/Update month-wise ledger status manually (Warden)
app.put('/api/ledger-month/:id', async (req, res) => {
  try {
    const { status, txRef, paymentDate } = req.body;
    const ledger = await prisma.ledgerMonth.update({
      where: { id: req.params.id },
      data: { status, txRef, paymentDate }
    });
    res.json(ledger);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Add a transaction record for a student
app.post('/api/students/:id/transactions', async (req, res) => {
  try {
    const { type, amount, date, ref, status } = req.body;
    const tx = await prisma.transaction.create({
      data: {
        studentId: req.params.id,
        type,
        amount,
        date,
        ref,
        status
      }
    });
    res.json(tx);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Mess menu endpoints
app.get('/api/mess-menu', async (req, res) => {
  try {
    const menu = await prisma.messMenuItem.findMany();
    // Convert array back into the format the frontend expects: { Monday: { Breakfast: "...", Lunch: "...", Dinner: "..." } }
    const menuObj: any = {};
    menu.forEach(item => {
      menuObj[item.day] = {
        Breakfast: item.breakfast,
        Lunch: item.lunch,
        Dinner: item.dinner
      };
    });
    res.json(menuObj);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/mess-menu', async (req, res) => {
  try {
    const { day, mealType, value } = req.body;
    const updateData: any = {};
    updateData[mealType.toLowerCase()] = value;

    const updated = await prisma.messMenuItem.update({
      where: { day },
      data: updateData
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Notices announcements
app.get('/api/notices', async (req, res) => {
  try {
    const notices = await prisma.notice.findMany({ orderBy: { id: 'desc' } });
    res.json(notices);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/notices', async (req, res) => {
  try {
    const { title, content, type, date } = req.body;
    const notice = await prisma.notice.create({
      data: { title, content, type, date }
    });
    res.json(notice);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notices/:id', async (req, res) => {
  try {
    await prisma.notice.delete({ where: { id: parseInt(req.params.id, 10) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Ratings / Feedback
app.get('/api/feedback', async (req, res) => {
  try {
    const list = await prisma.feedback.findMany({ orderBy: { id: 'desc' } });
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/feedback', async (req, res) => {
  try {
    const { studentName, meal, rating, comment, date } = req.body;
    const fb = await prisma.feedback.create({
      data: { studentName, meal, rating: Number(rating), comment, date }
    });
    res.json(fb);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Complaints
app.get('/api/complaints', async (req, res) => {
  try {
    const list = await prisma.complaint.findMany({ orderBy: { id: 'desc' } });
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/complaints', async (req, res) => {
  try {
    const { studentId, studentName, category, room, title, description, date, status } = req.body;
    const complaint = await prisma.complaint.create({
      data: { studentId, studentName, category, room, title, description, date, status }
    });
    res.json(complaint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/complaints/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await prisma.complaint.update({
      where: { id: parseInt(req.params.id, 10) },
      data: { status }
    });
    res.json(complaint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Meal Skips
app.get('/api/meal-skips', async (req, res) => {
  try {
    const skips = await prisma.mealSkip.findMany();
    res.json(skips);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/meal-skips/toggle', async (req, res) => {
  try {
    const { studentId, mealType, date } = req.body;
    
    // Check if skip already exists
    const existing = await prisma.mealSkip.findFirst({
      where: { studentId, mealType, date }
    });

    if (existing) {
      await prisma.mealSkip.delete({ where: { id: existing.id } });
      res.json({ action: "removed" });
    } else {
      const created = await prisma.mealSkip.create({
        data: { studentId, mealType, date }
      });
      res.json({ action: "added", skip: created });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Notifications
app.get('/api/admin/notifications', async (req, res) => {
  try {
    const list = await prisma.adminNotification.findMany({ orderBy: { id: 'desc' } });
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/notifications', async (req, res) => {
  try {
    const { message, date } = req.body;
    const notification = await prisma.adminNotification.create({
      data: { message, date }
    });
    res.json(notification);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/notifications', async (req, res) => {
  try {
    await prisma.adminNotification.deleteMany();
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Start Server and trigger Seed check
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  try {
    await seedDatabase();
  } catch (err) {
    console.error("Failed to seed database on startup:", err);
  }
});
