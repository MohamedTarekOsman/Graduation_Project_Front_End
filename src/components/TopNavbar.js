/* eslint-disable no-script-url */
/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable eqeqeq */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBell, FaHome, FaSearch, FaUser } from 'react-icons/fa';

const TopNavbar = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [notifications, setNotifications] = useState(() => {
    const storedNotifications = localStorage.getItem('notifications');
    return storedNotifications ? JSON.parse(storedNotifications) : [];
  });

  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(storedUser);
    const socketUrl = process.env.REACT_APP_WS_URL;
    if (!socketUrl || (window.location.protocol === 'https:' && !socketUrl.startsWith('wss:'))) return;
    const socket = new WebSocket(socketUrl);

    socket.onopen = () => {
      console.log('WebSocket connection established');
    };

    socket.onmessage = function incoming(message) {
      // Convert Blob to a readable string
      message.data.text().then(data => {
        try {
          const parsedData = JSON.parse(data);
          let receivedTask = parsedData.data || parsedData;


          // Update notifications state
            const updatedNotifications = [...notifications, receivedTask];
            setNotifications(updatedNotifications);

            // Update local storage
            localStorage.setItem('notifications', JSON.stringify(updatedNotifications));
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      }).catch(error => {
        console.error('Error reading Blob data:', error);
      });
    };

    return () => {
      socket.close();
    };
  }, [notifications]);

  const notificationsdel = () => {
    if (localStorage.getItem('notifications')) {
      localStorage.removeItem('notifications');
    }
  }

  
  return (
    <nav className="navbar navbar-main navbar-expand-lg px-0 mx-4 shadow-none border-radius-xl" id="navbarBlur" data-scroll="false">
      <div className="container-fluid py-1 px-3">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb bg-transparent mb-0 pb-0 pt-1 px-0 me-sm-6 me-5">
            <li className="breadcrumb-item text-sm"><a className="opacity-5 text-white" href="javascript:;">Pages</a></li>
            <li className="breadcrumb-item text-sm text-white active" aria-current="page">Dashboard</li>
          </ol>
          <h6 className="font-weight-bolder text-white mb-0">Dashboard</h6>
        </nav>
        
        <div className="collapse navbar-collapse mt-sm-0 mt-2 me-md-0 me-sm-4" id="navbar">
          <div className="ms-md-auto pe-md-3 d-flex align-items-center">
            <form className="input-group" role="search" onSubmit={event => { event.preventDefault(); if (search.trim()) navigate(`/oneTask?taskcode=${encodeURIComponent(search.trim())}`); }}>
              <button type="submit" className="input-group-text text-body" aria-label="بحث"><FaSearch aria-hidden="true" /></button>
              <input aria-label="ابحث بكود المهمة" type="search" className="form-control" placeholder="ابحث بكود المهمة" value={search} onChange={event => setSearch(event.target.value)} />
            </form>
          </div>
          <ul className="navbar-nav justify-content-end">
            <li className="nav-item d-flex align-items-center">
              <a href="#" className="nav-link text-white font-weight-bold px-0">
                <FaUser className="me-sm-1" aria-hidden="true" />
              </a>
            </li>
            <li className="nav-item px-3 d-flex align-items-center">
              <Link to="/" className="nav-link text-white p-0">
                <FaHome className="fixed-plugin-button-nav cursor-pointer" aria-hidden="true" />
              </Link>
            </li>
            <li className="nav-item dropdown pe-2 d-flex align-items-center">
              <a href="javascript:;" className="nav-link text-white p-0" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
                <FaBell className="cursor-pointer" aria-hidden="true" />
              </a>
              <ul className="dropdown-menu dropdown-menu-end px-2 py-3 me-sm-n4" aria-labelledby="dropdownMenuButton">
                {currentUser && currentUser.role === 'admin'
                  ? notifications.filter(item=>item.user_id==null).filter(item=>item.code).slice(0, 4).map((item, index) => (
                      <li className="mb-2" key={index}>
                        <a className="dropdown-item border-radius-md" href="javascript:;">
                          <div className="d-flex py-1">
                            
                            <div className="d-flex flex-column justify-content-center">
                              <h6 className="text-sm font-weight-normal mb-1">
                                <span className="font-weight-bold">Task Code: {item.code}</span>
                              </h6>
                              <p className="text-xs text-secondary mb-0">
                                --------------------------------
                              </p>
                            </div>
                          </div>
                        </a>
                      </li>
                    ))
                  :currentUser && currentUser.role === 'employee'
                  ? currentUser && notifications.slice(0, 4).filter(item => item.data?.userId == currentUser._id).map((item, index) => (
                      <li className="mb-2" key={index}>
                        <a className="dropdown-item border-radius-md" href="javascript:;">
                          <div className="d-flex py-1">
                            
                            <div className="d-flex flex-column justify-content-center">
                              <h6 className="text-sm font-weight-normal mb-1">
                                <span className="font-weight-bold">Task Code: {item.data.code}</span>
                              </h6>
                              <p className="text-xs text-secondary mb-0">
                                --------------------------------
                              </p>
                            </div>
                          </div>
                        </a>
                      </li>
                    )):""}
                <li>
                  <Link className="dropdown-item border-radius-md" to="/notifications">
                    <div className="d-flex py-1 justify-content-center align-items-center">
                      <div className="d-flex flex-column" onClick={notificationsdel}>
                        <Link to="/notifications" className="text-sm font-weight-normal text-center mb-1">
                          View More
                        </Link>
                      </div>
                    </div>
                  </Link>
                </li>
              </ul>
              <div style={{ backgroundColor: "red", width: "15px", height: "15px", fontSize: "10px", color: "white", textAlign: "center", borderRadius: "100%", marginTop: "-10px" }}>
                {currentUser
                  ? currentUser.role === 'admin'
                    ? notifications.filter(item=>item.user_id==null).filter(item=>item.code).length
                    : notifications.filter(item => item.data?.userId === currentUser._id).length
                  : 0}
              </div>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default TopNavbar;
