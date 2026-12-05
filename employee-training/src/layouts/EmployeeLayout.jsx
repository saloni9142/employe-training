import React from 'react'
import { Outlet } from "react-router-dom";
import EmployeeSidebar from '../components/employee/EmployeeSideBar';
const EmployeeLayout = () => {
  return (
    <div className='flex min-h-screen bg-slate-50'>
        <EmployeeSidebar/>
        <main className='flex-1 min-w-0 p-8'>
          <Outlet/>
        </main>
    </div>
  )
}

export default EmployeeLayout