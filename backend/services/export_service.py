"""
Export Service — Generates professional PDF and DOCX documents from startup reports.
Uses ReportLab for PDF and python-docx for Word documents.
"""

import io
import re
from datetime import datetime

from utils.text_cleaner import strip_markdown
from utils.logger import get_logger

logger = get_logger(__name__)

# ─── PDF Colors & Styles ────────────────────────────────────────────────

# Brand-aligned color palette
COLOR_PRIMARY = (0.231, 0.510, 0.965)      # #3B82F6  — Blue
COLOR_SECONDARY = (0.545, 0.361, 0.965)    # #8B5CF6  — Violet
COLOR_DARK = (0.082, 0.098, 0.153)         # #151927  — Dark bg
COLOR_TEXT = (0.220, 0.235, 0.290)         # #383C4A  — Body text
COLOR_HEADING = (0.118, 0.133, 0.188)      # #1E2230  — Headings
COLOR_MUTED = (0.500, 0.520, 0.580)        # #808594  — Muted
COLOR_WHITE = (1, 1, 1)
COLOR_LIGHT_BG = (0.965, 0.969, 0.980)     # #F6F8FA  — Light bg


# ─── Section Mapping ─────────────────────────────────────────────────────

REPORT_SECTIONS = [
    ("executive_summary", "Executive Summary"),
    ("market_research", "Market Research"),
    ("product_plan", "Product Plan"),
    ("tech_architecture", "Tech Architecture"),
    ("marketing_plan", "Marketing Strategy"),
    ("finance_plan", "Financial Projections"),
    ("competitor_analysis", "Competitor Analysis"),
    ("legal_compliance", "Legal & Compliance"),
]


def _clean(text) -> str:
    """Clean and strip markdown from text content."""
    if not text:
        return "No data available for this section."
    return strip_markdown(str(text))


# ─── PDF Generation ───────────────────────────────────────────────────────

def generate_pdf(report_data: dict) -> io.BytesIO:
    """
    Generate a professional PDF report from structured startup report data.
    
    Uses ReportLab for PDF generation with styled headers, sections,
    score visualization, and proper page layout.
    
    Args:
        report_data: Dictionary containing all report sections
        
    Returns:
        BytesIO buffer containing the generated PDF
    """
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import inch, mm
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.colors import Color, HexColor
    from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
    from reportlab.platypus import (
        SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
        PageBreak, HRFlowable, KeepTogether
    )
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont

    buffer = io.BytesIO()
    
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        topMargin=30 * mm,
        bottomMargin=25 * mm,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        title="Startup Analysis Report",
        author="AGI Startup Builder",
    )

    # ─── Custom Styles ─────────────────────────────────────────────
    styles = getSampleStyleSheet()
    
    style_title = ParagraphStyle(
        'ReportTitle',
        parent=styles['Title'],
        fontSize=26,
        leading=32,
        textColor=HexColor('#1E2230'),
        spaceAfter=6,
        alignment=TA_LEFT,
    )

    style_subtitle = ParagraphStyle(
        'ReportSubtitle',
        parent=styles['Normal'],
        fontSize=11,
        leading=16,
        textColor=HexColor('#808594'),
        spaceAfter=20,
    )

    style_section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading1'],
        fontSize=16,
        leading=22,
        textColor=HexColor('#3B82F6'),
        spaceBefore=20,
        spaceAfter=10,
        borderColor=HexColor('#3B82F6'),
        borderWidth=0,
        borderPadding=0,
    )

    style_body = ParagraphStyle(
        'ReportBody',
        parent=styles['Normal'],
        fontSize=10,
        leading=15,
        textColor=HexColor('#383C4A'),
        spaceAfter=6,
        alignment=TA_LEFT,
    )

    style_score_label = ParagraphStyle(
        'ScoreLabel',
        parent=styles['Normal'],
        fontSize=11,
        textColor=HexColor('#808594'),
        alignment=TA_CENTER,
    )

    style_score_value = ParagraphStyle(
        'ScoreValue',
        parent=styles['Normal'],
        fontSize=36,
        leading=42,
        textColor=HexColor('#3B82F6'),
        alignment=TA_CENTER,
        fontName='Helvetica-Bold',
    )

    style_meta_label = ParagraphStyle(
        'MetaLabel',
        parent=styles['Normal'],
        fontSize=8,
        textColor=HexColor('#808594'),
    )

    style_meta_value = ParagraphStyle(
        'MetaValue',
        parent=styles['Normal'],
        fontSize=10,
        textColor=HexColor('#1E2230'),
        fontName='Helvetica-Bold',
    )

    # ─── Build Story ───────────────────────────────────────────────
    story = []
    
    # === TITLE PAGE ===
    story.append(Spacer(1, 40 * mm))
    
    # Decorative line
    story.append(HRFlowable(
        width="100%", thickness=3,
        color=HexColor('#3B82F6'), spaceAfter=15,
    ))
    
    story.append(Paragraph("Startup Analysis Report", style_title))
    
    idea_text = str(report_data.get("idea", "Startup Idea"))[:200]
    story.append(Paragraph(idea_text, style_subtitle))

    story.append(Spacer(1, 10 * mm))

    # Meta info table
    market = str(report_data.get("market", "N/A"))
    budget = str(report_data.get("budget", "N/A"))
    country = str(report_data.get("country", "Global"))
    score = report_data.get("score", 0)
    generated_at = datetime.utcnow().strftime("%B %d, %Y")

    meta_data = [
        [
            Paragraph("MARKET", style_meta_label),
            Paragraph("BUDGET", style_meta_label),
            Paragraph("COUNTRY", style_meta_label),
            Paragraph("GENERATED", style_meta_label),
        ],
        [
            Paragraph(market, style_meta_value),
            Paragraph(f"${budget}" if not budget.startswith('$') else budget, style_meta_value),
            Paragraph(country, style_meta_value),
            Paragraph(generated_at, style_meta_value),
        ],
    ]

    meta_table = Table(meta_data, colWidths=[42 * mm, 42 * mm, 38 * mm, 42 * mm])
    meta_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(meta_table)

    story.append(Spacer(1, 15 * mm))

    # Score box
    score_val = float(score) if score else 0
    score_color = '#10B981' if score_val >= 75 else '#F59E0B' if score_val >= 50 else '#EF4444'
    
    score_style_dynamic = ParagraphStyle(
        'ScoreValueDynamic',
        parent=style_score_value,
        textColor=HexColor(score_color),
    )

    score_data = [
        [Paragraph("VIABILITY SCORE", style_score_label)],
        [Paragraph(f"{int(score_val)}/100", score_style_dynamic)],
    ]
    score_table = Table(score_data, colWidths=[80 * mm])
    score_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('BOX', (0, 0), (-1, -1), 1, HexColor('#E5E7EB')),
        ('BACKGROUND', (0, 0), (-1, -1), HexColor('#F9FAFB')),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('ROUNDEDCORNERS', [8, 8, 8, 8]),
    ]))
    
    # Center the score table
    wrapper = Table([[score_table]], colWidths=[170 * mm])
    wrapper.setStyle(TableStyle([('ALIGN', (0, 0), (0, 0), 'CENTER')]))
    story.append(wrapper)

    # Score breakdown
    score_breakdown = report_data.get("score_breakdown", {})
    if score_breakdown and isinstance(score_breakdown, dict):
        story.append(Spacer(1, 10 * mm))
        story.append(Paragraph("Score Breakdown", ParagraphStyle(
            'BreakdownTitle', parent=styles['Heading3'],
            fontSize=12, textColor=HexColor('#1E2230'), alignment=TA_CENTER,
        )))
        story.append(Spacer(1, 4 * mm))
        
        breakdown_data = [
            [
                Paragraph("Category", ParagraphStyle('BDH', parent=style_meta_label, fontName='Helvetica-Bold', fontSize=9)),
                Paragraph("Score", ParagraphStyle('BDH2', parent=style_meta_label, fontName='Helvetica-Bold', fontSize=9)),
            ]
        ]
        for key, val in score_breakdown.items():
            label = str(key).replace('_', ' ').title()
            v = int(float(val)) if val else 0
            breakdown_data.append([
                Paragraph(label, style_body),
                Paragraph(f"{v}%", ParagraphStyle('BDVal', parent=style_body, fontName='Helvetica-Bold')),
            ])
        
        bd_table = Table(breakdown_data, colWidths=[100 * mm, 40 * mm])
        bd_table.setStyle(TableStyle([
            ('ALIGN', (1, 0), (1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#E5E7EB')),
            ('BACKGROUND', (0, 0), (-1, 0), HexColor('#F3F4F6')),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ]))
        
        wrapper2 = Table([[bd_table]], colWidths=[170 * mm])
        wrapper2.setStyle(TableStyle([('ALIGN', (0, 0), (0, 0), 'CENTER')]))
        story.append(wrapper2)

    story.append(PageBreak())

    # === CONTENT SECTIONS ===
    for sect_key, sect_title in REPORT_SECTIONS:
        content = _clean(report_data.get(sect_key, ""))
        if content == "No data available for this section." and sect_key == "competitor_analysis":
            continue  # Skip empty optional sections
        
        # Section heading with decorative line
        story.append(HRFlowable(
            width="100%", thickness=1.5,
            color=HexColor('#3B82F6'), spaceAfter=4,
        ))
        story.append(Paragraph(sect_title, style_section_heading))
        story.append(Spacer(1, 3 * mm))

        # Process content — split into paragraphs
        paragraphs = content.split('\n')
        for para in paragraphs:
            p = para.strip()
            if not p:
                story.append(Spacer(1, 2 * mm))
                continue
            
            # Detect section sub-headings (ALL UPPERCASE lines)
            if p.isupper() and len(p) > 3 and len(p) < 80:
                story.append(Spacer(1, 4 * mm))
                story.append(Paragraph(p, ParagraphStyle(
                    'SubHeading', parent=styles['Heading3'],
                    fontSize=12, leading=16,
                    textColor=HexColor('#1E2230'),
                    spaceBefore=6, spaceAfter=4,
                )))
                continue
            
            # Detect lines that look like sub-headings (Title Case ending with no period)
            if (len(p) > 3 and len(p) < 80 and 
                not p.endswith('.') and not p.startswith('-') and 
                not p[0].isdigit() and
                p[0].isupper() and
                p.replace(' ', '').replace('(', '').replace(')', '').replace('-', '').replace('/', '').replace('&', '').isalpha()):
                story.append(Spacer(1, 3 * mm))
                story.append(Paragraph(p, ParagraphStyle(
                    'SubHeading2', parent=styles['Heading4'],
                    fontSize=11, leading=15,
                    textColor=HexColor('#4B5563'),
                    spaceBefore=4, spaceAfter=3,
                )))
                continue
            
            # Escape XML-sensitive characters for ReportLab
            p_safe = p.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            
            # Bullet points
            if p_safe.startswith('- '):
                bullet_text = p_safe[2:]
                story.append(Paragraph(
                    f"•  {bullet_text}",
                    ParagraphStyle('Bullet', parent=style_body, leftIndent=12, firstLineIndent=-12)
                ))
            elif re.match(r'^\d+\.\s', p_safe):
                story.append(Paragraph(
                    p_safe,
                    ParagraphStyle('NumberedItem', parent=style_body, leftIndent=12, firstLineIndent=-12)
                ))
            else:
                story.append(Paragraph(p_safe, style_body))

        story.append(Spacer(1, 6 * mm))

    # ─── Footer function ─────────────────────────────────────────────
    def add_page_number(canvas, doc):
        canvas.saveState()
        # Footer line
        canvas.setStrokeColor(HexColor('#E5E7EB'))
        canvas.setLineWidth(0.5)
        canvas.line(20 * mm, 18 * mm, A4[0] - 20 * mm, 18 * mm)
        # Page number
        canvas.setFont('Helvetica', 8)
        canvas.setFillColor(HexColor('#808594'))
        canvas.drawRightString(
            A4[0] - 20 * mm, 12 * mm,
            f"Page {doc.page}"
        )
        # Branding
        canvas.drawString(
            20 * mm, 12 * mm,
            "AGI Startup Builder — Confidential"
        )
        canvas.restoreState()

    # Build PDF
    doc.build(story, onFirstPage=add_page_number, onLaterPages=add_page_number)
    buffer.seek(0)
    
    logger.info(f"PDF generated: {buffer.getbuffer().nbytes} bytes")
    return buffer


# ─── DOCX Generation ──────────────────────────────────────────────────────

def generate_docx(report_data: dict) -> io.BytesIO:
    """
    Generate a professional DOCX report from structured startup report data.
    
    Uses python-docx for Word document generation with styled headings,
    sections, score table, and professional formatting.
    
    Args:
        report_data: Dictionary containing all report sections
        
    Returns:
        BytesIO buffer containing the generated DOCX
    """
    from docx import Document
    from docx.shared import Inches, Pt, Cm, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.enum.table import WD_TABLE_ALIGNMENT
    from docx.oxml.ns import qn

    doc = Document()
    
    # ─── Document-level styling ──────────────────────────────────────
    style = doc.styles['Normal']
    font = style.font
    font.name = 'Calibri'
    font.size = Pt(11)
    font.color.rgb = RGBColor(0x38, 0x3C, 0x4A)
    
    paragraph_format = style.paragraph_format
    paragraph_format.space_after = Pt(6)
    paragraph_format.line_spacing = 1.15

    # Customize heading styles
    for level in range(1, 4):
        heading_style = doc.styles[f'Heading {level}']
        heading_style.font.color.rgb = RGBColor(0x3B, 0x82, 0xF6)
        heading_style.font.name = 'Calibri'
        if level == 1:
            heading_style.font.size = Pt(20)
            heading_style.paragraph_format.space_before = Pt(24)
            heading_style.paragraph_format.space_after = Pt(12)
        elif level == 2:
            heading_style.font.size = Pt(14)
            heading_style.font.color.rgb = RGBColor(0x1E, 0x22, 0x30)
            heading_style.paragraph_format.space_before = Pt(18)
            heading_style.paragraph_format.space_after = Pt(8)
        else:
            heading_style.font.size = Pt(12)
            heading_style.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)
            heading_style.paragraph_format.space_before = Pt(12)
            heading_style.paragraph_format.space_after = Pt(6)

    # ─── Title Page ──────────────────────────────────────────────────
    # Add some spacing at top
    for _ in range(4):
        doc.add_paragraph()

    # Title
    title_para = doc.add_paragraph()
    title_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
    title_run = title_para.add_run("Startup Analysis Report")
    title_run.font.size = Pt(28)
    title_run.font.color.rgb = RGBColor(0x1E, 0x22, 0x30)
    title_run.font.bold = True
    title_run.font.name = 'Calibri'

    # Divider line
    divider = doc.add_paragraph()
    divider_run = divider.add_run("_" * 70)
    divider_run.font.color.rgb = RGBColor(0x3B, 0x82, 0xF6)
    divider_run.font.size = Pt(8)

    # Idea description
    idea = str(report_data.get("idea", ""))[:300]
    if idea:
        idea_para = doc.add_paragraph()
        idea_run = idea_para.add_run(idea)
        idea_run.font.size = Pt(12)
        idea_run.font.color.rgb = RGBColor(0x80, 0x85, 0x94)
        idea_run.font.italic = True

    doc.add_paragraph()

    # Meta information
    market = str(report_data.get("market", "N/A"))
    budget = str(report_data.get("budget", "N/A"))
    country = str(report_data.get("country", "Global"))
    score = report_data.get("score", 0)
    generated_at = datetime.utcnow().strftime("%B %d, %Y")

    meta_table = doc.add_table(rows=2, cols=4)
    meta_table.alignment = WD_TABLE_ALIGNMENT.LEFT
    
    headers = ["Market", "Budget", "Country", "Generated"]
    values = [market, f"${budget}" if not str(budget).startswith('$') else budget, country, generated_at]
    
    for i, (h, v) in enumerate(zip(headers, values)):
        cell = meta_table.rows[0].cells[i]
        p = cell.paragraphs[0]
        run = p.add_run(h.upper())
        run.font.size = Pt(8)
        run.font.color.rgb = RGBColor(0x80, 0x85, 0x94)
        run.font.bold = True
        
        cell2 = meta_table.rows[1].cells[i]
        p2 = cell2.paragraphs[0]
        run2 = p2.add_run(v)
        run2.font.size = Pt(11)
        run2.font.color.rgb = RGBColor(0x1E, 0x22, 0x30)
        run2.font.bold = True

    doc.add_paragraph()

    # Score
    score_val = float(score) if score else 0
    score_para = doc.add_paragraph()
    score_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    label_run = score_para.add_run("VIABILITY SCORE\n")
    label_run.font.size = Pt(10)
    label_run.font.color.rgb = RGBColor(0x80, 0x85, 0x94)
    
    score_run = score_para.add_run(f"{int(score_val)}/100")
    score_run.font.size = Pt(32)
    score_run.font.bold = True
    if score_val >= 75:
        score_run.font.color.rgb = RGBColor(0x10, 0xB9, 0x81)
    elif score_val >= 50:
        score_run.font.color.rgb = RGBColor(0xF5, 0x9E, 0x0B)
    else:
        score_run.font.color.rgb = RGBColor(0xEF, 0x44, 0x44)

    # Score breakdown table
    score_breakdown = report_data.get("score_breakdown", {})
    if score_breakdown and isinstance(score_breakdown, dict):
        doc.add_paragraph()
        bd_heading = doc.add_paragraph()
        bd_heading.alignment = WD_ALIGN_PARAGRAPH.CENTER
        bd_run = bd_heading.add_run("Score Breakdown")
        bd_run.font.size = Pt(12)
        bd_run.font.bold = True
        bd_run.font.color.rgb = RGBColor(0x1E, 0x22, 0x30)

        bd_table = doc.add_table(rows=1, cols=2)
        bd_table.alignment = WD_TABLE_ALIGNMENT.CENTER
        
        # Header row
        hdr = bd_table.rows[0]
        hdr.cells[0].paragraphs[0].add_run("Category").bold = True
        hdr.cells[1].paragraphs[0].add_run("Score").bold = True
        
        for key, val in score_breakdown.items():
            row = bd_table.add_row()
            row.cells[0].text = str(key).replace('_', ' ').title()
            row.cells[1].text = f"{int(float(val))}%"
            row.cells[1].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

        # Basic table styling
        for row in bd_table.rows:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    paragraph.paragraph_format.space_after = Pt(2)
                    paragraph.paragraph_format.space_before = Pt(2)

    # Page break before content
    doc.add_page_break()

    # ─── Content Sections ────────────────────────────────────────────
    for sect_key, sect_title in REPORT_SECTIONS:
        content = _clean(report_data.get(sect_key, ""))
        if content == "No data available for this section." and sect_key == "competitor_analysis":
            continue

        # Section heading
        doc.add_heading(sect_title, level=1)

        # Process content line by line
        lines = content.split('\n')
        for line in lines:
            l = line.strip()
            if not l:
                continue

            # ALL UPPERCASE = sub-heading
            if l.isupper() and len(l) > 3 and len(l) < 80:
                doc.add_heading(l.title(), level=2)
                continue

            # Bullet point
            if l.startswith('- '):
                bullet_para = doc.add_paragraph(l[2:], style='List Bullet')
                continue

            # Numbered list
            if re.match(r'^\d+\.\s', l):
                num_para = doc.add_paragraph(l, style='List Number')
                continue

            # Regular paragraph
            doc.add_paragraph(l)

    # ─── Footer ──────────────────────────────────────────────────────
    doc.add_paragraph()
    footer_para = doc.add_paragraph()
    footer_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer_run = footer_para.add_run(f"Generated by AGI Startup Builder — {generated_at} — Confidential")
    footer_run.font.size = Pt(8)
    footer_run.font.color.rgb = RGBColor(0x80, 0x85, 0x94)
    footer_run.font.italic = True

    # Save to buffer
    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    
    logger.info(f"DOCX generated: {buffer.getbuffer().nbytes} bytes")
    return buffer
