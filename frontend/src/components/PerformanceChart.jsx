// Purpose: Bar chart showing student marks per subject with grade-based colors and passing line

import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

function gradeColor(grade) {
  if (['O', 'A+'].includes(grade))  return 'rgba(34, 197, 94, 0.7)'   // green
  if (['A', 'B+'].includes(grade))  return 'rgba(59, 130, 246, 0.7)'  // blue
  if (['B', 'C'].includes(grade))   return 'rgba(245, 158, 11, 0.7)'  // amber
  if (grade === 'F')                return 'rgba(239, 68, 68, 0.7)'   // red
  return 'rgba(156, 163, 175, 0.7)'
}

export default function PerformanceChart({ results = [] }) {
  if (!results.length) return null

  const labels    = results.map((r) => r.subject_name)
  const marks     = results.map((r) => parseFloat(r.marks_obtained))
  const maxMarks  = results.map((r) => r.subject_max_marks)
  const colors    = results.map((r) => gradeColor(r.grade))

  // Passing mark = 40% of max_marks (use first subject's max as reference)
  const passingMark = maxMarks[0] ? maxMarks[0] * 0.4 : 40

  const data = {
    labels,
    datasets: [
      {
        label: 'Marks Obtained',
        data: marks,
        backgroundColor: colors,
        borderColor: colors.map((c) => c.replace('0.7', '1')),
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Subject-wise Performance',
        font: { size: 14 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const idx = ctx.dataIndex
            const pct = ((marks[idx] / maxMarks[idx]) * 100).toFixed(1)
            return `${marks[idx]} / ${maxMarks[idx]} (${pct}%)`
          },
        },
      },
    },
    scales: {
      y: {
        min: 0,
        max: Math.max(...maxMarks),
        title: { display: true, text: 'Marks' },
      },
      x: {
        ticks: { maxRotation: 30 },
      },
    },
    // Horizontal dashed passing line via annotation plugin alternative — drawn via afterDraw
  }

  // Plugin to draw passing line
  const passingLinePlugin = {
    id: 'passingLine',
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart
      if (!chartArea) return
      const y = scales.y.getPixelForValue(passingMark)
      ctx.save()
      ctx.beginPath()
      ctx.setLineDash([6, 4])
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)'
      ctx.lineWidth = 1.5
      ctx.moveTo(chartArea.left, y)
      ctx.lineTo(chartArea.right, y)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(239, 68, 68, 0.8)'
      ctx.font = '11px sans-serif'
      ctx.fillText(`Pass (${passingMark})`, chartArea.right - 70, y - 4)
      ctx.restore()
    },
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <Bar data={data} options={options} plugins={[passingLinePlugin]} />
    </div>
  )
}
