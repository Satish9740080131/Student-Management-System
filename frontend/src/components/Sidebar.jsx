import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const adminLinks = [
  { to: '/admin',            label: 'Dashboard'  },
  { to: '/admin/students',   label: 'Students'   },
  { to: '/admin/teachers',   label: 'Teachers'   },
  { to: '/admin/subjects',   label: 'Subjects'   },
  { to: '/admin/classrooms', label: 'Classrooms' },
]

const teacherLinks = [
  { to: '/teacher',              label: 'Dashboard'    },
  { to: '/teacher/upload-marks', label: 'Upload Marks' },
  { to: '/teacher/view-class',   label: 'View Class'   },
]

const studentLinks = [
  { to: '/student',            label: 'Dashboard'  },
  { to: '/student/my-results', label: 'My Results' },
  { to: '/student/my-profile', label: 'My Profile' },
]

const roleLinks = { admin: adminLinks, teacher: teacherLinks, student: studentLinks }

export default function Sidebar() {
  const { role } = useAuth()
  const links = roleLinks[role] || []

  return (
    <aside className="fixed top-0 left-0 h-full w-56 bg-gray-900 text-gray-300 flex flex-col z-10">
      <div className="px-5 py-5 border-b border-gray-700">
        <p className="text-white font-bold text-sm">📚 SMS Portal</p>
        <p className="text-gray-500 text-xs mt-0.5 capitalize">{role} panel</p>
      </div>

      <nav className="flex-1 py-4">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin' || to === '/teacher' || to === '/student'}
            className={({ isActive }) =>
              `block px-5 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-gray-700 text-white font-medium'
                  : 'hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-gray-700">
        <p className="text-xs text-gray-600">v1.0</p>
      </div>
    </aside>
  )
}
