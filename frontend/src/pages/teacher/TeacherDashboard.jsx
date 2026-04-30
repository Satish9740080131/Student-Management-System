import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function TeacherDashboard() {
  const { user }  = useAuth()
  const [classes,  setClasses]  = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([api.get('/teacher/my-classes/'), api.get('/teacher/my-subjects/')])
      .then(([cr, sr]) => { setClasses(cr.data); setSubjects(sr.data) })
      .finally(() => setLoading(false))
  }, [])

  const name = user ? (`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username) : ''

  if (loading) return <p className="text-gray-400 text-sm py-10 text-center">Loading...</p>

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-1">Hello, {name}</h1>
      <p className="text-sm text-gray-500 mb-6">Here are your assigned classes and subjects.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="bg-white border border-gray-200 rounded p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">My Classes ({classes.length})</h2>
          {classes.length === 0 ? (
            <p className="text-sm text-gray-400">No classes assigned.</p>
          ) : (
            <div className="space-y-2">
              {classes.map(c => (
                <div key={c.id} className="flex items-center justify-between border border-gray-100 rounded p-3 bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.department_name} · Sem {c.semester} · {c.student_count} students</p>
                  </div>
                  <Link to={`/teacher/upload-marks?classroom=${c.id}`}
                    className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700">
                    Upload Marks
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded p-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">My Subjects ({subjects.length})</h2>
          {subjects.length === 0 ? (
            <p className="text-sm text-gray-400">No subjects assigned.</p>
          ) : (
            <div className="space-y-2">
              {subjects.map(s => (
                <div key={s.id} className="flex items-center justify-between border border-gray-100 rounded p-3 bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{s.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{s.code}</p>
                  </div>
                  <span className="text-xs text-gray-500">Max: {s.max_marks}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/teacher/upload-marks" className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700">
          Upload Marks
        </Link>
        <Link to="/teacher/view-class" className="border border-gray-300 text-sm px-4 py-2 rounded hover:bg-gray-50">
          View Class Results
        </Link>
      </div>
    </div>
  )
}
