import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const TimetableContext = createContext();

const IS_LOCALHOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const API_BASE = IS_LOCALHOST ? 'http://localhost:8080/api' : '/api';
const SEED_VERSION = 'v2_indian_phase2';

// Expanded fallback seed data (Indian Faculty & Resources)
const DEFAULT_TEACHERS = [
  { id: 1, employeeCode: 'EMP101', fullName: 'Dr. Rajesh Sharma', email: 'rajesh.sharma@chitkara.edu.in', department: 'Computer Science' },
  { id: 2, employeeCode: 'EMP102', fullName: 'Prof. Ananya Iyer', email: 'ananya.iyer@chitkara.edu.in', department: 'Computer Science' },
  { id: 3, employeeCode: 'EMP103', fullName: 'Dr. Vikramaditya Nair', email: 'vikram.nair@chitkara.edu.in', department: 'Information Technology' },
  { id: 4, employeeCode: 'EMP104', fullName: 'Prof. Priya Deshmukh', email: 'priya.deshmukh@chitkara.edu.in', department: 'Mathematics' },
  { id: 5, employeeCode: 'EMP105', fullName: 'Dr. Siddharth Verma', email: 'siddharth.verma@chitkara.edu.in', department: 'Computer Science' },
  { id: 6, employeeCode: 'EMP106', fullName: 'Prof. Kavita Kulkarni', email: 'kavita.kulkarni@chitkara.edu.in', department: 'Artificial Intelligence' },
  { id: 7, employeeCode: 'EMP107', fullName: 'Dr. Arjun Malhotra', email: 'arjun.malhotra@chitkara.edu.in', department: 'Data Science' },
  { id: 8, employeeCode: 'EMP108', fullName: 'Prof. Neha Kapoor', email: 'neha.kapoor@chitkara.edu.in', department: 'Electronics & Comm.' },
  { id: 9, employeeCode: 'EMP109', fullName: 'Dr. Rohan Chatterjee', email: 'rohan.chatterjee@chitkara.edu.in', department: 'Computer Science' },
  { id: 10, employeeCode: 'EMP110', fullName: 'Prof. Meera Krishnan', email: 'meera.krishnan@chitkara.edu.in', department: 'Mathematics' }
];

const DEFAULT_CLASSROOMS = [
  { id: 1, roomNumber: 'LH-101', building: 'Turing Academic Block', capacity: 70, roomType: 'Lecture Hall' },
  { id: 2, roomNumber: 'LH-102', building: 'Turing Academic Block', capacity: 60, roomType: 'Lecture Hall' },
  { id: 3, roomNumber: 'LH-103', building: 'Ramanujan Block', capacity: 55, roomType: 'Lecture Hall' },
  { id: 4, roomNumber: 'LH-204', building: 'Ramanujan Block', capacity: 45, roomType: 'Lecture Hall' },
  { id: 5, roomNumber: 'LAB-201', building: 'Computing Hub', capacity: 40, roomType: 'Computer Lab' },
  { id: 6, roomNumber: 'LAB-202', building: 'Computing Hub', capacity: 35, roomType: 'Computer Lab' },
  { id: 7, roomNumber: 'LAB-305', building: 'AI & Robotics Wing', capacity: 30, roomType: 'Computer Lab' },
  { id: 8, roomNumber: 'SEM-301', building: 'Aryabhata Hall', capacity: 25, roomType: 'Seminar Room' }
];

const DEFAULT_COURSES = [
  { id: 1, courseCode: 'CS101', title: 'Data Structures & Algorithms', credits: 4, department: 'Computer Science' },
  { id: 2, courseCode: 'CS202', title: 'Database Management Systems', credits: 4, department: 'Computer Science' },
  { id: 3, courseCode: 'CS304', title: 'Object-Oriented Programming in Java', credits: 4, department: 'Computer Science' },
  { id: 4, courseCode: 'AI401', title: 'Machine Learning Foundations', credits: 3, department: 'Artificial Intelligence' },
  { id: 5, courseCode: 'DS302', title: 'Big Data & Analytics', credits: 3, department: 'Data Science' },
  { id: 6, courseCode: 'IT301', title: 'Computer Networks & Security', credits: 3, department: 'Information Technology' },
  { id: 7, courseCode: 'MATH105', title: 'Discrete Mathematics', credits: 3, department: 'Mathematics' },
  { id: 8, courseCode: 'EC201', title: 'Digital Logic & Microprocessors', credits: 3, department: 'Electronics & Comm.' }
];

const DEFAULT_SECTIONS = [
  { id: 1, sectionName: 'CSE-3A', studentCount: 55, department: 'Computer Science' },
  { id: 2, sectionName: 'CSE-3B', studentCount: 50, department: 'Computer Science' },
  { id: 3, sectionName: 'CSE-3C', studentCount: 42, department: 'Computer Science' },
  { id: 4, sectionName: 'AI-DS-A', studentCount: 35, department: 'Artificial Intelligence' },
  { id: 5, sectionName: 'IT-3A', studentCount: 32, department: 'Information Technology' },
  { id: 6, sectionName: 'ECE-3A', studentCount: 45, department: 'Electronics & Comm.' }
];

const DEFAULT_SCHEDULES = [
  {
    id: 1,
    teacher: DEFAULT_TEACHERS[0],
    classroom: DEFAULT_CLASSROOMS[0],
    course: DEFAULT_COURSES[0],
    section: DEFAULT_SECTIONS[0],
    timeSlot: { dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:30' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 2,
    teacher: DEFAULT_TEACHERS[1],
    classroom: DEFAULT_CLASSROOMS[4],
    course: DEFAULT_COURSES[1],
    section: DEFAULT_SECTIONS[1],
    timeSlot: { dayOfWeek: 'Monday', startTime: '10:30', endTime: '12:00' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 3,
    teacher: DEFAULT_TEACHERS[2],
    classroom: DEFAULT_CLASSROOMS[1],
    course: DEFAULT_COURSES[5],
    section: DEFAULT_SECTIONS[4],
    timeSlot: { dayOfWeek: 'Tuesday', startTime: '10:30', endTime: '12:00' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 4,
    teacher: DEFAULT_TEACHERS[3],
    classroom: DEFAULT_CLASSROOMS[2],
    course: DEFAULT_COURSES[6],
    section: DEFAULT_SECTIONS[0],
    timeSlot: { dayOfWeek: 'Wednesday', startTime: '13:30', endTime: '15:00' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 5,
    teacher: DEFAULT_TEACHERS[4],
    classroom: DEFAULT_CLASSROOMS[5],
    course: DEFAULT_COURSES[2],
    section: DEFAULT_SECTIONS[2],
    timeSlot: { dayOfWeek: 'Thursday', startTime: '09:00', endTime: '10:30' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 6,
    teacher: DEFAULT_TEACHERS[5],
    classroom: DEFAULT_CLASSROOMS[6],
    course: DEFAULT_COURSES[3],
    section: DEFAULT_SECTIONS[3],
    timeSlot: { dayOfWeek: 'Friday', startTime: '11:00', endTime: '12:30' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 7,
    teacher: DEFAULT_TEACHERS[6],
    classroom: DEFAULT_CLASSROOMS[3],
    course: DEFAULT_COURSES[4],
    section: DEFAULT_SECTIONS[3],
    timeSlot: { dayOfWeek: 'Wednesday', startTime: '10:30', endTime: '12:00' },
    academicTerm: 'Fall 2026'
  },
  {
    id: 8,
    teacher: DEFAULT_TEACHERS[7],
    classroom: DEFAULT_CLASSROOMS[1],
    course: DEFAULT_COURSES[7],
    section: DEFAULT_SECTIONS[5],
    timeSlot: { dayOfWeek: 'Thursday', startTime: '13:30', endTime: '15:00' },
    academicTerm: 'Fall 2026'
  }
];

const DEFAULT_LEAVES = [
  {
    id: 1,
    teacherId: 3,
    teacherName: 'Dr. Vikramaditya Nair',
    substituteTeacherId: 9,
    substituteTeacherName: 'Dr. Rohan Chatterjee',
    startDate: '2026-12-08',
    endDate: '2026-12-12',
    reason: 'Medical Leave',
    status: 'APPROVED'
  },
  {
    id: 2,
    teacherId: 4,
    teacherName: 'Prof. Priya Deshmukh',
    substituteTeacherId: 10,
    substituteTeacherName: 'Prof. Meera Krishnan',
    startDate: '2026-12-09',
    endDate: '2026-12-11',
    reason: 'National Mathematics Conference',
    status: 'APPROVED'
  }
];

// Upgrade old localStorage seed data once to expanded Indian dataset
if (localStorage.getItem('chrono_seed_version') !== SEED_VERSION) {
  localStorage.setItem('chrono_teachers', JSON.stringify(DEFAULT_TEACHERS));
  localStorage.setItem('chrono_classrooms', JSON.stringify(DEFAULT_CLASSROOMS));
  localStorage.setItem('chrono_courses', JSON.stringify(DEFAULT_COURSES));
  localStorage.setItem('chrono_sections', JSON.stringify(DEFAULT_SECTIONS));
  localStorage.setItem('chrono_schedules', JSON.stringify(DEFAULT_SCHEDULES));
  localStorage.setItem('chrono_leaves', JSON.stringify(DEFAULT_LEAVES));
  localStorage.setItem('chrono_seed_version', SEED_VERSION);
}

// Helper to safely load from LocalStorage
const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(`chrono_${key}`);
    return saved ? JSON.parse(saved) : fallback;
  } catch (e) {
    return fallback;
  }
};

export function TimetableProvider({ children }) {
  const [teachers, setTeachers] = useState(() => loadStorage('teachers', DEFAULT_TEACHERS));
  const [classrooms, setClassrooms] = useState(() => loadStorage('classrooms', DEFAULT_CLASSROOMS));
  const [courses, setCourses] = useState(() => loadStorage('courses', DEFAULT_COURSES));
  const [sections, setSections] = useState(() => loadStorage('sections', DEFAULT_SECTIONS));
  const [schedules, setSchedules] = useState(() => loadStorage('schedules', DEFAULT_SCHEDULES));
  const [leaves, setLeaves] = useState(() => loadStorage('leaves', DEFAULT_LEAVES));

  const [user, setUser] = useState(() => loadStorage('auth_user', null));
  const [syncStatus, setSyncStatus] = useState('local'); // 'synced' | 'syncing' | 'local'
  const [isWorkspaceHydrated, setIsWorkspaceHydrated] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem('chrono_theme') || 'dark');
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 992 : true));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chrono_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Sync state to localStorage on every modification
  useEffect(() => {
    localStorage.setItem('chrono_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('chrono_classrooms', JSON.stringify(classrooms));
  }, [classrooms]);

  useEffect(() => {
    localStorage.setItem('chrono_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('chrono_sections', JSON.stringify(sections));
  }, [sections]);

  useEffect(() => {
    localStorage.setItem('chrono_schedules', JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem('chrono_leaves', JSON.stringify(leaves));
  }, [leaves]);

  // Load user's cross-device synced workspace when user logs in
  useEffect(() => {
    if (!user?.email) {
      setIsWorkspaceHydrated(false);
      return;
    }

    let cancelled = false;
    const emailKey = user.email.toLowerCase();

    const hydrateWorkspace = async () => {
      setSyncStatus('syncing');
      try {
        const res = await fetch(`${API_BASE}/sync?email=${encodeURIComponent(emailKey)}`, {
          method: 'GET',
          signal: AbortSignal.timeout(2000)
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.ok && data.found && data.workspace) {
            const ws = data.workspace;
            if (Array.isArray(ws.teachers)) setTeachers(ws.teachers);
            if (Array.isArray(ws.classrooms)) setClassrooms(ws.classrooms);
            if (Array.isArray(ws.courses)) setCourses(ws.courses);
            if (Array.isArray(ws.sections)) setSections(ws.sections);
            if (Array.isArray(ws.schedules)) setSchedules(ws.schedules);
            if (Array.isArray(ws.leaves)) setLeaves(ws.leaves);
            setSyncStatus('synced');
            setIsWorkspaceHydrated(true);
            return;
          }
          if (!cancelled) {
            setSyncStatus('synced');
          }
        }
      } catch {
        // Fallback to local per-user workspace cache when offline
        const cached = localStorage.getItem(`chrono_cloud_workspace_${emailKey}`);
        if (!cancelled && cached) {
          try {
            const ws = JSON.parse(cached);
            if (Array.isArray(ws.teachers)) setTeachers(ws.teachers);
            if (Array.isArray(ws.classrooms)) setClassrooms(ws.classrooms);
            if (Array.isArray(ws.courses)) setCourses(ws.courses);
            if (Array.isArray(ws.sections)) setSections(ws.sections);
            if (Array.isArray(ws.schedules)) setSchedules(ws.schedules);
            if (Array.isArray(ws.leaves)) setLeaves(ws.leaves);
          } catch {}
        }
        if (!cancelled) setSyncStatus('local');
      }
      if (!cancelled) setIsWorkspaceHydrated(true);
    };

    hydrateWorkspace();
    return () => { cancelled = true; };
  }, [user?.email]);

  // Auto-sync user workspace changes across devices (MySQL + local per-user cache)
  useEffect(() => {
    if (!user?.email || !isWorkspaceHydrated) return;

    const emailKey = user.email.toLowerCase();
    const workspace = { teachers, classrooms, courses, sections, schedules, leaves };
    localStorage.setItem(`chrono_cloud_workspace_${emailKey}`, JSON.stringify(workspace));

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE}/sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailKey, name: user.name, workspace }),
          signal: AbortSignal.timeout(2000)
        });
        if (res.ok) {
          setSyncStatus('synced');
        }
      } catch {
        setSyncStatus('local');
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [teachers, classrooms, courses, sections, schedules, leaves, user?.email, user?.name, isWorkspaceHydrated]);

  const signInWithUser = (userData) => {
    const clean = {
      name: String(userData.name || '').trim(),
      email: String(userData.email || '').trim().toLowerCase()
    };
    localStorage.setItem('chrono_auth_user', JSON.stringify(clean));
    setUser(clean);
    toast.success(`Welcome, ${clean.name}! Cross-device sync is active.`);
  };

  const signOutUser = () => {
    localStorage.removeItem('chrono_auth_user');
    setUser(null);
    setIsWorkspaceHydrated(false);
    toast.info('Signed out successfully.');
  };

  // Try connecting with Java backend if running locally
  useEffect(() => {
    if (!IS_LOCALHOST) {
      setIsBackendConnected(false);
      return;
    }
    const syncBackend = async () => {
      try {
        const res = await fetch(`${API_BASE}/schedules`, { method: 'GET', signal: AbortSignal.timeout(1500) });
        if (!res.ok) throw new Error('Offline');
        const schedData = await res.json();
        if (Array.isArray(schedData) && schedData.length > 0) {
          setSchedules(schedData);
        }

        const [tRes, rRes, cRes, sRes, lRes] = await Promise.all([
          fetch(`${API_BASE}/teachers`),
          fetch(`${API_BASE}/classrooms`),
          fetch(`${API_BASE}/courses`),
          fetch(`${API_BASE}/sections`),
          fetch(`${API_BASE}/leaves`)
        ]);

        if (tRes.ok) { const d = await tRes.json(); if (Array.isArray(d) && d.length) setTeachers(d); }
        if (rRes.ok) { const d = await rRes.json(); if (Array.isArray(d) && d.length) setClassrooms(d); }
        if (cRes.ok) { const d = await cRes.json(); if (Array.isArray(d) && d.length) setCourses(d); }
        if (sRes.ok) { const d = await sRes.json(); if (Array.isArray(d) && d.length) setSections(d); }
        if (lRes.ok) { const d = await lRes.json(); if (Array.isArray(d)) setLeaves(d); }

        setIsBackendConnected(true);
      } catch {
        setIsBackendConnected(false);
      }
    };
    syncBackend();
  }, []);

  // Check if a teacher has an active leave (optionally for a specific date YYYY-MM-DD)
  const getTeacherLeaveStatus = (teacherId, targetDate = null) => {
    if (!teacherId) return null;
    const tid = Number(teacherId);
    const activeLeaves = leaves.filter(l => l.teacherId === tid && l.status !== 'CANCELLED');
    if (activeLeaves.length === 0) return null;

    if (targetDate) {
      const match = activeLeaves.find(l => targetDate >= l.startDate && targetDate <= l.endDate);
      if (match) return match;
    }

    // Fallback: check if any leave is currently active or upcoming relative to today
    const today = new Date().toISOString().slice(0, 10);
    const currentOrUpcoming = activeLeaves.find(l => l.endDate >= today);
    return currentOrUpcoming || null;
  };

  // Apply for Faculty Leave
  const applyFacultyLeave = async (leavePayload) => {
    const teacherObj = teachers.find(t => t.id === Number(leavePayload.teacherId));
    const subObj = leavePayload.substituteTeacherId
      ? teachers.find(t => t.id === Number(leavePayload.substituteTeacherId))
      : null;

    const newLeave = {
      id: Date.now(),
      teacherId: Number(leavePayload.teacherId),
      teacherName: teacherObj?.fullName || 'Unknown Faculty',
      substituteTeacherId: subObj ? subObj.id : null,
      substituteTeacherName: subObj ? subObj.fullName : null,
      startDate: leavePayload.startDate,
      endDate: leavePayload.endDate,
      reason: leavePayload.reason,
      status: 'APPROVED'
    };

    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE}/leaves`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newLeave)
        });
        if (res.ok) {
          const saved = await res.json();
          newLeave.id = saved.id || newLeave.id;
        }
      } catch (e) {
        console.warn('Backend offline, saving leave locally');
      }
    }

    setLeaves(prev => [newLeave, ...prev]);
    toast.success(`Leave recorded for ${newLeave.teacherName} (${newLeave.startDate} to ${newLeave.endDate}).`);
    return newLeave;
  };

  // Assign or update substitute for a leave
  const assignSubstitute = (leaveId, substituteTeacherId) => {
    const subObj = substituteTeacherId
      ? teachers.find(t => t.id === Number(substituteTeacherId))
      : null;

    setLeaves(prev =>
      prev.map(l =>
        l.id === leaveId
          ? {
              ...l,
              substituteTeacherId: subObj ? subObj.id : null,
              substituteTeacherName: subObj ? subObj.fullName : null
            }
          : l
      )
    );
    toast.info(subObj ? `Substitute assigned: ${subObj.fullName}` : 'Substitute unassigned.');
  };

  // Cancel / delete a leave record
  const cancelFacultyLeave = async (leaveId) => {
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/leaves?id=${leaveId}`, { method: 'DELETE' });
      } catch (e) {
        console.warn('Backend leave delete skipped');
      }
    }
    setLeaves(prev => prev.filter(l => l.id !== leaveId));
    toast.info('Faculty leave record removed.');
  };

  // Interval overlap calculation: Max(S1, S2) < Min(E1, E2)
  const checkIntervalOverlap = (slot1, slot2) => {
    if (!slot1 || !slot2) return false;
    if (slot1.dayOfWeek.toLowerCase() !== slot2.dayOfWeek.toLowerCase()) return false;

    const toMinutes = (timeStr) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const s1 = toMinutes(slot1.startTime);
    const e1 = toMinutes(slot1.endTime);
    const s2 = toMinutes(slot2.startTime);
    const e2 = toMinutes(slot2.endTime);

    return Math.max(s1, s2) < Math.min(e1, e2);
  };

  // Real-time conflict validation
  const validateCandidate = (candidate) => {
    const violations = [];
    if (!candidate || !candidate.timeSlot) return violations;

    // 0. Faculty Leave Check
    if (candidate.teacher) {
      const leave = getTeacherLeaveStatus(candidate.teacher.id, candidate.scheduleDate || null);
      if (leave) {
        const subMsg = leave.substituteTeacherName
          ? ` Suggested substitute: ${leave.substituteTeacherName}.`
          : ' Please assign a substitute instructor.';
        violations.push({
          type: 'FACULTY_ON_LEAVE',
          title: 'Faculty on Leave',
          description: `${candidate.teacher.fullName} is on approved leave (${leave.startDate} to ${leave.endDate}) — ${leave.reason}.${subMsg}`
        });
      }
    }

    // 1. Capacity Check
    if (candidate.classroom && candidate.section) {
      if (candidate.section.studentCount > candidate.classroom.capacity) {
        violations.push({
          type: 'CAPACITY_EXCEEDED',
          title: 'Classroom Capacity Deficit',
          description: `Room ${candidate.classroom.roomNumber} has ${candidate.classroom.capacity} seats, but Section ${candidate.section.sectionName} has ${candidate.section.studentCount} students.`
        });
      }
    }

    // 2. Interval Collision Checks
    for (const entry of schedules) {
      if (candidate.id && candidate.id === entry.id) continue;

      if (checkIntervalOverlap(candidate.timeSlot, entry.timeSlot)) {
        // Teacher double booking
        if (candidate.teacher && entry.teacher && candidate.teacher.id === entry.teacher.id) {
          violations.push({
            type: 'TEACHER_DOUBLE_BOOKED',
            title: 'Teacher Double Booking',
            description: `${entry.teacher.fullName} is already assigned on ${entry.timeSlot.dayOfWeek} (${entry.timeSlot.startTime} - ${entry.timeSlot.endTime}) in ${entry.classroom.roomNumber}.`
          });
        }

        // Room clash
        if (candidate.classroom && entry.classroom && candidate.classroom.id === entry.classroom.id) {
          violations.push({
            type: 'ROOM_DOUBLE_BOOKED',
            title: 'Classroom Conflict',
            description: `Room ${entry.classroom.roomNumber} is occupied on ${entry.timeSlot.dayOfWeek} (${entry.timeSlot.startTime} - ${entry.timeSlot.endTime}) by ${entry.section.sectionName}.`
          });
        }

        // Section collision
        if (candidate.section && entry.section && candidate.section.id === entry.section.id) {
          violations.push({
            type: 'SECTION_DOUBLE_BOOKED',
            title: 'Student Cohort Overlap',
            description: `Section ${entry.section.sectionName} already has '${entry.course.courseCode}' scheduled on ${entry.timeSlot.dayOfWeek} (${entry.timeSlot.startTime} - ${entry.timeSlot.endTime}).`
          });
        }
      }
    }

    return violations;
  };

  // Add new schedule
  const addSchedule = async (newEntry, force = false) => {
    const conflicts = validateCandidate(newEntry);
    if (conflicts.length > 0 && !force) {
      toast.error('Cannot save: Timetable conflict or Faculty Leave detected!');
      return { success: false, conflicts };
    }

    if (isBackendConnected) {
      try {
        const payload = {
          teacherId: newEntry.teacher.id,
          classroomId: newEntry.classroom.id,
          courseId: newEntry.course.id,
          sectionId: newEntry.section.id,
          dayOfWeek: newEntry.timeSlot.dayOfWeek,
          startTime: newEntry.timeSlot.startTime,
          endTime: newEntry.timeSlot.endTime
        };

        const res = await fetch(`${API_BASE}/schedules`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const result = await res.json();
          const savedEntry = result.entry || { ...newEntry, id: Date.now() };
          setSchedules(prev => [...prev, savedEntry]);
          toast.success('Lecture verified & saved to MySQL database!');
          return { success: true };
        } else {
          const err = await res.json();
          if (!force) {
            toast.error(err.error || 'Server rejected due to conflict');
            return { success: false, conflicts: err.conflicts || [] };
          }
        }
      } catch (e) {
        console.warn('Backend offline, saving locally');
      }
    }

    // Persist locally
    const entryWithId = { ...newEntry, id: Date.now() };
    setSchedules(prev => {
      const updated = [...prev, entryWithId];
      localStorage.setItem('chrono_schedules', JSON.stringify(updated));
      return updated;
    });
    if (force) {
      toast.warn('⚠️ Schedule force-committed: Conflict is now active in Audit Center!');
    } else {
      toast.success('Lecture scheduled with 0 conflicts!');
    }
    return { success: true };
  };

  // Inject a simulated conflict test case for demonstration/testing
  const injectConflictTestCase = () => {
    const testClash = {
      id: Date.now(),
      teacher: teachers[0] || DEFAULT_TEACHERS[0], // Dr. Rajesh Sharma (already teaching CS101 in LH-101 at 09:00 - 10:30)
      classroom: classrooms[0] || DEFAULT_CLASSROOMS[0],
      course: courses[1] || DEFAULT_COURSES[1],
      section: sections[1] || DEFAULT_SECTIONS[1],
      timeSlot: { dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:30' },
      academicTerm: 'Fall 2026'
    };

    setSchedules(prev => {
      const updated = [...prev, testClash];
      localStorage.setItem('chrono_schedules', JSON.stringify(updated));
      return updated;
    });
    toast.warn('⚠️ Conflict Test Case Injected: Double-booking created on Monday 09:00 – 10:30!');
  };

  // Delete schedule — PERSISTS IN LOCALSTORAGE
  const deleteSchedule = async (id) => {
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/schedules?id=${id}`, { method: 'DELETE' });
      } catch (e) {
        console.warn('Backend delete sync skipped');
      }
    }
    setSchedules(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem('chrono_schedules', JSON.stringify(updated));
      return updated;
    });
    toast.info('Schedule slot deleted.');
  };

  // Reset to default seed data if needed
  const resetToDefault = () => {
    setTeachers(DEFAULT_TEACHERS);
    setClassrooms(DEFAULT_CLASSROOMS);
    setCourses(DEFAULT_COURSES);
    setSections(DEFAULT_SECTIONS);
    setSchedules(DEFAULT_SCHEDULES);
    setLeaves(DEFAULT_LEAVES);
    localStorage.setItem('chrono_teachers', JSON.stringify(DEFAULT_TEACHERS));
    localStorage.setItem('chrono_classrooms', JSON.stringify(DEFAULT_CLASSROOMS));
    localStorage.setItem('chrono_courses', JSON.stringify(DEFAULT_COURSES));
    localStorage.setItem('chrono_sections', JSON.stringify(DEFAULT_SECTIONS));
    localStorage.setItem('chrono_schedules', JSON.stringify(DEFAULT_SCHEDULES));
    localStorage.setItem('chrono_leaves', JSON.stringify(DEFAULT_LEAVES));
    toast.success('Reset to expanded default timetable & Indian faculty dataset.');
  };

  // Audit all conflicts
  const auditAllConflicts = () => {
    const allViolations = [];
    const n = schedules.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = schedules[i];
        const b = schedules[j];
        if (checkIntervalOverlap(a.timeSlot, b.timeSlot)) {
          if (a.teacher.id === b.teacher.id) {
            allViolations.push({
              id: `${a.id}-${b.id}-teacher`,
              type: 'TEACHER_DOUBLE_BOOKED',
              title: `Teacher Clash: ${a.teacher.fullName}`,
              entryA: a,
              entryB: b,
              detail: `Concurrently assigned to ${a.course.courseCode} and ${b.course.courseCode} on ${a.timeSlot.dayOfWeek} (${a.timeSlot.startTime} - ${a.timeSlot.endTime}).`
            });
          }
          if (a.classroom.id === b.classroom.id) {
            allViolations.push({
              id: `${a.id}-${b.id}-room`,
              type: 'ROOM_DOUBLE_BOOKED',
              title: `Classroom Clash: ${a.classroom.roomNumber}`,
              entryA: a,
              entryB: b,
              detail: `Double-booked by Section ${a.section.sectionName} and ${b.section.sectionName} on ${a.timeSlot.dayOfWeek}.`
            });
          }
          if (a.section.id === b.section.id) {
            allViolations.push({
              id: `${a.id}-${b.id}-section`,
              type: 'SECTION_DOUBLE_BOOKED',
              title: `Cohort Collision: ${a.section.sectionName}`,
              entryA: a,
              entryB: b,
              detail: `Simultaneous classes scheduled on ${a.timeSlot.dayOfWeek}.`
            });
          }
        }
      }
    }
    return allViolations;
  };

  return (
    <TimetableContext.Provider value={{
      teachers, setTeachers,
      classrooms, setClassrooms,
      courses, setCourses,
      sections, setSections,
      schedules, setSchedules,
      leaves, setLeaves,
      applyFacultyLeave,
      assignSubstitute,
      cancelFacultyLeave,
      getTeacherLeaveStatus,
      addSchedule, deleteSchedule, resetToDefault,
      injectConflictTestCase,
      validateCandidate, auditAllConflicts,
      isBackendConnected,
      API_BASE,
      user,
      syncStatus,
      signInWithUser,
      signOutUser,
      theme,
      toggleTheme,
      isSidebarOpen, setIsSidebarOpen
    }}>
      {children}
    </TimetableContext.Provider>
  );
}

export function useTimetable() {
  return useContext(TimetableContext);
}
