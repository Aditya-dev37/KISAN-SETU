import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TopNavbar } from '../components/TopNavbar';

export const DashboardLayout = ({ role }) => {
  return (
    <div className="min-h-screen bg-[#f9fafb] flex">
      <Sidebar role={role} />
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <TopNavbar role={role} />
        <main className="flex-1 pt-16 lg:pt-0">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
