
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

import Sidebar from '../components/Sidebar'
import Header from '../components/Header'

function MainLayout() {

  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (

    <div className="min-h-screen bg-slate-100">

      {/* Mobile overlay */}

      {sidebarOpen && (

        <div
          className="fixed inset-0 bg-black/50
          z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />

      )}

      {/* Responsive sidebar */}

      <div className={`fixed inset-y-0 left-0 w-64
        z-50 transition-transform duration-300
        lg:translate-x-0
        ${sidebarOpen
          ? 'translate-x-0'
          : '-translate-x-full'}`}>

        <button
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="absolute top-3 right-3 z-50
          text-white bg-slate-800 rounded-lg
          p-2 lg:hidden"
        >

          <X size={20} />

        </button>

        <div
          onClick={event => {
            if (event.target.closest('a')) {
              setSidebarOpen(false)
            }
          }}
        >

          <Sidebar />

        </div>

      </div>

      {/* Main content */}

      <div className="lg:ml-64 min-h-screen
        min-w-0 flex flex-col">

        {/* Mobile navigation button */}

        <div className="lg:hidden bg-white
          border-b border-slate-200 p-3
          flex items-center gap-3">

          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
            className="p-2 rounded-lg
            hover:bg-slate-100"
          >

            <Menu size={24} />

          </button>

          <span className="font-bold text-slate-900">
            SupplyGuard AI
          </span>

        </div>

        <Header />

        <main className="flex-1 min-w-0
          p-3 sm:p-5 lg:p-8">

          <Outlet />

        </main>

        <footer className="bg-white border-t
          border-slate-200 p-4 text-center
          text-xs sm:text-sm text-slate-500">

          © {new Date().getFullYear()} SupplyGuard AI.
          All rights reserved.

        </footer>

      </div>

    </div>

  )
}

export default MainLayout
