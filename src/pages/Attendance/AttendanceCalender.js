import React, { useEffect, useRef, useState } from 'react';
import { Calendar } from 'fullcalendar';
import { useDispatch } from 'react-redux';
import SideNavbar from '../../components/SideNavbar';
import TopNavbar from '../../components/TopNavbar';
import { createAttendance, getAllAttendance } from '../../Redux/actions/attendanceAction';

export default function AttendanceCalender() {
  const dispatch = useDispatch();
  const host = useRef(null);
  const calendar = useRef(null);
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    calendar.current = new Calendar(host.current, { initialView:'dayGridMonth' });
    calendar.current.render();
    return () => calendar.current.destroy();
  }, []);
  useEffect(() => {
    let active = true;
    (async () => {
      const attendance = await dispatch(createAttendance({}));
      const entries = await dispatch(getAllAttendance());
      if (!active) return;
      setStatus(attendance && entries ? 'saved' : 'error');
      calendar.current.removeAllEvents();
      for (const item of entries?.data || []) {
        if (item.day) calendar.current.addEvent({start:item.day,title:item.userName});
      }
    })();
    return () => { active = false; };
  }, [dispatch]);
  return <>
    <SideNavbar />
    <main className="main-content position-relative border-radius-lg">
      <TopNavbar />
      <div className="container-fluid py-4">
        <div className="card p-3">
          <h5>سجل الحضور</h5>
          <p role="status">{status === 'saved' ? 'حضور اليوم مسجّل' : status === 'error' ? 'تعذر تحميل الحضور، حاول مرة أخرى' : 'جاري تحميل الحضور'}</p>
          <div ref={host} />
        </div>
      </div>
    </main>
  </>;
}
