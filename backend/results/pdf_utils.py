# Purpose: Generate a formatted PDF report card using ReportLab

from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT


def generate_report_card(student, classroom, results):
    """
    Generate a PDF report card for a student in a given classroom.
    Returns a BytesIO buffer containing the PDF.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    story = []

    # ── Header ────────────────────────────────────────────────────────────────
    title_style = ParagraphStyle(
        'Title',
        parent=styles['Title'],
        fontSize=20,
        textColor=colors.HexColor('#1e3a5f'),
        alignment=TA_CENTER,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        'Subtitle',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor('#555555'),
        alignment=TA_CENTER,
        spaceAfter=2,
    )

    story.append(Paragraph("Student Management System", title_style))
    story.append(Paragraph("Academic Result Report Card", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#1e3a5f')))
    story.append(Spacer(1, 0.4 * cm))

    # ── Student Details ───────────────────────────────────────────────────────
    student_name = f"{student.first_name} {student.last_name}".strip() or student.username
    details_data = [
        ['Student Name:', student_name,       'Roll No.:',      student.username],
        ['Class:',        classroom.name,      'Semester:',      str(classroom.semester)],
        ['Department:',   classroom.department.name, 'Academic Year:', classroom.academic_year],
    ]
    details_table = Table(details_data, colWidths=[3.5 * cm, 6 * cm, 3.5 * cm, 4 * cm])
    details_table.setStyle(TableStyle([
        ('FONTNAME',  (0, 0), (-1, -1), 'Helvetica'),
        ('FONTSIZE',  (0, 0), (-1, -1), 10),
        ('FONTNAME',  (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME',  (2, 0), (2, -1), 'Helvetica-Bold'),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#1e3a5f')),
        ('TEXTCOLOR', (2, 0), (2, -1), colors.HexColor('#1e3a5f')),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(details_table)
    story.append(Spacer(1, 0.5 * cm))

    # ── Results Table ─────────────────────────────────────────────────────────
    header = ['Subject', 'Max Marks', 'Marks Obtained', 'Grade']
    table_data = [header]

    total_max = 0
    total_obtained = 0.0
    has_fail = False

    for r in results:
        table_data.append([
            r.subject.name,
            str(r.subject.max_marks),
            str(r.marks_obtained),
            r.grade,
        ])
        total_max += r.subject.max_marks
        total_obtained += float(r.marks_obtained)
        if r.grade == 'F':
            has_fail = True

    # Footer row
    table_data.append(['Total', str(total_max), f"{total_obtained:.2f}", '—'])

    col_widths = [8 * cm, 3 * cm, 4 * cm, 2.5 * cm]
    results_table = Table(table_data, colWidths=col_widths)

    # Grade color helper
    def grade_color(grade):
        if grade in ('O', 'A+'):  return colors.HexColor('#d1fae5')
        if grade in ('A', 'B+'): return colors.HexColor('#dbeafe')
        if grade in ('B', 'C'):  return colors.HexColor('#fef3c7')
        if grade == 'F':         return colors.HexColor('#fee2e2')
        return colors.white

    style_cmds = [
        # Header
        ('BACKGROUND',   (0, 0), (-1, 0), colors.HexColor('#1e3a5f')),
        ('TEXTCOLOR',    (0, 0), (-1, 0), colors.white),
        ('FONTNAME',     (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE',     (0, 0), (-1, 0), 11),
        ('ALIGN',        (0, 0), (-1, -1), 'CENTER'),
        ('ALIGN',        (0, 0), (0, -1), 'LEFT'),
        ('FONTNAME',     (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE',     (0, 1), (-1, -1), 10),
        ('ROWBACKGROUNDS', (0, 1), (-1, -2), [colors.white, colors.HexColor('#f8fafc')]),
        # Footer row
        ('BACKGROUND',   (0, -1), (-1, -1), colors.HexColor('#e2e8f0')),
        ('FONTNAME',     (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('GRID',         (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('TOPPADDING',   (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING',(0, 0), (-1, -1), 8),
    ]

    # Color grade cells
    for i, r in enumerate(results, start=1):
        bg = grade_color(r.grade)
        style_cmds.append(('BACKGROUND', (3, i), (3, i), bg))

    results_table.setStyle(TableStyle(style_cmds))
    story.append(results_table)
    story.append(Spacer(1, 0.5 * cm))

    # ── Summary ───────────────────────────────────────────────────────────────
    overall_pct = (total_obtained / total_max * 100) if total_max > 0 else 0
    result_text = 'FAIL' if has_fail else 'PASS'
    result_color = colors.HexColor('#dc2626') if has_fail else colors.HexColor('#16a34a')

    summary_style = ParagraphStyle('Summary', parent=styles['Normal'], fontSize=12, spaceAfter=4)
    story.append(Paragraph(
        f"<b>Overall Percentage:</b> {overall_pct:.2f}%",
        summary_style,
    ))
    result_style = ParagraphStyle(
        'Result', parent=styles['Normal'], fontSize=14,
        textColor=result_color, spaceAfter=8,
    )
    story.append(Paragraph(f"<b>Result: {result_text}</b>", result_style))

    # ── Grade Legend ──────────────────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#cbd5e1')))
    story.append(Spacer(1, 0.3 * cm))
    legend_style = ParagraphStyle('Legend', parent=styles['Normal'], fontSize=9, textColor=colors.HexColor('#6b7280'))
    story.append(Paragraph(
        "<b>Grade Legend:</b> O = 90%+ (Outstanding) | A+ = 80%+ | A = 70%+ | B+ = 60%+ | B = 50%+ | C = 40%+ | F = Below 40% (Fail)",
        legend_style,
    ))

    doc.build(story)
    buffer.seek(0)
    return buffer
