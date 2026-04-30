import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import ResultTable from '../../components/ResultTable'
import PrintReportButton from '../../components/PrintReportButton'

export default function MyResults() {
  const { user }  = useAuth()
  const [data,     setData]     = useState([])
  const [selected, setSelected] = useState(0)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    api.get('/student/my-results/').then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-gray-400 text-sm py-10 text-center">Loading...</p>

  if (!data.length) return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-4">My Results</h1>
      <p className="text-sm text-gray-400 text-center py-10">No results available yet.</p>
    </div>
  )

  const current = data[selected]

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-1">My Results</h1>
      <p className="text-sm text-gray-500 mb-5">Your subject-wise marks and grades.</p>

      {data.length > 1 && (
        <div className="flex gap-2 mb-5 flex-wrap">
          {data.map((d, i) => (
            <button key={d.classroom_id} onClick={() => setSelected(i)}
              className={`text-sm px-4 py-1.5 rounded border transition-colors ${
                selected === i ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}>
              {d.classroom_name}
            </button>
          ))}
        </div>
      )}

      {current && (
        <>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-gray-800">{current.classroom_name}</p>
              <p className="text-xs text-gray-500">Semester {current.semester} · {current.academic_year}</p>
            </div>
            <PrintReportButton studentId={user?.id} classroomId={current.classroom_id} studentName={user?.username} />
          </div>

          <div className="bg-white border border-gray-200 rounded overflow-hidden">
            <ResultTable results={current.results || []} />
          </div>
        </>
      )}
    </div>
  )
}
