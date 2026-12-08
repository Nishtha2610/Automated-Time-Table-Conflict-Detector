import React, { useState, useMemo } from 'react';
import {
  FaUserClock,
  FaCalendarAlt,
  FaUserShield,
  FaPlus,
  FaTrashAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaExchangeAlt
} from 'react-icons/fa';
import { useTimetable } from '../context/TimetableContext';
import { toast } from 'react-toastify';

const LEAVE_REASONS = [
  'Medical Leave',
  'Academic Conference',
  'Official University Duty',
  'Personal Leave',
  'Examination & Evaluation Duty'
];

export default function FacultyLeaveManager() {
  const {
    teachers,
    leaves,
    schedules,
    applyFacultyLeave,
    assignSubstitute,
    cancelFacultyLeave
  } = useTimetable();

  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    teacherId: teachers[0]?.id || '',
    startDate: today,
    endDate: today,
    reason: LEAVE_REASONS[0],
    substituteTeacherId: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.teacherId) {
      toast.warning('Please select a faculty member.');
      return;
    }
    if (form.startDate > form.endDate) {
      toast.error('Start date must be on or before end date.');
      return;
    }
    if (form.substituteTeacherId && Number(form.substituteTeacherId) === Number(form.teacherId)) {
      toast.warning('Substitute teacher cannot be the same as the teacher applying for leave.');
      return;
    }

    await applyFacultyLeave(form);
    setForm(prev => ({
      ...prev,
      substituteTeacherId: ''
    }));
  };

  // Identify scheduled classes affected by active leaves
  const affectedClasses = useMemo(() => {
    const activeTeacherIds = new Map();
    leaves.forEach(l => {
      if (l.status !== 'CANCELLED') {
        activeTeacherIds.set(l.teacherId, l);
      }
    });

    return schedules
      .filter(s => s.teacher && activeTeacherIds.has(s.teacher.id))
      .map(s => ({
        schedule: s,
        leave: activeTeacherIds.get(s.teacher.id)
      }));
  }, [schedules, leaves]);

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Faculty Leave & Substitute Handler</h1>
          <p className="page-subtitle">
            Manage faculty leave applications, view exact leave dates, and assign substitute instructors
          </p>
        </div>
        <div className="header-action-group">
          <span className={`conflict-badge-pill ${leaves.length > 0 ? 'alert' : 'clean'}`}>
            <FaUserClock /> {leaves.length} Active Leave{leaves.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="resource-dual-grid">
        {/* Left: Apply for Leave Form */}
        <div className="content-panel form-panel">
          <h3 className="card-inner-title">
            <FaPlus style={{ color: '#a855f7' }} /> Apply for Faculty Leave
          </h3>

          <form onSubmit={handleSubmit} className="stacked-form">
            <div className="form-input-group">
              <label>Faculty Member</label>
              <select
                value={form.teacherId}
                onChange={e => setForm({ ...form, teacherId: e.target.value })}
                required
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} ({t.employeeCode}) — {t.department}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid-2">
              <div className="form-input-group">
                <label><FaCalendarAlt /> Leave Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={e => setForm({ ...form, startDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-input-group">
                <label><FaCalendarAlt /> Leave End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={e => setForm({ ...form, endDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-input-group">
              <label>Reason for Leave</label>
              <select
                value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })}
                required
              >
                {LEAVE_REASONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="form-input-group">
              <label><FaUserShield /> Assign Substitute Teacher (Optional)</label>
              <select
                value={form.substituteTeacherId}
                onChange={e => setForm({ ...form, substituteTeacherId: e.target.value })}
              >
                <option value="">-- Select Substitute Later --</option>
                {teachers
                  .filter(t => t.id !== Number(form.teacherId))
                  .map(t => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.department})
                    </option>
                  ))}
              </select>
            </div>

            <button type="submit" className="btn-action-primary btn-full">
              <FaPlus /> Submit Leave Application
            </button>
          </form>
        </div>

        {/* Right: Faculty Currently On Leave */}
        <div className="content-panel">
          <h3 className="card-inner-title">
            <FaUserClock style={{ color: '#f59e0b' }} /> Faculty on Leave & Scheduled Dates ({leaves.length})
          </h3>

          {leaves.length === 0 ? (
            <div className="vibrant-clean-box" style={{ padding: '2rem' }}>
              <FaCheckCircle style={{ fontSize: '2rem', color: '#34d399', marginBottom: '0.5rem' }} />
              <h4 className="clean-title">All Faculty Available</h4>
              <p className="clean-description">No teachers are currently marked on leave.</p>
            </div>
          ) : (
            <div className="responsive-table-wrapper">
              <table className="stylish-table">
                <thead>
                  <tr>
                    <th>Faculty Member</th>
                    <th>Leave Dates</th>
                    <th>Reason</th>
                    <th>Substitute Assigned</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map(l => (
                    <tr key={l.id}>
                      <td>
                        <strong>{l.teacherName}</strong>
                        <div style={{ marginTop: '4px' }}>
                          <span
                            className="clash-badge-tag"
                            style={{
                              background: 'rgba(239, 68, 68, 0.16)',
                              color: '#f87171',
                              border: '1px solid rgba(239, 68, 68, 0.35)',
                              fontSize: '0.7rem',
                              padding: '2px 8px'
                            }}
                          >
                            ON LEAVE
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="time-highlight-tag">
                          {l.startDate} → {l.endDate}
                        </span>
                      </td>
                      <td>{l.reason}</td>
                      <td>
                        <select
                          className="filter-select"
                          style={{ minWidth: '175px', padding: '6px 10px', fontSize: '0.82rem' }}
                          value={l.substituteTeacherId || ''}
                          onChange={e => assignSubstitute(l.id, e.target.value)}
                        >
                          <option value="">-- Unassigned --</option>
                          {teachers
                            .filter(t => t.id !== l.teacherId)
                            .map(t => (
                              <option key={t.id} value={t.id}>
                                {t.fullName}
                              </option>
                            ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-remove-clash"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                          onClick={() => cancelFacultyLeave(l.id)}
                          title="Cancel Leave"
                        >
                          <FaTrashAlt /> Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Panel: Impacted Timetable Lectures */}
      <div className="content-panel" style={{ marginTop: '1.5rem' }}>
        <h3 className="card-inner-title">
          <FaExchangeAlt style={{ color: '#38bdf8' }} /> Impacted Timetable Lectures & Substitute Coverage ({affectedClasses.length})
        </h3>

        {affectedClasses.length === 0 ? (
          <p style={{ color: '#94a3b8', margin: 0 }}>
            No existing timetable slots are impacted by current leave records.
          </p>
        ) : (
          <div className="responsive-table-wrapper">
            <table className="stylish-table">
              <thead>
                <tr>
                  <th>Day & Time</th>
                  <th>Course</th>
                  <th>Section & Room</th>
                  <th>Faculty on Leave</th>
                  <th>Leave Window</th>
                  <th>Substitute Coverage</th>
                </tr>
              </thead>
              <tbody>
                {affectedClasses.map(({ schedule, leave }) => (
                  <tr key={`${schedule.id}-${leave.id}`}>
                    <td>
                      <strong>{schedule.timeSlot.dayOfWeek}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        {schedule.timeSlot.startTime} – {schedule.timeSlot.endTime}
                      </div>
                    </td>
                    <td>
                      <span className="course-code-pill">{schedule.course.courseCode}</span>{' '}
                      {schedule.course.title}
                    </td>
                    <td>
                      <span className="section-pill-tag">{schedule.section.sectionName}</span> in{' '}
                      <strong>{schedule.classroom.roomNumber}</strong>
                    </td>
                    <td style={{ color: '#fca5a5', fontWeight: 600 }}>{schedule.teacher.fullName}</td>
                    <td>{leave.startDate} → {leave.endDate}</td>
                    <td>
                      {leave.substituteTeacherName ? (
                        <span className="badge-verified">
                          <FaCheckCircle /> {leave.substituteTeacherName}
                        </span>
                      ) : (
                        <span style={{ color: '#fbbf24', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <FaExclamationTriangle /> Needs Substitute
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
