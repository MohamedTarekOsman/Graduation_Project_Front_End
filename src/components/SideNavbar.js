/* eslint-disable eqeqeq */
/* eslint-disable jsx-a11y/anchor-is-valid */
import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../images/logo.png'
import './SideNavbar.css' // Import the CSS file
import { useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { FaHome, FaPlusSquare, FaTasks, FaWallet, FaUserPlus, FaFileAlt, FaUsersCog, FaCalendarAlt, FaEnvelope, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa'
import { createWallet, getAllWallet } from '../Redux/actions/walletAction'
import { getAllTasks } from '../Redux/actions/taskActions'

const SideNavbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const [menuOpen, setMenuOpen] = useState(false);
    const [loadingTasks, setLoadingTasks] = useState(false);
    const dispatch = useDispatch();

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        dispatch({type:'SESSION_CLEARED'});
        navigate('/login', {replace:true});
    }

    const SendTask = async () => {
        if (loadingTasks) return;
        setLoadingTasks(true);
        const taskResult = await dispatch(getAllTasks());
        setLoadingTasks(false);
        if (!taskResult) {
            Swal.fire('خطأ', 'تعذر تحميل المهام', 'error');
            return;
        }
        const tasks = (taskResult.data || []).filter(item => item.status === 'تم القبول');
        if (!tasks.length) {
            Swal.fire('لا توجد مهام مقبولة', '', 'info');
            return;
        }
        Swal.fire({
            title: 'اختر كود المهمة',
            html: `
                <style>
                    .swal-container {
                        display: flex;
                        flex-direction: column;
                        align-items: flex-start;
                    }
                    .swal-select {
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ccc;
                        border-radius: 4px;
                        font-size: 14px;
                        margin-top: 25px;
                    }
                    .swal-select:focus {
                        outline: none;
                        border-color: #66afe9;
                        box-shadow: 0 0 8px rgba(102, 175, 233, 0.6);
                    }
                </style>
                <div class="swal-container">
                    <select required name="Mission_name" id="Mission_name" class="swal-select" placeholder="المهمة"></select>
                    <input type="number" id="amount_received_from_customer" style="width:100%;margin-top:25px;outline:0; border:1px solid wheat;" min="0" placeholder="Enter amount of money with Egyptian pound"></input>
                </div>
            `,
            didOpen: function () {
                var missionSelect = document.getElementById('Mission_name');
                var container_height = document.getElementById('swal2-html-container');
                container_height.style.height = '200px';

                tasks.forEach(function (task) {
                        var option = document.createElement('option');
                        option.value = task.code;
                        option.textContent = task.code.split('(')[1]?.split(')')[0] || task.code;
                        missionSelect.appendChild(option);
                });
            },
            inputAttributes: {
                autocapitalize: 'off',
            },
            showCancelButton: true,
            confirmButtonText: 'Send',
            showLoaderOnConfirm: true,
            preConfirm: () => {
                const selectedTask = document.getElementById('Mission_name').value;
                const amountReceived = document.getElementById('amount_received_from_customer').value;
                const current_user = JSON.parse(localStorage.getItem('user'));
                if (!selectedTask || !amountReceived || Number(amountReceived) < 0) {
                    Swal.showValidationMessage('اختر المهمة واكتب مبلغاً صحيحاً');
                    return false;
                }
                return { code: selectedTask, amount_received_from_customer: amountReceived, receiver: current_user.username };
            },
            allowOutsideClick: () => !Swal.isLoading(),
        }).then(async (result) => {
            if (result.isConfirmed) {
                if (result.value) {
                    const saved = await dispatch(createWallet(result.value));
                    if (!saved) {
                        Swal.fire('خطأ', 'تعذر تسجيل المبلغ', 'error');
                        return;
                    }
                    Swal.fire({
                        title: 'Success!',
                        text: 'تم تسجيل المبلغ بنجاح',
                        icon: 'success',
                    });
                    dispatch(getAllWallet());
                } else {
                    Swal.fire({
                        title: 'Error',
                        text: 'Failed to send subject',
                        icon: 'error',
                    });
                }
            }
        });
    };
    return (
        <>
        <button type="button" className="ems-menu-toggle btn btn-primary" aria-controls="ems-sidebar" aria-expanded={menuOpen} aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <FaTimes/> : <FaBars/>}</button>
        <aside id="ems-sidebar" className={`sidenav bg-light navbar navbar-vertical navbar-expand-xs border-0 border-radius-xl my-3 fixed-start ms-4 shadow ${menuOpen ? 'ems-menu-open' : ''}`} onClick={event => { if (event.target.closest('a')) setMenuOpen(false); }}>
            <div className="sidenav-header">
                <a className="navbar-brand m-0 d-flex align-items-center">
                    <img src={logo} className="navbar-brand-img h-100 rounded-circle me-2" alt="main_logo" />
                    <span className="ms-1 font-weight-bold">PapperLess</span>
                </a>
            </div>
            <hr className="horizontal dark mt-0" />
            <div className="w-auto" id="sidenav-collapse-main">
                <ul className="navbar-nav">
                    <li className="nav-item">
                        <Link className={`nav-link ${location.pathname === '/' ? "active" : ""}`} to="/">
                            <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                <FaHome aria-hidden="true" className="text-primary text-sm opacity-10" />
                            </div>
                            <span className="nav-link-text">الرئيسية</span>
                        </Link>
                    </li>
                    {currentUser?.role == "manager" ? (
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/newTask' ? "active" : ""}`} to="/newTask">
                                <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                    <FaPlusSquare aria-hidden="true" className="text-success text-sm opacity-10" />
                                </div>
                                <span className="nav-link-text">مهمة جديدة</span>
                            </Link>
                        </li>
                    ) : ""}
                    {currentUser?.role=="employee"?
                    <li className="nav-item">
                    <Link className={`nav-link ${location.pathname === '/allTasks' ? "active" : ""}`} to="/allTasks">
                        <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                            <FaTasks aria-hidden="true" className="text-warning text-sm opacity-10" />
                        </div>
                        <span className="nav-link-text">نافذة العمل</span>
                    </Link>
                    </li>
                    :
                    <li className="nav-item">
                        <Link className={`nav-link ${location.pathname === '/allTasks' ? "active" : ""}`} to="/allTasks">
                            <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                <FaTasks aria-hidden="true" className="text-warning text-sm opacity-10" />
                            </div>
                            <span className="nav-link-text">عرض جميع المهام</span>
                        </Link>
                    </li>}
                    {currentUser?.role == "admin" ? (
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/wallet' ? "active" : ""}`} to="/wallet">
                                <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                    <FaWallet aria-hidden="true" className="text-info text-sm opacity-10" />
                                </div>
                                <span className="nav-link-text">الخزنة</span>
                            </Link>
                        </li>
                    ) : ""}
                    {currentUser?.role == "manager" ? (
                        <li className="nav-item" onClick={SendTask}>
                            <Link className="nav-link" to="#">
                                <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                    <FaWallet aria-hidden="true" className="text-info text-sm opacity-10" />
                                </div>
                                <span className="nav-link-text">تسجيل مصروف جديد</span>
                            </Link>
                        </li>
                    ) : ""}
                    {currentUser?.role == "admin" ? (
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/addUser' ? "active" : ""}`} to="/addUser">
                                <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                    <FaUserPlus aria-hidden="true" className="text-danger text-sm opacity-10" />
                                </div>
                                <span className="nav-link-text">اضافة مستخدم</span>
                            </Link>
                        </li>
                    ) : ""}
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/report' ? "active" : ""}`} to="/report">
                                <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                    <FaFileAlt aria-hidden="true" className="text-primary text-sm opacity-10" />
                                </div>
                                <span className="nav-link-text">التقارير</span>
                            </Link>
                        </li>
                    {currentUser?.role == "admin" || currentUser?.role == "manager" ? (
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/alluser' ? "active" : ""}`} to="/alluser">
                                <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                    <FaUsersCog aria-hidden="true" className="text-secondary text-sm opacity-10" />
                                </div>
                                <span className="nav-link-text">ادارة المستخدمين</span>
                            </Link>
                        </li>
                    ) : ""}
                    <li className="nav-item">
                        <Link className={`nav-link ${location.pathname === '/attendanceCalender' ? "active" : ""}`} to="/attendanceCalender">
                            <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                <FaCalendarAlt aria-hidden="true" className="text-success text-sm opacity-10" />
                            </div>
                            <span className="nav-link-text">سجل الحضور</span>
                        </Link>
                    </li>
                    <li className="nav-item">
                        <Link className={`nav-link ${location.pathname === '/chat' ? "active" : ""}`} to="/chat">
                            <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                <FaEnvelope aria-hidden="true" className="text-primary text-sm opacity-10" />
                            </div>
                            <span className="nav-link-text">الرسائل</span>
                        </Link>
                    </li>
                    <li onClick={handleLogout} className="nav-item">
                        <Link className="nav-link" to="">
                            <div className="icon icon-shape icon-sm border-radius-md text-center me-2 d-flex align-items-center justify-content-center">
                                <FaSignOutAlt aria-hidden="true" className="text-danger text-sm opacity-10" />
                            </div>
                            <span className="nav-link-text">تسجيل الخروج</span>
                        </Link>
                    </li>
                </ul>
            </div>
        </aside>
        </>
    )
}

export default SideNavbar
