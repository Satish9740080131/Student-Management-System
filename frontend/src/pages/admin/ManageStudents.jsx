import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const blank = { username: '', email: '', first_name: '', last_name: '', phone: '', password: '', role: 'student' }

export default function ManageStudents() {
  const [students, setStudents] = useState([])
  const [search,   setSearch]   = useState('')
  const [modal,    setModal]    = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [form,     setForm]     = useState(blank)
  const [saving,   setSaving]   = useState(false)

  const load = () => api.get('/admin/users/?role=student').then(r => setStudents(r.data))
  useEffect(() => { load() }, [])

  const filtered = students.filter(s =>
    `${s.first_name} ${s.last_name} ${s.email} ${s.username}`.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd  = () => { setEditing(null); setForm(blank); setModal(true) }
  const openEdit = s => {
    setEditing(s)
    setForm({ username: s.username, email: s.email, first_name: s.first_name, last_name: s.last_name, phone: s.phone || '', password: '', role: 'student' })
    setModal(true)
  }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = { ...form }
      if (!data.password) delete data.password
      editing ? await api.put(`/admin/users/${editing.id}/`, data) : await api.post('/admin/users/', data)
      toast.success(editing ? 'Updated' : 'Created')
      setModal(false)
      load()
    } catch (err) {
      toast.error(JSON.stringify(err.response?.data || 'Error'))
    } finally { setSaving(false) }
  }

  const del = async id => {
    if (!confirm('Delete this student?')) return
    await api.delete(`/admin/users/${id}/`)
    toast.success('Deleted')
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Students</h1>
        <button onClick={openAdd} className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700">
          + Add Student
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-sm mb-4 w-64 focus:outline-none focus:border-blue-400"
      />

      <div className="bg-white border border-gray-200 rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Name', 'Username', 'Email', 'Phone', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr key={s.id} className={`border-b border-gray-100 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                <td className="px-4 py-3 font-medium text-gray-800">{s.first_name} {s.last_name}</td>
                <td className="px-4 py-3 text-gray-600">{s.username}</td>
                <td className="px-4 py-3 text-gray-600">{s.email}</td>
                <td className="px-4 py-3 text-gray-500">{s.phone || '—'}</td>
                <td className="px-4 py-3 flex gap-3">
                  <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => del(s.id)}   className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400 text-sm">No students found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded border border-gray-200 p-6 w-full max-w-md shadow-lg">
            <h2 className="font-bold text-gray-800 mb-4">{editing ? 'Edit Student' : 'Add Student'}</h2>
            <form onSubmit={save} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600 block mb-1">First Name</label>
                  <input value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
                </div>
                <div>
                  <label className="text-xs text-gray-600 block mb-1">Last Name</label>
                  <input value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Username *</label>
                <input required value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Phone</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">{editing ? 'New Password (leave blank to keep)' : 'Password *'}</label>
                <input type="password" required={!editing} value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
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
