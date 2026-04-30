import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import ResultTable from '../../components/ResultTable'

export default function ViewClass() {
  const [classes,   setClasses]   = useState([])
  const [classroom, setClassroom] = useState('')
  const [results,   setResults]   = useState([])
  const [loading,   setLoading]   = useState(false)

  useEffect(() => { api.get('/teacher/my-classes/').then(r => setClasses(r.data)) }, [])

  useEffect(() => {
    if (!classroom) return
    setLoading(true)
    api.get(`/teacher/class/${classroom}/results/`)
      .then(r => setResults(r.data))
      .finally(() => setLoading(false))
  }, [classroom])

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-1">View Class Results</h1>
      <p className="text-sm text-gray-500 mb-5">Pick a classroom to see all student results.</p>

      <div className="mb-5">
        <label className="text-xs font-medium text-gray-600 block mb-1">Classroom</label>
        <select value={classroom} onChange={e => setClassroom(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm w-64 focus:outline-none focus:border-blue-400">
          <option value="">Select classroom...</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading && <p className="text-sm text-gray-400 text-center py-10">Loading...</p>}

      {!loading && classroom && (
        <div className="bg-white border border-gray-200 rounded overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-sm font-medium text-gray-700">{results.length} result{results.length !== 1 ? 's' : ''}</p>
          </div>
          <ResultTable results={results} showStudentName={true} />
        </div>
      )}
    </div>
  )
}
