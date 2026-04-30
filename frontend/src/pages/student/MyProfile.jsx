import React, { useEffect, useState } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function MyProfile() {
  const [profile, setProfile] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form,    setForm]    = useState({})
  const [photo,   setPhoto]   = useState(null)
  const [saving,  setSaving]  = useState(false)

  const load = () => api.get('/student/my-profile/').then(r => {
    setProfile(r.data)
    setForm({ phone: r.data.phone || '', address: r.data.address || '' })
  })

  useEffect(() => { load() }, [])

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('phone',   form.phone)
      fd.append('address', form.address)
      if (photo) fd.append('profile_photo', photo)
      await api.patch('/student/my-profile/', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Profile updated')
      setEditing(false)
      setPhoto(null)
      load()
    } catch {
      toast.error('Failed to update')
    } finally { setSaving(false) }
  }

  if (!profile) return <p className="text-gray-400 text-sm py-10 text-center">Loading...</p>

  const name = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.username

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-5">My Profile</h1>

      <div className="bg-white border border-gray-200 rounded p-5 max-w-lg">
        {/* Avatar + name */}
        <div className="flex items-center gap-4 mb-5 pb-5 border-b border-gray-100">
          <div className="w-16 h-16 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden">
            {profile.profile_photo ? (
              <img src={`http://localhost:8000${profile.profile_photo}`} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl">👤</span>
            )}
          </div>
          <div>
            <p className="font-bold text-gray-800">{name}</p>
            <p className="text-sm text-gray-500">{profile.email}</p>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded capitalize mt-1 inline-block">
              {profile.role}
            </span>
          </div>
        </div>

        {!editing ? (
          <>
            <div className="grid grid-cols-2 gap-4 mb-5">
              {[
                { label: 'Username',      value: profile.username },
                { label: 'Phone',         value: profile.phone || '—' },
                { label: 'Date of Birth', value: profile.date_of_birth || '—' },
                { label: 'Email',         value: profile.email || '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm text-gray-800">{value}</p>
                </div>
              ))}
              <div className="col-span-2">
                <p className="text-xs text-gray-400 mb-0.5">Address</p>
                <p className="text-sm text-gray-800">{profile.address || '—'}</p>
              </div>
            </div>
            <button onClick={() => setEditing(true)}
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700">
              Edit Profile
            </button>
          </>
        ) : (
          <form onSubmit={save} className="space-y-3">
            <div>
              <label className="text-xs text-gray-600 block mb-1">Phone</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">Address</label>
              <textarea rows={3} value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">Profile Photo</label>
              <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])}
                className="w-full text-sm text-gray-600" />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={saving}
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditing(false)}
                className="border border-gray-300 text-sm px-4 py-2 rounded hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
