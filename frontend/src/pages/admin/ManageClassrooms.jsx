import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function ManageClassrooms() {
  const [classrooms,  setClassrooms]  = useState([])
  const [departments, setDepartments] = useState([])
  const [teachers,    setTeachers]    = useState([])
  const [students,    setStudents]    = useState([])
  const [subjects,    setSubjects]    = useState([])
  const [modal,       setModal]       = useState(null)
  const [form,        setForm]        = useState({})
  const [saving,      setSaving]      = useState(false)

  const load = () => {
    api.get('/admin/classrooms/').then(r => setClassrooms(r.data))
    api.get('/admin/departments/').then(r => setDepartments(r.data))
    api.get('/admin/users/?role=teacher').then(r => setTeachers(r.data))
    api.get('/admin/users/?role=student').then(r => setStudents(r.data))
    api.get('/admin/subjects/').then(r => setSubjects(r.data))
  }
  useEffect(() => { load() }, [])

  const submit = (endpoint, data, msg) => async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(endpoint, data)
      toast.success(msg)
      setModal(null)
      load()
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data || 'Error'))
    } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Classrooms</h1>
        <div className="flex gap-2">
          <button onClick={() => { setForm({}); setModal('classroom') }}
            className="bg-blue-600 text-white text-sm px-3 py-2 rounded hover:bg-blue-700">
            + New Classroom
          </button>
          <button onClick={() => { setForm({}); setModal('enroll') }}
            className="border border-gray-300 text-sm px-3 py-2 rounded hover:bg-gray-50">
            Enroll Student
          </button>
          <button onClick={() => { setForm({}); setModal('assign') }}
            className="border border-gray-300 text-sm px-3 py-2 rounded hover:bg-gray-50">
            Assign Subject
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Name', 'Department', 'Semester', 'Year', 'Class Teacher', 'Students'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {classrooms.map((c, i) => (
              <tr key={c.id} className={`border-b border-gray-100 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                <td className="px-4 py-3 font-medium text-gray-800">{c.name}</td>
                <td className="px-4 py-3 text-gray-600">{c.department_name}</td>
                <td className="px-4 py-3 text-gray-600">{c.semester}</td>
                <td className="px-4 py-3 text-gray-600">{c.academic_year}</td>
                <td className="px-4 py-3 text-gray-500">{c.class_teacher_name || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{c.student_count}</td>
              </tr>
            ))}
            {!classrooms.length && (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No classrooms yet</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* New Classroom Modal */}
      {modal === 'classroom' && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded border border-gray-200 p-6 w-full max-w-md shadow-lg">
            <h2 className="font-bold text-gray-800 mb-4">New Classroom</h2>
            <form onSubmit={submit('/admin/classrooms/', form, 'Classroom created')} className="space-y-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Name *</label>
                <input required placeholder="e.g. BCA Sem 3 A" value={form.name || ''} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Department *</label>
                <select required value={form.department || ''} onChange={e => setForm({...form, department: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600 block mb-1">Semester *</label>
                  <input required type="number" value={form.semester || ''} onChange={e => setForm({...form, semester: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="text-xs text-gray-600 block mb-1">Academic Year *</label>
                  <input required placeholder="2024-2025" value={form.academic_year || ''} onChange={e => setForm({...form, academic_year: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Class Teacher</label>
                <select value={form.class_teacher || ''} onChange={e => setForm({...form, class_teacher: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">None</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name} ({t.username})</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white text-sm py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Creating...' : 'Create'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 border border-gray-300 text-sm py-2 rounded hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enroll Modal */}
      {modal === 'enroll' && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded border border-gray-200 p-6 w-full max-w-sm shadow-lg">
            <h2 className="font-bold text-gray-800 mb-4">Enroll Student</h2>
            <form onSubmit={submit('/admin/enroll/', form, 'Student enrolled')} className="space-y-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Student *</label>
                <select required value={form.student || ''} onChange={e => setForm({...form, student: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.username})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Classroom *</label>
                <select required value={form.classroom || ''} onChange={e => setForm({...form, classroom: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white text-sm py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Enrolling...' : 'Enroll'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 border border-gray-300 text-sm py-2 rounded hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Subject Modal */}
      {modal === 'assign' && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded border border-gray-200 p-6 w-full max-w-sm shadow-lg">
            <h2 className="font-bold text-gray-800 mb-4">Assign Subject to Teacher</h2>
            <form onSubmit={submit('/admin/assign-subject/', form, 'Subject assigned')} className="space-y-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Teacher *</label>
                <select required value={form.teacher || ''} onChange={e => setForm({...form, teacher: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name} ({t.username})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Subject *</label>
                <select required value={form.subject || ''} onChange={e => setForm({...form, subject: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Classroom *</label>
                <select required value={form.classroom || ''} onChange={e => setForm({...form, classroom: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving} className="flex-1 bg-blue-600 text-white text-sm py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Assigning...' : 'Assign'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="flex-1 border border-gray-300 text-sm py-2 rounded hover:bg-gray-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
