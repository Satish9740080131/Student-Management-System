import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user, role } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white text-gray-800">

      {/* Navbar */}
      <nav className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-lg font-bold text-gray-900">
            📚 SMS Portal
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#features" className="hover:text-gray-900">Features</a>
            <a href="#roles"    className="hover:text-gray-900">Who is it for</a>
            <a href="#footer"   className="hover:text-gray-900">Contact</a>
          </div>

          <div className="hidden md:block">
            {user ? (
              <Link to={`/${role}`}
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700">
                Go to Dashboard
              </Link>
            ) : (
              <Link to="/login"
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700">
                Sign In
              </Link>
            )}
          </div>

          <button className="md:hidden text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden mt-3 border-t border-gray-100 pt-3 space-y-2 px-2">
            <a href="#features" className="block text-sm text-gray-600 py-1">Features</a>
            <a href="#roles"    className="block text-sm text-gray-600 py-1">Who is it for</a>
            <Link to="/login"   className="block text-sm text-blue-600 py-1 font-medium">Sign In</Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="bg-blue-600 text-white py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
            Student Management System
          </h1>
          <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
            A simple portal for admins, teachers, and students to manage classrooms,
            upload marks, and track academic results.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/login"
              className="bg-white text-blue-600 font-semibold px-6 py-3 rounded hover:bg-blue-50 text-sm">
              Sign In to Portal
            </Link>
            <a href="#features"
              className="border border-white text-white px-6 py-3 rounded hover:bg-blue-700 text-sm">
              See what it does
            </a>
          </div>
        </div>
      </section>

      {/* Quick stats bar */}
      <section className="bg-gray-800 text-white py-8 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { n: '6',  label: 'Students' },
            { n: '2',  label: 'Teachers' },
            { n: '4',  label: 'Subjects' },
            { n: '2',  label: 'Classrooms' },
          ].map(({ n, label }) => (
            <div key={label}>
              <p className="text-3xl font-bold">{n}</p>
              <p className="text-gray-400 text-sm mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">What this system does</h2>
          <p className="text-gray-500 text-sm mb-10">
            Built as a college project to manage students, results, and report cards.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: '📊', title: 'Admin Dashboard',    desc: 'See total students, teachers, pass rate, and top performer at a glance.' },
              { icon: '📝', title: 'Upload Marks',       desc: 'Teachers can enter marks for all students in a class in one go.' },
              { icon: '📄', title: 'PDF Report Cards',   desc: 'Download a formatted report card PDF for any student.' },
              { icon: '🔐', title: 'Role-based Login',   desc: 'Admin, teacher, and student each get their own dashboard.' },
              { icon: '🏫', title: 'Manage Classrooms',  desc: 'Create classrooms, enroll students, assign subjects to teachers.' },
              { icon: '📈', title: 'Performance Chart',  desc: 'Students can see a bar chart of their marks across subjects.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="border border-gray-200 rounded p-5 bg-gray-50">
                <div className="text-2xl mb-3">{icon}</div>
                <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who is it for */}
      <section id="roles" className="py-16 px-6 bg-gray-50 border-t border-gray-200">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Who is it for</h2>
          <p className="text-gray-500 text-sm mb-10">Three types of users, each with their own view.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                role: 'Admin',
                color: 'border-l-4 border-indigo-500',
                bg: 'bg-white',
                items: ['Add/remove students & teachers', 'Create classrooms & subjects', 'Assign teachers to subjects', 'View system stats'],
              },
              {
                role: 'Teacher',
                color: 'border-l-4 border-teal-500',
                bg: 'bg-white',
                items: ['See assigned classes', 'Upload marks for students', 'View class results table', 'Update individual marks'],
              },
              {
                role: 'Student',
                color: 'border-l-4 border-blue-500',
                bg: 'bg-white',
                items: ['View subject-wise results', 'See performance chart', 'Download report card PDF', 'Update profile info'],
              },
            ].map(({ role, color, bg, items }) => (
              <div key={role} className={`${bg} ${color} p-5 rounded shadow-sm`}>
                <h3 className="font-bold text-gray-800 mb-3">{role}</h3>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to use */}
      <section className="py-16 px-6 bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-10">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: '1', title: 'Admin sets up',   desc: 'Creates classrooms, adds students and teachers, assigns subjects.' },
              { num: '2', title: 'Teacher uploads', desc: 'Logs in, picks a class and subject, enters marks for each student.' },
              { num: '3', title: 'Student checks',  desc: 'Logs in to see results, chart, and download their report card.' },
            ].map(({ num, title, desc }) => (
              <div key={num} className="flex gap-4">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                  {num}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-6 bg-blue-600 text-white text-center">
        <h2 className="text-2xl font-bold mb-3">Ready to get started?</h2>
        <p className="text-blue-100 text-sm mb-6">Sign in with your credentials to access your dashboard.</p>
        <Link to="/login"
          className="bg-white text-blue-600 font-semibold px-6 py-3 rounded hover:bg-blue-50 text-sm inline-block">
          Sign In
        </Link>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-gray-900 text-gray-400 py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start justify-between gap-6">
          <div>
            <p className="text-white font-semibold mb-1">📚 SMS Portal</p>
            <p className="text-sm">Student Management System — built with Django + React.</p>
          </div>
          <div className="text-sm space-y-1">
            <p className="text-gray-300 font-medium mb-2">Quick Links</p>
            <Link to="/login" className="block hover:text-white">Sign In</Link>
            <a href="#features" className="block hover:text-white">Features</a>
            <a href="#roles"    className="block hover:text-white">Roles</a>
          </div>
        </div>
        <div className="max-w-5xl mx-auto mt-8 pt-6 border-t border-gray-800 text-xs text-gray-600">
          © 2025 SMS Portal. All rights reserved.
        </div>
      </footer>

    </div>
  )
}
