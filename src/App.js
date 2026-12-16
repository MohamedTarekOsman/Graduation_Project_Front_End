import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/auth/LoginPage";
import HomePage from "./pages/home/HomePage";
import NewTaskPage from "./pages/new_task/NewTaskPage";
import "flatpickr/dist/themes/material_green.css";
import "datatables.net-dt/css/dataTables.dataTables.css";
import AddUserPage from "./pages/auth/AddUserPage";
import AllTasks from "./pages/AllTasks/AllTasks";
import AllUsers from "./pages/Attendance/AllUsers";
import Wallet from "./pages/Wallet/Wallet";
import NotificationPage from "./pages/home/NotificationPage";
import NotesPage from "./pages/home/NotesPage";
import AttendanceCalender from "./pages/Attendance/AttendanceCalender";
import ChatPage from "./pages/Chat/ChatPage";
import OneTask from "./pages/AllTasks/OneTask";
import AllReports from "./pages/Reports/AllReports";
import CreateReport from "./pages/Reports/CreateReport";

function Session({ roles }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!localStorage.getItem('token') || !user) return <Navigate to="/login" replace />;
  return !roles || roles.includes(user.role) ? <Outlet /> : <Navigate to="/" replace />;
}

function App() {
  return (
    <>
    <Routes>
      <Route path="/login" element={ <LoginPage/>} />
      <Route element={<Session />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/allTasks" element={<AllTasks />} />
        <Route path="/oneTask" element={<OneTask />} />
        <Route path="/notifications" element={<NotificationPage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/attendanceCalender" element={<AttendanceCalender />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/report" element={<AllReports />} />
        <Route element={<Session roles={['admin']} />}>
          <Route path="/addUser" element={<AddUserPage />} />
          <Route path="/wallet" element={<Wallet />} />
        </Route>
        <Route element={<Session roles={['admin','manager']} />}>
          <Route path="/newTask" element={<NewTaskPage />} />
          <Route path="/alluser" element={<AllUsers />} />
        </Route>
        <Route element={<Session roles={['employee']} />}>
          <Route path="/newReport" element={<CreateReport />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}

export default App;
