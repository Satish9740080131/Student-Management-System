import React from 'react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, role, logout } = useAuth()

  const displayName = user
    ? (`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username)
    : ''

  const roleBg = { admin: 'bg-indigo-100 text-indigo-700', teacher: 'bg-teal-100 text-teal-700', student: 'bg-blue-100 text-blue-700' }

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <p className="text-sm text-gray-500">
        Welcome back, <span className="font-semibold text-gray-800">{displayName}</span>
      </p>

      <div className="flex items-center gap-3">
        {role && (
          <span className={`text-xs px-2 py-1 rounded capitalize font-medium ${roleBg[role] || 'bg-gray-100 text-gray-600'}`}>
            {role}
          </span>
        )}
        <button
          onClick={logout}
          className="text-sm text-gray-500 hover:text-red-600 border border-gray-200 px-3 py-1.5 rounded hover:border-red-300 transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  )
}
