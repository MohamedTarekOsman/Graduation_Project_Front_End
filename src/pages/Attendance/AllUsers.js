/* eslint-disable eqeqeq */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import SideNavbar from "../../components/SideNavbar";
import TopNavbar from "../../components/TopNavbar";
import { useDispatch, useSelector } from "react-redux";
import  DataTable  from "datatables.net-dt";
import {
  deleteUser,
  getAllUsers,
  updateUser,
} from "../../Redux/actions/usersAction";
import { getAllTasks, updateTask } from "../../Redux/actions/taskActions"; // Import updateTask action
import Swal from "sweetalert2";

const AllUsers = () => {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [currentUser,SetCurrentUser]=useState(null);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    role: "",
    password: "",
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const dispatch = useDispatch();
  const allusers = useSelector((state) => state.userReducer.user);
  useEffect(() => {
    SetCurrentUser(JSON.parse(localStorage.getItem('user')));
    dispatch(getAllUsers()).then(() => setDataLoaded(true));
  }, [dispatch]);

  useEffect(() => {
    if (!dataLoaded) return;
    const dataTable = new DataTable('#myTable', {searching:true});
    return () => dataTable.destroy();
  }, [dataLoaded,allusers.data]);

  const SendTask = async (selecteduser) => {
    const tasks = await dispatch(getAllTasks());
    const options = Object.fromEntries((tasks?.data || []).filter(task => !task.sent).map(task => [task._id, task.code]));
    if (!Object.keys(options).length) return Swal.fire('لا توجد مهام جاهزة للإرسال','','info');
    const result = await Swal.fire({
      title:'اختر كود المهمة', input:'select', inputOptions:options, inputPlaceholder:'اختر المهمة',
      showCancelButton:true, confirmButtonText:'إرسال', inputValidator:value => value ? undefined : 'اختر المهمة'
    });
    if (!result.isConfirmed) return;
    const saved = await dispatch(updateTask(result.value,{userId:selecteduser._id,sent:true,status:'تم الإرسال'}));
    if (!saved) return Swal.fire('خطأ','تعذر إرسال المهمة','error');
    Swal.fire('تم إرسال المهمة','','success');
  };

  const deleteuser = async (id) => {
    const confirm = await Swal.fire({title:'حذف الحساب؟',icon:'warning',showCancelButton:true,confirmButtonText:'حذف'});
    if (!confirm.isConfirmed) return;
    const deleted = await dispatch(deleteUser(id));
    if (!deleted) return Swal.fire('خطأ','تعذر حذف الحساب','error');
    await dispatch(getAllUsers());
    Swal.fire('تم حذف الحساب','','success');
  };

  const handleEditButtonClick = (user) => {
    setSelectedUserId(user._id);
    setFormData({
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      role: user.role,
      password: "",
    });
    setIsChangingPassword(false); // Reset to false when general edit button is clicked
  };

  const handleEditPasswordClick = (user) => {
    setSelectedUserId(user._id);
    setFormData({
      first_name: "",
      last_name: "",
      username: "",
      role: "",
      password: "",
    });
    setIsChangingPassword(true); // Set to true when change password button is clicked
  };

  const updateuser = async () => {
    const payload = isChangingPassword ? {password:formData.password} : {
      first_name:formData.first_name,last_name:formData.last_name,username:formData.username,role:formData.role
    };
    const saved = await dispatch(updateUser(selectedUserId,payload));
    if (!saved) return Swal.fire('خطأ','تعذر تحديث الحساب، راجع البيانات','error');

    Swal.fire({
      title: "عملية ناجحة",
      text: "تم تعديل بيانات الحساب بنجاح",
      icon: "success",
      showConfirmButton: false,
      allowOutsideClick: false,
      allowEscapeKey: false,
      timer: 1500,
      timerProgressBar: true,
    }).then(() => {
      setFormData({
        first_name: "",
        last_name: "",
        username: "",
        role: "",
        password: "",
      });
      setIsChangingPassword(false); // Reset to false after update
      setSelectedUserId(null);
      dispatch(getAllUsers());
    });
  };

  return (
    <>
      <SideNavbar />
      <main className="main-content position-relative border-radius-lg p-3">
        <TopNavbar />
        <div className="">
          <div className="row mt-4"></div>
        </div>
        <div className="card">
          <div className="table-responsive p-0">
            <div className="card-header pb-0">
              <h6>Authors table</h6>
            </div>
            <table className="table align-items-center" id="myTable">
              
              <thead className="text-light ">
                <tr>
                <th className="bg-success text-white ">العمليات</th>
                <th className="bg-success text-white">تاريخ الاضافة</th>
                <th className="bg-success text-white">اسم المستخدم</th>
                <th className="bg-success text-white">الدور</th>
                <th className="bg-success text-white ">الاسم</th>
                </tr>
              </thead>

              <tbody id="tableData">
                {currentUser?.role=="manager"?Array.isArray(allusers.data) && allusers.data.length > 0
                  ? (allusers.data.filter(item=>item.role=="employee").map((item, index) => (
                      <tr key={index}>
                          <td>
                            {currentUser?.role=="manager"? <button
                              type="button"
                              className="btn btn-warning mx-2"
                              onClick={() => SendTask(item)}
                            >
                              ارسال مهمة
                            </button>:
                            <>
                            <button
                              type="button"
                              className="btn btn-danger"
                              onClick={() => deleteuser(item._id)}
                            >
                              حذف
                            </button>

                            <button
                              type="button"
                              className="btn btn-success mx-2"
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                              onClick={() => handleEditButtonClick(item)}
                            >
                              تعديل
                            </button>

                            <button
                              type="button"
                              className="btn btn-primary "
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                              onClick={() => handleEditPasswordClick(item)}
                            >
                              تعديل كلمة السر
                            </button>
                            </>
                            }
                          </td>
                        <td className="">
                          {new Date(item.updatedAt).getDate()}/
                          {new Date(item.updatedAt).getMonth() + 1}/
                          {new Date(item.updatedAt).getFullYear()}
                        </td>
                        <td className="">{item.username}</td>
                        <td className="">{item.role}</td>
                        <td className="">
                          {item.first_name} {item.last_name}
                        </td>
                      </tr>
                    ))):"":Array.isArray(allusers.data) && allusers.data.length > 0
                  ? (allusers.data.map((item, index) => (
                      <tr key={index}>
                          <td>
                            {currentUser?.role=="manager"? <button
                              type="button"
                              className="btn btn-warning mx-2"
                              onClick={() => SendTask(item)}
                            >
                              ارسال مهمة
                            </button>:
                            <>
                            <button
                              type="button"
                              className="btn btn-danger"
                              onClick={() => deleteuser(item._id)}
                            >
                              حذف
                            </button>

                            <button
                              type="button"
                              className="btn btn-success mx-2"
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                              onClick={() => handleEditButtonClick(item)}
                            >
                              تعديل
                            </button>

                            <button
                              type="button"
                              className="btn btn-primary "
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                              onClick={() => handleEditPasswordClick(item)}
                            >
                              تعديل كلمة السر
                            </button>
                            </>
                            }
                          </td>
                        <td className="">
                          {new Date(item.updatedAt).getDate()}/
                          {new Date(item.updatedAt).getMonth() + 1}/
                          {new Date(item.updatedAt).getFullYear()}
                        </td>
                        <td className="">{item.username}</td>
                        <td className="">{item.role}</td>
                        <td className="">
                          {item.first_name} {item.last_name}
                        </td>
                      </tr>
                    ))):""
                  }
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div
            className="modal fade"
            id="exampleModal"
            tabIndex="-1"
            aria-labelledby="exampleModalLabel"
            aria-hidden="true"
          >
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h1
                    className="modal-title fs-5 text-center"
                    id="exampleModalLabel"
                  >
                    {isChangingPassword ? "Change Password" : "Edit User"}
                  </h1>
                  <button
                    type="button"
                    className="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                  ></button>
                </div>
                <div className="modal-body">
                  {isChangingPassword ? (
                    <div className="mb-3">
                      <label
                        htmlFor="formGroupExampleInput"
                        className="form-label text-muted"
                      >
                        كلمة السر الجديدة
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        id="formGroupExampleInput"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                      />
                    </div>
                  ) : (
                    <>
                      <div className="mb-3">
                        <label
                          htmlFor="formGroupExampleInput"
                          className="form-label text-muted"
                        >
                          الاسم الاول
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="formGroupExampleInput"
                          value={formData.first_name}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              first_name: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label
                          htmlFor="formGroupExampleInput"
                          className="form-label text-muted"
                        >
                          الاسم الاخير
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="formGroupExampleInput"
                          value={formData.last_name}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              last_name: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="mb-3">
                        <label
                          htmlFor="formGroupExampleInput"
                          className="form-label text-muted"
                        >
                          اسم المستخدم
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="formGroupExampleInput"
                          value={formData.username}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              username: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <p className="text-muted">الدور</p>
                        <select
                          className="form-select"
                          aria-label="Default select example"
                          value={formData.role}
                          onChange={(e) =>
                            setFormData({ ...formData, role: e.target.value })
                          }
                        >
                          <option value="" disabled>
                            Open this select menu
                          </option>
                          <option value="admin">ادمن</option>
                          <option value="manager">مدير</option>
                          <option value="employee">موظف</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    data-bs-dismiss="modal"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    data-bs-dismiss="modal"
                    onClick={updateuser}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default AllUsers;
