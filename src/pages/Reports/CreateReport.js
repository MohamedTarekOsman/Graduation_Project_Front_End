/* eslint-disable react-hooks/exhaustive-deps */
import { useFormik } from 'formik'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import * as Yup from 'yup'
import {  getOneTask } from '../../Redux/actions/taskActions'
import { ToastContainer } from 'react-toastify'
import 'flatpickr/dist/flatpickr.min.css'
import Swal from 'sweetalert2'
import SideNavbar from '../../components/SideNavbar'
import TopNavbar from "../../components/TopNavbar";
import { useNavigate, useSearchParams } from 'react-router-dom'
import { createEmployeeLastJob } from '../../Redux/actions/employeeLastJobAcion'

const CreateReport = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const taskcode = searchParams.get('taskcode');
  const [oneLoad, setOneLoad] = useState(false);
  const onetask = useSelector(state => state.taskReducer.oneTask)
  const [initialValues, setInitialValues] = useState({
    code: "",
    department: "",
    subject: "",
    info: "",
    notes: "",
    report:"",
  });

  const handleSubmit = async ({code,report}) => {
    const saved = await dispatch(createEmployeeLastJob({code,report}));
    if (!saved) return Swal.fire('خطأ','تعذر إرسال التقرير','error');
    navigate('/report');
  };

  const validationSchema = Yup.object({
    code: Yup.string().required('is Required'),
    report: Yup.string().trim().required('اكتب نص التقرير'),
  });

  const Formik = useFormik({
    initialValues: initialValues,
    onSubmit: handleSubmit,
    validationSchema,
    enableReinitialize: true, 
  });

  useEffect(() => {
    let active = true;
    setOneLoad(false);
    if (taskcode) dispatch(getOneTask(taskcode)).then(result => {
      if (active && result?.data?.length) setOneLoad(true);
    });
    return () => { active = false; };
  }, [taskcode]);

  useEffect(() => {
    if (oneLoad && onetask.data?.[0]) {
      setInitialValues({
        code: onetask.data[0].code || '',
        department: onetask.data[0].department || '',
        subject: onetask.data[0].subject || '',
        info: onetask.data[0].info || '',
        notes: onetask.data[0].notes || '',
        report:""
      });
    }
  }, [oneLoad, onetask]);

  return (
    <>
      <SideNavbar />
      <main className="main-content position-relative border-radius-lg">
        <TopNavbar />
        <div className="container col-lg-8 mt-5">
          <div className="card p-3 border-radius-xl bg-white js-active" data-animation="FadeIn">
            <form className='rtl' onSubmit={Formik.handleSubmit}>
              <div className='mb-3'>
                <label htmlFor='code' style={{ float: 'right' }}>الكود</label>
                <input 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='code' 
                  type='text' 
                  id='code' 
                  disabled
                  value={Formik.values.code} // Bind value from Formik
                />
                {Formik.errors.code && Formik.touched.code ? (
                  <div className='alert alert-danger'>{Formik.errors.code}</div>
                ) : null}
              </div>
              <div className='mb-3'>
                <label htmlFor='department' style={{ float: 'right' }}>القسم</label>
                <input 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='department' 
                  type='text' 
                  disabled
                  id='department' 
                  value={Formik.values.department} // Bind value from Formik
                />
                {Formik.errors.department && Formik.touched.department ? (
                  <div className='alert alert-danger'>{Formik.errors.department}</div>
                ) : null}
              </div>
              <div className='mb-3'>
                <label htmlFor='subject' style={{ float: 'right' }}>الموضوع</label>
                <input 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='subject' 
                  type='text' 
                  id='subject' 
                  disabled
                  value={Formik.values.subject} // Bind value from Formik
                />
                {Formik.errors.subject && Formik.touched.subject ? (
                  <div className='alert alert-danger'>{Formik.errors.subject}</div>
                ) : null}
              </div>
              <div className='mb-3'>
                <label htmlFor='info' style={{ float: 'right' }}>التفاصيل</label>
                <input 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='info' 
                  type='text' 
                  id='info' 
                  disabled
                  value={Formik.values.info} // Bind value from Formik
                />
                {Formik.errors.info && Formik.touched.info ? (
                  <div className='alert alert-danger'>{Formik.errors.info}</div>
                ) : null}
              </div>
              <div className='mb-3'>
                <label htmlFor='notes' style={{ float: 'right' }}>الملاحظات</label>
                <input 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='notes' 
                  type='text' 
                  id='notes' 
                  disabled
                  value={Formik.values.notes} // Bind value from Formik
                />
                {Formik.errors.notes && Formik.touched.notes ? (
                  <div className='alert alert-danger'>{Formik.errors.notes}</div>
                ) : null}
              </div>
              <div className='mb-3'>
                <label htmlFor='report' style={{ float: 'right' }}>التقرير</label>
                <textarea 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='report' 
                  type='text' 
                  id='notes' 
                  value={Formik.values.report} // Bind value from Formik
                />
                {Formik.errors.notes && Formik.touched.notes ? (
                  <div className='alert alert-danger'>{Formik.errors.notes}</div>
                ) : null}
              </div>
              <button type='submit' disabled={!oneLoad || Formik.isSubmitting} className='btn btn-success mt-3' style={{ float: 'right' }}>ارسال التقرير </button>
            </form>
          </div>
        </div>
      </main>
      <ToastContainer />
    </>
  );
}

export default CreateReport;
