import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/stats/')
      .then(r => setStats(r.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-400 text-sm py-10 text-center">Loading...</p>

  const cards = [
    { label: 'Total Students',   value: stats?.total_students },
    { label: 'Total Teachers',   value: stats?.total_teachers },
    { label: 'Total Subjects',   value: stats?.total_subjects },
    { label: 'Total Classrooms', value: stats?.total_classrooms },
    { label: 'Results Today',    value: stats?.results_uploaded_today },
    { label: 'Pass Rate',        value: `${stats?.pass_percentage}%` },
  ]

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-1">Dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">Overview of the system</p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map(({ label, value }) => (
          <div key={label} className="bg-white border border-gray-200 rounded p-4">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-2xl font-bold text-gray-800">{value ?? '—'}</p>
          </div>
        ))}
      </div>

      {stats?.top_performer && (
        <div className="bg-white border border-gray-200 rounded p-4 max-w-xs">
          <p className="text-xs text-gray-500 mb-2 uppercase font-semibold">Top Performer</p>
          <p className="font-bold text-gray-800">{stats.top_performer.name}</p>
          <p className="text-sm text-gray-500 mt-0.5">
            Average: <span className="font-semibold text-blue-600">{stats.top_performer.average}</span>
          </p>
        </div>
      )}
    </div>
  )
}
