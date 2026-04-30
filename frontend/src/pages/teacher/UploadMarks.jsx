import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function UploadMarks() {
  const [searchParams] = useSearchParams()
  const [classes,   setClasses]   = useState([])
  const [subjects,  setSubjects]  = useState([])
  const [students,  setStudents]  = useState([])
  const [classroom, setClassroom] = useState(searchParams.get('classroom') || '')
  const [subject,   setSubject]   = useState('')
  const [marks,     setMarks]     = useState({})
  const [saving,    setSaving]    = useState(false)

  useEffect(() => { api.get('/teacher/my-classes/').then(r => setClasses(r.data)) }, [])

  useEffect(() => {
    if (!classroom) return
    api.get(`/teacher/my-subjects/?classroom_id=${classroom}`).then(r => setSubjects(r.data))
    api.get(`/teacher/class/${classroom}/students/`).then(r => {
      setStudents(r.data)
      const init = {}
      r.data.forEach(e => { init[e.student] = { marks_obtained: '', remarks: '' } })
      setMarks(init)
    })
  }, [classroom])

  const change = (id, field, val) => setMarks(p => ({ ...p, [id]: { ...p[id], [field]: val } }))

  const submit = async () => {
    if (!classroom || !subject) return toast.error('Select classroom and subject first')
    const results = Object.entries(marks)
      .filter(([, v]) => v.marks_obtained !== '')
      .map(([id, v]) => ({ student: parseInt(id), marks_obtained: parseFloat(v.marks_obtained), remarks: v.remarks }))
    if (!results.length) return toast.error('Enter at least one mark')
    setSaving(true)
    try {
      await api.post('/teacher/results/upload/', { classroom: parseInt(classroom), subject: parseInt(subject), results })
      toast.success(`Marks saved for ${results.length} students`)
      const init = {}
      students.forEach(e => { init[e.student] = { marks_obtained: '', remarks: '' } })
      setMarks(init)
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data || 'Error'))
    } finally { setSaving(false) }
  }

  const maxMarks = subjects.find(s => s.id === parseInt(subject))?.max_marks || 100

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-1">Upload Marks</h1>
      <p className="text-sm text-gray-500 mb-5">Select a class and subject, then enter marks for each student.</p>

      <div className="bg-white border border-gray-200 rounded p-4 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Classroom</label>
            <select value={classroom} onChange={e => { setClassroom(e.target.value); setSubject('') }}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
              <option value="">Select classroom...</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Subject</label>
            <select value={subject} onChange={e => setSubject(e.target.value)} disabled={!classroom}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 disabled:bg-gray-50">
              <option value="">Select subject...</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name} (Max: {s.max_marks})</option>)}
            </select>
          </div>
        </div>
      </div>

      {classroom && subject && students.length > 0 && (
        <div className="bg-white border border-gray-200 rounded overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-sm font-medium text-gray-700">{students.length} students</p>
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Roll No.</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Marks (0–{maxMarks})</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {students.map((e, i) => (
                <tr key={e.student} className={`border-b border-gray-100 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-800">{e.student_name}</td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{e.student_username}</td>
                  <td className="px-4 py-3">
                    <input type="number" min="0" max={maxMarks}
                      value={marks[e.student]?.marks_obtained || ''}
                      onChange={ev => change(e.student, 'marks_obtained', ev.target.value)}
                      className="w-24 border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-400"
                      placeholder="—" />
                  </td>
                  <td className="px-4 py-3">
                    <input type="text"
                      value={marks[e.student]?.remarks || ''}
                      onChange={ev => change(e.student, 'remarks', ev.target.value)}
                      className="w-44 border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-blue-400"
                      placeholder="optional" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 border-t border-gray-100">
            <button onClick={submit} disabled={saving}
              className="bg-blue-600 text-white text-sm px-5 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Marks'}
            </button>
          </div>
        </div>
      )}

      {classroom && students.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-10">No students enrolled in this classroom.</p>
      )}
    </div>
  )
}
