import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import PerformanceChart from '../../components/PerformanceChart'

export default function StudentDashboard() {
  const { user }  = useAuth()
  const [data,         setData]         = useState([])
  const [announcement, setAnnouncement] = useState(null)
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    Promise.all([api.get('/student/my-results/'), api.get('/student/announcements/')])
      .then(([rr, ar]) => { setData(rr.data); setAnnouncement(ar.data[0] || null) })
      .finally(() => setLoading(false))
  }, [])

  const allResults    = data.flatMap(d => d.results || [])
  const totalSubjects = allResults.length
  const avgPct = totalSubjects
    ? (allResults.reduce((s, r) => s + parseFloat(r.percentage || 0), 0) / totalSubjects).toFixed(1)
    : 0
  const hasFail = allResults.some(r => r.grade === 'F')
  const overallGrade = (() => {
    if (!totalSubjects) return '—'
    if (hasFail) return 'F'
    const a = parseFloat(avgPct)
    if (a >= 90) return 'O'
    if (a >= 80) return 'A+'
    if (a >= 70) return 'A'
    if (a >= 60) return 'B+'
    if (a >= 50) return 'B'
    if (a >= 40) return 'C'
    return 'F'
  })()

  const chartResults = data[0]?.results || []
  const name = user ? (`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username) : ''

  if (loading) return <p className="text-gray-400 text-sm py-10 text-center">Loading...</p>

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-1">Hi, {name}</h1>
      <p className="text-sm text-gray-500 mb-6">Here's your academic summary.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded p-4">
          <p className="text-xs text-gray-500 mb-1">Subjects</p>
          <p className="text-2xl font-bold text-gray-800">{totalSubjects}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded p-4">
          <p className="text-xs text-gray-500 mb-1">Average</p>
          <p className="text-2xl font-bold text-blue-600">{avgPct}%</p>
        </div>
        <div className="bg-white border border-gray-200 rounded p-4">
          <p className="text-xs text-gray-500 mb-1">Grade</p>
          <p className="text-2xl font-bold text-gray-800">{overallGrade}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded p-4">
          <p className="text-xs text-gray-500 mb-1">Status</p>
          <p className={`text-2xl font-bold ${hasFail ? 'text-red-600' : 'text-green-600'}`}>
            {totalSubjects ? (hasFail ? 'FAIL' : 'PASS') : '—'}
          </p>
        </div>
      </div>

      {chartResults.length > 0 && (
        <div className="mb-6">
          <PerformanceChart results={chartResults} />
        </div>
      )}

      {announcement && (
        <div className="bg-white border border-blue-200 border-l-4 border-l-blue-500 rounded p-4">
          <p className="text-xs font-semibold text-blue-600 uppercase mb-1">Announcement</p>
          <p className="text-sm font-medium text-gray-800">{announcement.title}</p>
          <p className="text-sm text-gray-600 mt-1">{announcement.message}</p>
          <p className="text-xs text-gray-400 mt-2">{new Date(announcement.created_at).toLocaleDateString()}</p>
        </div>
      )}
    </div>
  )
}
