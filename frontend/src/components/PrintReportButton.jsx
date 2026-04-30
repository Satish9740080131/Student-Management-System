import React, { useState } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function PrintReportButton({ studentId, classroomId, studentName }) {
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/results/report/pdf/${studentId}/${classroomId}/`, { responseType: 'blob' })
      const url  = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href     = url
      link.download = `report_${studentName || studentId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('Downloaded!')
    } catch {
      toast.error('Could not download report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="text-sm border border-gray-300 px-4 py-2 rounded hover:bg-gray-50 disabled:opacity-50 text-gray-700"
    >
      {loading ? 'Downloading...' : '⬇ Download Report Card'}
    </button>
  )
}
