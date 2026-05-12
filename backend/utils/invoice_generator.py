"""
invoice_generator.py — PDF invoice generation using ReportLab.
"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.enums import TA_RIGHT, TA_CENTER, TA_LEFT
from datetime import datetime
import io


# Brand colors
NAVY = colors.HexColor("#0f172a")
TERRACOTTA = colors.HexColor("#c97b5a")
SLATE = colors.HexColor("#475569")
LIGHT_SLATE = colors.HexColor("#f1f5f9")
WHITE = colors.white


def generate_invoice_pdf(invoice) -> bytes:
    """Generate a PDF invoice for the given Invoice ORM object."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20*mm,
        leftMargin=20*mm,
        topMargin=20*mm,
        bottomMargin=20*mm,
    )

    styles = getSampleStyleSheet()
    story = []

    # ─── Header ──────────────────────────────────────────────────────────────────
    header_style = ParagraphStyle(
        "Header", fontSize=28, textColor=NAVY,
        spaceAfter=2*mm, fontName="Helvetica-Bold"
    )
    sub_style = ParagraphStyle(
        "Sub", fontSize=10, textColor=SLATE, spaceAfter=1*mm
    )
    right_style = ParagraphStyle(
        "Right", fontSize=10, alignment=TA_RIGHT, textColor=SLATE
    )

    # Two-column header: Hotel name left, invoice info right
    header_data = [
        [
            Paragraph("<b>TerraSuite</b>", header_style),
            Paragraph(f"<b>INVOICE</b>", ParagraphStyle(
                "InvTitle", fontSize=22, alignment=TA_RIGHT,
                textColor=TERRACOTTA, fontName="Helvetica-Bold"
            )),
        ],
        [
            Paragraph("Luxury Hotel & Residences<br/>123 Grand Avenue, City<br/>contact@terrasuite.hotel", sub_style),
            Paragraph(
                f"Invoice No: <b>{invoice.invoice_number}</b><br/>"
                f"Date: {invoice.issued_at.strftime('%d %b %Y')}<br/>"
                + (f"Status: <font color='green'><b>PAID</b></font>" if invoice.paid else f"Status: <font color='red'><b>UNPAID</b></font>"),
                right_style
            ),
        ]
    ]
    header_table = Table(header_data, colWidths=[95*mm, 75*mm])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=2, color=TERRACOTTA, spaceAfter=5*mm))

    # ─── Reservation Info ────────────────────────────────────────────────────────
    res = invoice.reservation
    guest = res.guest if res else None
    room = res.room if res else None

    info_style = ParagraphStyle("Info", fontSize=10, textColor=NAVY, spaceAfter=1*mm)
    label_style = ParagraphStyle("Label", fontSize=9, textColor=SLATE, spaceAfter=1*mm)

    if res and guest and room:
        bill_data = [
            [
                Paragraph("<b>Bill To:</b>", label_style),
                Paragraph("<b>Stay Details:</b>", label_style),
            ],
            [
                Paragraph(
                    f"<b>{guest.full_name}</b><br/>"
                    f"{guest.email or ''}<br/>"
                    f"{guest.phone or ''}",
                    info_style
                ),
                Paragraph(
                    f"Room: <b>{room.number}</b> ({room.room_type})<br/>"
                    f"Check-in: <b>{res.check_in.strftime('%d %b %Y')}</b><br/>"
                    f"Check-out: <b>{res.check_out.strftime('%d %b %Y')}</b><br/>"
                    f"Nights: <b>{max((res.check_out - res.check_in).days, 1)}</b>",
                    info_style
                ),
            ]
        ]
        bill_table = Table(bill_data, colWidths=[85*mm, 85*mm])
        bill_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), LIGHT_SLATE),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(bill_table)
        story.append(Spacer(1, 5*mm))

    # ─── Line Items ──────────────────────────────────────────────────────────────
    nights = max((res.check_out - res.check_in).days, 1) if res else 1
    rate = room.rate_per_night if room else 0

    items_data = [
        [
            Paragraph("<b>Description</b>", ParagraphStyle("th", fontSize=9, textColor=WHITE, fontName="Helvetica-Bold")),
            Paragraph("<b>Qty</b>", ParagraphStyle("th2", fontSize=9, textColor=WHITE, fontName="Helvetica-Bold", alignment=TA_CENTER)),
            Paragraph("<b>Unit Rate</b>", ParagraphStyle("th3", fontSize=9, textColor=WHITE, fontName="Helvetica-Bold", alignment=TA_RIGHT)),
            Paragraph("<b>Amount</b>", ParagraphStyle("th4", fontSize=9, textColor=WHITE, fontName="Helvetica-Bold", alignment=TA_RIGHT)),
        ],
        [
            f"Room {room.number if room else 'N/A'} — {room.room_type if room else ''} accommodation",
            str(nights),
            f"₹{rate:,.2f}",
            f"₹{rate * nights:,.2f}",
        ],
    ]

    if invoice.discount > 0:
        items_data.append(["Discount", "", "", f"- ₹{invoice.discount:,.2f}"])

    items_data.extend([
        ["", "", "Subtotal", f"₹{invoice.subtotal:,.2f}"],
        ["", "", f"GST ({int(invoice.tax_rate * 100)}%)", f"₹{invoice.tax_amount:,.2f}"],
        ["", "", Paragraph("<b>TOTAL</b>", ParagraphStyle("total", fontSize=11, fontName="Helvetica-Bold", alignment=TA_RIGHT)), Paragraph(f"<b>₹{invoice.total:,.2f}</b>", ParagraphStyle("totalamt", fontSize=11, fontName="Helvetica-Bold", alignment=TA_RIGHT))],
    ])

    col_widths = [90*mm, 18*mm, 32*mm, 30*mm]
    items_table = Table(items_data, colWidths=col_widths)
    items_table.setStyle(TableStyle([
        # Header row
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 9),
        ("TOPPADDING", (0, 0), (-1, 0), 6),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 6),
        # Data rows
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("TOPPADDING", (0, 1), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 4),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        # Subtotal / Tax / Total rows
        ("LINEABOVE", (2, -3), (-1, -3), 0.5, SLATE),
        ("LINEABOVE", (2, -1), (-1, -1), 1.5, NAVY),
        ("BACKGROUND", (2, -1), (-1, -1), LIGHT_SLATE),
        # Alternating rows
        ("ROWBACKGROUNDS", (0, 1), (-1, -4), [WHITE, LIGHT_SLATE]),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#e2e8f0")),
    ]))
    story.append(items_table)
    story.append(Spacer(1, 8*mm))

    # ─── Payment Info ────────────────────────────────────────────────────────────
    if invoice.payment_method:
        story.append(Paragraph(f"Payment Method: <b>{invoice.payment_method}</b>", sub_style))
    if invoice.notes:
        story.append(Paragraph(f"Notes: {invoice.notes}", sub_style))

    story.append(Spacer(1, 10*mm))
    story.append(HRFlowable(width="100%", thickness=0.5, color=SLATE))
    story.append(Spacer(1, 3*mm))
    story.append(Paragraph(
        "Thank you for choosing TerraSuite. We look forward to welcoming you again.",
        ParagraphStyle("footer", fontSize=9, textColor=SLATE, alignment=TA_CENTER)
    ))

    doc.build(story)
    return buffer.getvalue()
