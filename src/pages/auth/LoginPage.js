/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable jsx-a11y/no-redundant-roles */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import {  useNavigate } from 'react-router-dom';
import { useDispatch} from "react-redux";
import { loginUser } from '../../Redux/actions/authAction';
import notify from '../../notification/notify';
import { ToastContainer } from 'react-toastify';






const LoginPage = () => {
  useEffect(()=>{
    if(localStorage.getItem('token')){
      navigate('/')
    }
  },[])
    const dispatch=useDispatch()
    const navigate=useNavigate()
    const [username,setUsername]=useState('')
    const [password,setPassword]=useState('')
    const [loading,setLoading]=useState(false);

    const handelSubmit=async(e)=>{
      e.preventDefault();
      if (loading) return;
      setLoading(true);
      try {
        const result = await dispatch(loginUser({ username, password }));
        if (result?.data?.token && result.data.data) {
          localStorage.setItem('token', result.data.token);
          localStorage.setItem('user', JSON.stringify(result.data.data));
          navigate('/', {replace:true});
        } else {
          notify(result?.status === 401 ? 'اسم المستخدم أو كلمة السر غير صحيحة' : 'تعذر الاتصال بالخادم، حاول مرة أخرى', 'error');
        }
      } finally {
        setLoading(false);
      }
    };
  return (
    <>
    <div className="main-content" style={{backgroundColor:'#172b4d',minHeight:'100vh'}}>
    <div className="header bg-gradient-primary">
      <div className="container">
        <div className="header-body text-center mb-4" style={{position:"relative",top:"100px"}}>
          <div className="row justify-content-center">
            <div className="col-lg-5 col-md-6"  >
              <h3 className="text-white mt-0">
                <a target="_blank" className="text-white text-md"
                  href="/" style={{textDecoration:'none'}}>WELCOME To Our System</a>
              </h3>
              <p className="text-lead text-light">
                PROVIDE YOUR CREDENTIALS TO LOGIN
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="separator separator-bottom separator-skew zindex-100">
        <svg x="0" y="0" viewBox="0 0 2560 100" preserveAspectRatio="none" version="1.1" xmlns="http://www.w3.org/2000/svg">
          <polygon className="fill-default" points="2560 0 2560 100 0 100"></polygon>
        </svg>
      </div>
    </div>


    <div className="container mt-8 pb-5 w-60">
      <div className="row justify-content-center">
        <div className="col-lg-5 col-md-7">
          <div className="card border-0 mb-0">
            <div className="card-body px-lg-5 py-lg-5">
              <div className="text-center text-muted mb-4">
              </div>
              <form onSubmit={handelSubmit}>
                <div className="form-group mb-3">
                  <div className="input-group input-group-merge input-group-alternative">
                    <div className="input-group-prepend">
                      <span style={{height:"100%"}} className="input-group-text"><i className="ni ni-email-83"></i></span>
                    </div>
                    <input className="form-control" value={username} onChange={(e)=>{setUsername(e.target.value)}} placeholder="Username" type="text" autoComplete="username" required/>
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group input-group-merge input-group-alternative">
                    <div className="input-group-prepend">
                      <span style={{height:"100%"}} className="input-group-text"><i className="ni ni-lock-circle-open"></i></span>
                    </div>
                    <input className="form-control " value={password} onChange={(e)=>{setPassword(e.target.value)}} placeholder="Password" type="password" autoComplete="current-password" required/>
                  </div>
                </div>
                <div className="text-center">
                  {/* <Link to={'/'}> */}
                  <button type="submit" disabled={loading} className="btn btn-primary my-4"
                  >Sign in</button>
                  {/* </Link> */}
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>



      </div>
  <ToastContainer/>
    </>
  );
};

export default LoginPage;

