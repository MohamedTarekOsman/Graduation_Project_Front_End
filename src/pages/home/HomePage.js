/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable eqeqeq */
/* eslint-disable jsx-a11y/anchor-is-valid */

import React, { useEffect, useRef, useState } from 'react'
import { Calendar } from 'fullcalendar'
import { FaChartPie, FaPaperPlane, FaHourglassHalf, FaCheckCircle } from 'react-icons/fa';
import { IoTrashBin } from "react-icons/io5";
import { useDispatch, useSelector } from 'react-redux'
import baseUrl from '../../API/baseUrl';
import { GET_ALL_NOTES } from '../../Redux/types';
import SideNavbar from '../../components/SideNavbar'
import TopNavbar from '../../components/TopNavbar'
import Swal from 'sweetalert2'
import { createNote, deleteNote, getAllNotes } from '../../Redux/actions/noteAction'
import { Link } from 'react-router-dom';
const HomePage = () => {
  const user=JSON.parse(localStorage.getItem('user'))
  const dispatch=useDispatch()
  const allnotes=useSelector(state=>state.noteReducer.notes)
  const calendarRef = useRef(null);
  const role = user?.role;
  const [overview, setOverview] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const alltasks = {data:overview?.tasks};
function addPrivateNote() {
  // Display the form inside SweetAlert
  Swal.fire({
      title: 'تسجيل ملاحظة ',
      html: '<div dir="rtl" class="text-end">' +
        '<label for="noteContent">محتوى الملاحظة</label>' +
        '<textarea id="noteContent" class="form-control mb-3" maxlength="255" rows="3"></textarea>' +
        '<label for="date_and_time">التاريخ والوقت</label>' +
        '<input id="date_and_time" type="datetime-local" class="form-control"></div>',
      showCancelButton: true,
      confirmButtonText: 'اضافة ملاحظة',
      preConfirm: function () {
          const noteContent = document.getElementById('noteContent').value.trim();
          const date_and_time = document.getElementById('date_and_time').value;

          if (!date_and_time || !noteContent) {
              Swal.showValidationMessage('الرجاء ملء جميع الحقول اولا');
              return false;
          }

          // Convert the selected date_and_time to a JavaScript Date object
          const selectedDateTime = new Date(date_and_time);

          // Get the current time
          const currentDateTime = new Date();

          // Check if the selected date_and_time is greater than the current time
          if (!Number.isFinite(selectedDateTime.getTime()) || selectedDateTime <= currentDateTime) {
              Swal.showValidationMessage('الرجاء اختيار وقت مستقبلي أكبر من الوقت الحالي.');
              return false;
          }

          return { date_and_time:date_and_time.replace('T', ' '), noteContent };
      },

  }).then(async (result) => {
      if (!result.isConfirmed) return;
      const {noteContent, date_and_time} = result.value;
      const saved = await dispatch(createNote({content:noteContent,datetime:date_and_time}));
      if (!saved) return Swal.fire('خطأ', 'تعذر حفظ الملاحظة', 'error');
      await dispatch(getAllNotes());
      Swal.fire('تم الحفظ', 'تم تسجيل ملاحظة خاصة بنجاح', 'success');
  });
}
const deletePrivateNote=async(id) => {
  const confirm = await Swal.fire({ title:'حذف الملاحظة؟', icon:'warning', showCancelButton:true, confirmButtonText:'حذف' });
  if (!confirm.isConfirmed) return;
  const deleted = await dispatch(deleteNote(id));
  if (!deleted) return Swal.fire('خطأ','تعذر حذف الملاحظة','error');
  await dispatch(getAllNotes());
};

  useEffect(() => {
    if (!role) return;
    let active = true;
    const headers = {Authorization:`Bearer ${localStorage.getItem('token')}`};
    baseUrl.get('/tasks/dashboard/overview',{headers}).then(({data:{data}}) => {
      if (!active) return;
      setOverview(data);
      dispatch({type: GET_ALL_NOTES, payload: {data:data.notes}});
    }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [dispatch, role]);

  useEffect(() => {
    const calendar = new Calendar(document.getElementById('calendar'), {
      eventDisplay: 'block',
      dayMaxEvents: 3,
      eventDidMount({el,event}) {
        el.title = event.title;
        el.setAttribute('aria-label', event.title);
      },
      eventClick(info) {
        Swal.fire({ titleText: info.event.title, text: 'Start Date: ' + info.event.startStr, icon: 'info' });
      }
    });
    calendarRef.current = calendar;
    calendar.render();
    return () => { calendar.destroy(); calendarRef.current = null; };
  }, []);

  useEffect(() => {
    const calendar = calendarRef.current;
    if (!calendar) return;
    const tasks = Array.isArray(alltasks.data) ? alltasks.data : [];
    const source = calendar.addEventSource(tasks
      .filter(item => item.registration_date && (role !== 'employee' || item.userId === user?._id))
      .map(item => ({ start: item.registration_date, title: `${item.subject} - كود (${item.code})` })));
    return () => source.remove();
  }, [alltasks.data, role, user?._id]);

  return (
    <>
    <style>{`
      #calendar .fc-daygrid-event,
      #calendar .fc-daygrid-event .fc-event-main,
      #calendar .fc-daygrid-event .fc-event-main-frame,
      #calendar .fc-daygrid-event .fc-event-title-container { min-width: 0; overflow: hidden; }
      #calendar .fc-daygrid-event .fc-event-title { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      @media (max-width: 600px) {
        #calendar .fc-header-toolbar { display:flex; flex-wrap:wrap; gap:.4rem; }
        #calendar .fc-toolbar-title { font-size:1.15rem; }
      }
    `}</style>
    <SideNavbar/>

    <main className="main-content position-relative border-radius-lg ">
    <TopNavbar/>
    {!overview && <p className="px-4 text-white" role="status">{loadError ? "تعذر تحميل لوحة التحكم. حاول مرة أخرى." : "جاري تحميل لوحة التحكم"}</p>}
    <div className="header bg-primary pb-3">
      <div className='container py-4'>
      <div className="row align-items-center">
        {user?.role=="admin"?
        <div className="col-xl-4 col-md-6 mt-2"style={{cursor:"pointer"}}>
        <Link to={'/alltasks'}>
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-uppercase text-muted mb-0">اجمالي المهام</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                                alltasks.data.length
                            ):""
                            }</span>
                    </div>

                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-primary shadow-primary text-center rounded-circle">
                            <FaChartPie className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>

                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
        </Link>
        </div>
        :user?.role=="manager"?
        <div className="col-xl-3 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-uppercase text-muted mb-0">الإجمالي</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                                alltasks.data.length
                            ):""
                            }</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-primary shadow-primary text-center rounded-circle">
                            <FaChartPie className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
        </div>:
        <div className="col-xl-4 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-uppercase text-muted mb-0">الإجمالي</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                                alltasks.data.filter(item=>item.userId==user?._id).length
                            ):""
                            }</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-primary shadow-primary text-center rounded-circle">
                            <FaChartPie className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
        </div>
        }


    {user?.role=="admin"?<div className="col-xl-4 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-uppercase text-muted mb-0">اجمالي الموظفين</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            overview?.userCount ?? "…"
                            }</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-warning shadow-warning text-center rounded-circle">
                            <FaPaperPlane className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
    </div>
    :user?.role=="manager"?
    <div className="col-xl-3 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-uppercase text-muted mb-0">لم ترسل</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                                alltasks.data.filter((item)=>item.sent===false).length
                            ):""
                            }</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-warning shadow-warning text-center rounded-circle">
                            <FaPaperPlane className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
    </div>:
    <div className="col-xl-4 col-md-6 mt-2">
    <div className="card card-stats">
        <div className="card-body">
            <div className="row">
                <div className="col">
                    <h5 className="card-title text-uppercase text-muted mb-0">لم ترسل</h5>
                    <span className="h3 font-weight-bold mb-0">{
                        Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                            alltasks.data.filter(item=>item.userId==user?._id).filter((item)=>item.status==="تم الإرسال").length
                        ):""
                        }</span>
                </div>
                <div className="col-auto">
                    <div className="icon icon-shape bg-gradient-warning shadow-warning text-center rounded-circle">
                        <FaPaperPlane className="text-lg opacity-10" aria-hidden="true" />
                    </div>
                </div>
            </div>
            <p className="mt-3 mb-0 text-sm"></p>
        </div>
    </div>
</div>
    }


    {user?.role=="admin"?<div className="col-xl-4 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-muted mb-0" style={{fontSize:'18.2px'}}>اجمالي المبالغ المصروفة</h5>
                        <span className="h3 font-weight-bold mb-0">{overview?.walletTotal ?? "…"} EGP</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-success shadow-success text-center rounded-circle">
                            <FaHourglassHalf className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
    </div>:
    user?.role=="manager"?
    <div className="col-xl-3 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-muted mb-0" style={{fontSize:'18.2px'}}>في انظار القبول او الرفض</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                                alltasks.data.filter((item)=>item.status==="في انتظار القبول او الرفض").length
                            ):""
                            }</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-success shadow-success text-center rounded-circle">
                            <FaHourglassHalf className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
    </div>:
    <div className="col-xl-4 col-md-6 mt-2">
    <div className="card card-stats">
        <div className="card-body">
            <div className="row">
                <div className="col">
                    <h5 className="card-title text-muted mb-0" style={{fontSize:'18.2px'}}>في انظار القبول او الرفض</h5>
                    <span className="h3 font-weight-bold mb-0">{
                        Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                            alltasks.data.filter(item=>item.userId==user?._id).filter((item)=>item.status==="في انتظار القبول او الرفض").length
                        ):""
                        }</span>
                </div>
                <div className="col-auto">
                    <div className="icon icon-shape bg-gradient-success shadow-success text-center rounded-circle">
                        <FaHourglassHalf className="text-lg opacity-10" aria-hidden="true" />
                    </div>
                </div>
            </div>
            <p className="mt-3 mb-0 text-sm"></p>
        </div>
    </div>
</div>
    }


    {user?.role=="admin"||user?.role=="employee"?"":
     user?.role=="manager"?<div className="col-xl-3 col-md-6 mt-2">
        <div className="card card-stats">
            <div className="card-body">
                <div className="row">
                    <div className="col">
                        <h5 className="card-title text-uppercase text-muted mb-0">تم الإرسال</h5>
                        <span className="h3 font-weight-bold mb-0">{
                            Array.isArray(alltasks.data) && alltasks.data.length > 0 ?(
                                alltasks.data.filter((item)=>item.status==="تم الإرسال").length
                            ):""
                            }</span>
                    </div>
                    <div className="col-auto">
                        <div className="icon icon-shape bg-gradient-danger shadow-danger text-center rounded-circle">
                            <FaCheckCircle className="text-lg opacity-10" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <p className="mt-3 mb-0 text-sm"></p>
            </div>
        </div>
    </div>:""
    }

</div>

        </div>
    </div>
    <div className="container-fluid mt--6">
      <div className="row">
        <div className="col-xl-8">
          <div className="card p-3" id='calendar'>
          </div>
        </div>
        <div className="col-lg-4 col-md-6 mb-4 mb-lg-0">
<div className="card h-100 ">
<div className="card-header mb-3 p-3 pb-0 d-flex justify-content-between align-items-center">
                <h6 className="mb-0 text-md font-weight-bolder">ملاحظات </h6>
            <button className="btn btn-outline-success btn-icon-only mb-0" id="addNoteBtn" aria-label="إضافة ملاحظة" onClick={addPrivateNote} style={{display: "block"}}>
                <i className="material-icons text-sm font-weight-bold">+</i>
            </button>
            </div>
<div className="card-body pt-0">
<ul className="list-group list-group-flush" data-toggle="checklist">

{
  Array.isArray(allnotes.data) && allnotes.data.length > 0 ?(
    allnotes.data.map((item)=><li key={item._id} className="checklist-entry list-group-item px-0">
    <div className="checklist-item checklist-item-success checklist-item-checked d-flex">
    <div className="checklist-info">
    <h6 className="checklist-title mb-0">{item.content}</h6>
    <small className="text-xs">{item.datetime}</small>
    </div>
    <button type="button" aria-label="حذف الملاحظة" className="btn btn-link p-1 my-auto ms-auto" onClick={()=>deletePrivateNote(item._id)}>
    <IoTrashBin aria-hidden="true" />
    </button>
    </div>
    </li>)
  ):""
}

</ul>
</div>
</div>
</div>
      </div>
      {user?.role=="admin"?"":
      <div className="row">
        <div className="col-xl-12">
        <div className="card mt-4">
        <div className="card-header  rtl p-3">
          <h5 className="mb-0 font-weight-bolder me-3">اشعارات بالمواضيع القريبه</h5>
        </div>
        <div className='card-body'>
        {
        user?.role=="employee"?
            Array.isArray(alltasks.data) && alltasks.data.length > 0 ? (
            alltasks.data.filter(item=>item.userId==user?._id).filter((item) => {
            const registrationDate = new Date(item.registration_date);
            const now = new Date();
            const millisecondsInADay = 1000 * 60 * 60 * 24;
            const threeDaysFromNow = now.getTime() + (3 * millisecondsInADay);
            return registrationDate.getTime() <= threeDaysFromNow && registrationDate.getTime() >= now.getTime();
      }).map((item, index) => (
        <div className="rtl alert-custom alert-danger alert-dismissible text-white" >
            <span className="text-lg font-weight-bolder text-bold">{item.info} ,  كود : {item.code}</span>
        </div>
      ))
            ) : "":
            Array.isArray(alltasks.data) && alltasks.data.length > 0 ? (
                alltasks.data.filter((item) => {
                const registrationDate = new Date(item.registration_date);
                const now = new Date();
                const millisecondsInADay = 1000 * 60 * 60 * 24;
                const threeDaysFromNow = now.getTime() + (3 * millisecondsInADay);
                return registrationDate.getTime() <= threeDaysFromNow && registrationDate.getTime() >= now.getTime();
          }).map((item, index) => (
            <div className="rtl alert-custom alert-danger alert-dismissible text-white" >
                <span className="text-lg font-weight-bolder text-bold">{item.info} ,  كود : {item.code}</span>
            </div>
          ))
                ) : ""
}</div>

      </div>
        </div>

      </div>}
    </div>
  </main>
    </>
  )
}

export default HomePage