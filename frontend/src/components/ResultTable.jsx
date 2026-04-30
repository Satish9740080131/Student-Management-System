import React from 'react'

function gradeBadge(grade) {
  if (['O', 'A+'].includes(grade)) return 'bg-green-100 text-green-700'
  if (['A', 'B+'].includes(grade)) return 'bg-blue-100 text-blue-700'
  if (['B', 'C'].includes(grade))  return 'bg-yellow-100 text-yellow-700'
  if (grade === 'F')               return 'bg-red-100 text-red-700'
  return 'bg-gray-100 text-gray-600'
}

export default function ResultTable({ results = [], showStudentName = false, showActions = false, onEdit }) {
  if (!results.length) {
    return <p className="text-gray-400 text-sm py-8 text-center">No results found.</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            {showStudentName && <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>}
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Subject</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Max</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Marks</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Grade</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">%</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Remarks</th>
            {showActions && <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Action</th>}
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={r.id || i} className="border-b border-gray-100 hover:bg-gray-50">
              {showStudentName && (
                <td className="px-4 py-3 font-medium text-gray-800">{r.student_name || r.student_username}</td>
              )}
              <td className="px-4 py-3 text-gray-700">{r.subject_name}</td>
              <td className="px-4 py-3 text-gray-500">{r.subject_max_marks}</td>
              <td className="px-4 py-3 font-semibold text-gray-800">{r.marks_obtained}</td>
              <td className="px-4 py-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${gradeBadge(r.grade)}`}>
                  {r.grade}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{r.percentage}%</td>
              <td className="px-4 py-3 text-gray-400">{r.remarks || '—'}</td>
              {showActions && (
                <td className="px-4 py-3">
                  <button onClick={() => onEdit && onEdit(r)} className="text-blue-600 hover:underline text-xs">
                    Edit
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
