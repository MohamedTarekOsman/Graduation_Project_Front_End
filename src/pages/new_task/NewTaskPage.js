/* eslint-disable react-hooks/exhaustive-deps */
import { useFormik } from 'formik'
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import * as Yup from 'yup'
import { createTask } from '../../Redux/actions/taskActions'
import { ToastContainer } from 'react-toastify'
import flatpickr from 'flatpickr'
import 'flatpickr/dist/flatpickr.min.css'
import Swal from 'sweetalert2'
import SideNavbar from '../../components/SideNavbar'
import TopNavbar from "../../components/TopNavbar";
import { useNavigate } from 'react-router-dom'

const NewTaskPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleSubmit = async (values) => {
    const saved = await dispatch(createTask(values));
    if (!saved) return Swal.fire('خطأ','تعذر إنشاء المهمة. راجع الكود والتاريخ.','error');
    navigate('/allTasks');
  };

  const validationSchema = Yup.object({
    registration_date: Yup.string().required("التاريخ مطلوب"),
    code: Yup.string().required('is Required'),
    department: Yup.string().required('is Required'),
    subject: Yup.string().required('is Required'),
    info: Yup.string().required('is Required'),
    notes: Yup.string().required('is Required'),
  });

  const Formik = useFormik({
    initialValues: {
      registration_date: "",
      code: "",
      department: "",
      subject: "",
      info: "",
      notes: "",
    },
    onSubmit: handleSubmit,
    validationSchema
  });

  useEffect(() => {
    const flatpickrInstance = flatpickr('#registration_date', {
      dateFormat: 'Y-m-d',
      allowInput: true,
      onChange: (selectedDates, dateString) => {
        Formik.setFieldValue('registration_date', dateString);
      },
    });

    return () => {
      if (flatpickrInstance) {
        flatpickrInstance.destroy();
      }
    };
  }, []);

  return (
    <>
      <SideNavbar />
      <main className="main-content position-relative border-radius-lg">
        <TopNavbar />
        <div className="container col-lg-8 mt-5">
          <div className="card p-3 border-radius-xl bg-white js-active" data-animation="FadeIn">
            <form className='rtl' onSubmit={Formik.handleSubmit}>
              <div className='mb-3 rtl'>
                <label htmlFor='registration_date'>تاريخ التسجيل</label>
                <input
                  onBlur={Formik.handleBlur}
                  className='form-control'
                  name='registration_date'
                  type='text'
                  id='registration_date'
                  value={Formik.values.registration_date}
                  readOnly
                />
                {Formik.errors.registration_date && Formik.touched.registration_date ? (
                  <div className='alert alert-danger'>{Formik.errors.registration_date}</div>
                ) : null}
              </div>
              <div className='mb-3'>
                <label htmlFor='code' style={{ float: 'right' }}>الكود</label>
                <input 
                  onBlur={Formik.handleBlur} 
                  onChange={Formik.handleChange} 
                  className='form-control' 
                  name='code' 
                  type='text' 
                  id='code' 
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
                  id='department' 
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
                />
                {Formik.errors.notes && Formik.touched.notes ? (
                  <div className='alert alert-danger'>{Formik.errors.notes}</div>
                ) : null}
              </div>
              <button type='submit' disabled={Formik.isSubmitting} className='btn btn-success mt-3' style={{ float: 'right' }}>حفظ المعلومات</button>
            </form>
          </div>
        </div>
      </main>
      <ToastContainer />
    </>
  );
}

export default NewTaskPage;
