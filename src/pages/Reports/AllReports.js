/* eslint-disable eqeqeq */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import SideNavbar from '../../components/SideNavbar';
import TopNavbar from '../../components/TopNavbar';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import { getAllEmployeeLastJobs, updateEmployeeLastJob } from '../../Redux/actions/employeeLastJobAcion';
import { useSearchParams } from 'react-router-dom';

const AllReports = () => {
    const user=JSON.parse(localStorage.getItem('user'))
    const [searchParams] = useSearchParams();
    const taskcode = searchParams.get('taskcode');
    const dispatch = useDispatch();
    const allemplyeelastjob = useSelector(state => state.employeeLastJobReducer.emplyeeLastJob);
    const [showReportModal, setShowReportModal] = useState(false);
    const [selectedReport, setSelectedReport] = useState('');

    useEffect(() => {
        dispatch(getAllEmployeeLastJobs());
    }, [dispatch]);

    const review = async (task, status) => {
        const result = await dispatch(updateEmployeeLastJob(task._id,{status}));
        if (!result) return Swal.fire('خطأ','تعذر حفظ المراجعة','error');
        await dispatch(getAllEmployeeLastJobs());
        Swal.fire(status, '', 'success');
    };
    const handleAccept = task => review(task, 'تم القبول');
    const handleRefuse = task => review(task, 'مرفوض');

    const handleShowReport = (report) => {
        setSelectedReport(report);
        setShowReportModal(true);
    };

    const reports = (Array.isArray(allemplyeelastjob.data) ? allemplyeelastjob.data : []).filter(item => !taskcode || item.code === taskcode);
    return (
        <>
            <SideNavbar />
            <main className="main-content" id="panel">
                <TopNavbar />
                <div className="container my-4">
                    <div className="card">
                        <h5 className="card-header" dir="rtl">جميع التقارير</h5>
                        <div className="table-responsive card-body">
                            <table className="table align-items-center text-center" dir="rtl">
                                <thead><tr><th>الكود</th><th>القسم</th><th>العنوان</th><th>التقرير</th><th>الحالة</th></tr></thead>
                                <tbody>
                                    {!reports.length && <tr><td colSpan={5}>لا توجد تقارير</td></tr>}
                                    {reports.map(item => <tr key={item._id}>
                                        <td>{item.code}</td><td>{item.department}</td><td>{item.subject}</td>
                                        <td><button type="button" className="btn btn-outline-primary" onClick={()=>handleShowReport(item.report)}>عرض التقرير</button></td>
                                        <td>{user?.role !== 'employee' && item.status === 'تم الإرسال'
                                            ? <><button type="button" className="btn btn-success" onClick={()=>handleAccept(item)}>قبول</button>{' '}<button type="button" className="btn btn-danger" onClick={()=>handleRefuse(item)}>رفض</button></>
                                            : item.status}</td>
                                    </tr>)}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* Report Modal */}
            <Modal show={showReportModal} onHide={() => setShowReportModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>التقرير</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    <div className="form-group">
                        <p>{selectedReport}</p>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowReportModal(false)}>
                        إغلاق
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AllReports;
