import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const blank = { name: '', code: '', department: '', max_marks: 100, credits: 4 }

export default function ManageSubjects() {
  const [subjects,    setSubjects]    = useState([])
  const [departments, setDepartments] = useState([])
  const [modal,       setModal]       = useState(false)
  const [editing,     setEditing]     = useState(null)
  const [form,        setForm]        = useState(blank)
  const [saving,      setSaving]      = useState(false)

  const load = () => {
    api.get('/admin/subjects/').then(r => setSubjects(r.data))
    api.get('/admin/departments/').then(r => setDepartments(r.data))
  }
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(blank); setModal(true) }
  const openEdit = s => { setEditing(s); setForm({ name: s.name, code: s.code, department: s.department, max_marks: s.max_marks, credits: s.credits }); setModal(true) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      editing ? await api.put(`/admin/subjects/${editing.id}/`, form) : await api.post('/admin/subjects/', form)
      toast.success(editing ? 'Updated' : 'Created')
      setModal(false)
      load()
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data || 'Error'))
    } finally { setSaving(false) }
  }

  const del = async id => {
    if (!confirm('Delete this subject?')) return
    await api.delete(`/admin/subjects/${id}/`)
    toast.success('Deleted')
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Subjects</h1>
        <button onClick={openAdd} className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700">
          + Add Subject
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Name', 'Code', 'Department', 'Max Marks', 'Credits', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {subjects.map((s, i) => (
              <tr key={s.id} className={`border-b border-gray-100 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                <td className="px-4 py-3 font-medium text-gray-800">{s.name}</td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{s.code}</td>
                <td className="px-4 py-3 text-gray-600">{s.department_name}</td>
                <td className="px-4 py-3 text-gray-600">{s.max_marks}</td>
                <td className="px-4 py-3 text-gray-600">{s.credits}</td>
                <td className="px-4 py-3 flex gap-3">
                  <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => del(s.id)}   className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {!subjects.length && (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No subjects yet</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded border border-gray-200 p-6 w-full max-w-md shadow-lg">
            <h2 className="font-bold text-gray-800 mb-4">{editing ? 'Edit Subject' : 'Add Subject'}</h2>
            <form onSubmit={save} className="space-y-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Subject Name *</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Code *</label>
                <input required value={form.code} onChange={e => setForm({...form, code: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Department *</label>
                <select required value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400">
                  <option value="">Select...</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600 block mb-1">Max Marks</label>
                  <input type="number" value={form.max_marks} onChange={e => setForm({...form, max_marks: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="text-xs text-gray-600 block mb-1">Credits</label>
                  <input type="number" value={form.credits} onChange={e => setForm({...form, credits: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={saving}
                  className="flex-1 bg-blue-600 text-white text-sm py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 border border-gray-300 text-sm py-2 rounded hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
