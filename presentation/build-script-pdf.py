"""Build the printable five-presenter rehearsal booklet from the slide script."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / 'presentation/moodmix-talk.json').read_text(encoding='utf-8'))
OUT = ROOT / 'output/pdf/MoodMix-Presenter-Script.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
pdfmetrics.registerFont(TTFont('Arial', 'C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('Arial-Bold', 'C:/Windows/Fonts/arialbd.ttf'))
NAVY, TEAL, GRAY = '#102532', '#087F6D', '#536875'
styles = {
    'kicker': ParagraphStyle('kicker', fontName='Arial-Bold', fontSize=9, leading=13, textColor=colors.HexColor(TEAL), spaceAfter=12),
    'title': ParagraphStyle('title', fontName='Arial-Bold', fontSize=31, leading=36, textColor=colors.HexColor(NAVY), spaceAfter=16),
    'speaker': ParagraphStyle('speaker', fontName='Arial-Bold', fontSize=25, leading=31, textColor=colors.HexColor(NAVY), spaceAfter=10),
    'subtitle': ParagraphStyle('subtitle', fontName='Arial', fontSize=13, leading=19, textColor=colors.HexColor(GRAY), spaceAfter=18),
    'h': ParagraphStyle('h', fontName='Arial-Bold', fontSize=13, leading=17, textColor=colors.HexColor(NAVY), spaceBefore=12, spaceAfter=6),
    'body': ParagraphStyle('body', fontName='Arial', fontSize=11.5, leading=17, textColor=colors.HexColor(NAVY), spaceAfter=10),
    'small': ParagraphStyle('small', fontName='Arial', fontSize=9, leading=13, textColor=colors.HexColor(GRAY), spaceAfter=10),
}
def para(t, role='body'):
    return Paragraph(escape(t).replace('\n', '<br/>'), styles[role])
def clock(n):
    return f'{n // 60}:{n % 60:02d}'
def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#D3DDD9'))
    canvas.line(48, 42, A4[0] - 48, 42)
    canvas.setFont('Arial', 8)
    canvas.setFillColor(colors.HexColor(GRAY))
    canvas.drawString(48, 27, 'MoodMix AI  /  From Sound to Intent  /  Presenter script')
    canvas.drawRightString(A4[0] - 48, 27, str(doc.page))
    canvas.restoreState()

story = [Spacer(1, 32), para('PRESENTER EDITION', 'kicker'), para('MoodMix AI:\nFrom Sound to Intent', 'title'),
         para('A generative music agent grounded in real tracks', 'subtitle'),
         para('Nine-minute presentation', 'h'),
         para('12 slides. Approximately 1,200 spoken words. Rehearse at a clear pace with short pauses and handoffs. Each presenter has a dedicated section below.'), Spacer(1, 12)]
rows = [[para('Presenter', 'kicker'), para('Slides', 'kicker'), para('Time', 'kicker')]]
elapsed = 0
for speaker in DATA['speakers']:
    entries = [(i + 1, s) for i, s in enumerate(DATA['slides']) if s['speaker'] == speaker]
    seconds = sum(s['seconds'] for _, s in entries)
    rows.append([para(speaker, 'body'), para(', '.join(str(i) for i, _ in entries), 'body'), para(f'{clock(elapsed)} - {clock(elapsed + seconds)}', 'body')])
    elapsed += seconds
table = Table(rows, colWidths=[255, 100, 144], hAlign='LEFT')
table.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E4EEE7')), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                          ('LEFTPADDING', (0, 0), (-1, -1), 10), ('TOPPADDING', (0, 0), (-1, -1), 9),
                          ('BOTTOMPADDING', (0, 0), (-1, -1), 3), ('LINEBELOW', (0, 1), (-1, -1), .5, colors.HexColor('#D3DDD9'))]))
story += [table, Spacer(1, 22), para('Before presenting', 'h'),
          para('Open both apps beforehand. Keep a saved result ready instead of waiting for live generation during the nine-minute talk. Explain a fallback honestly if it occurs. The slide notes include the same script and source locations.'),
          para('The speaking sections assign presentation responsibilities. They do not imply who implemented each component.', 'small')]
elapsed = 0
for speaker in DATA['speakers']:
    story += [PageBreak(), para('SPEAKING SCRIPT', 'kicker'), para(speaker, 'speaker')]
    entries = [(i + 1, s) for i, s in enumerate(DATA['slides']) if s['speaker'] == speaker]
    seconds = sum(s['seconds'] for _, s in entries)
    story += [para(f'{clock(elapsed)} - {clock(elapsed + seconds)} total presentation time', 'subtitle')]
    for number, slide in entries:
        heading = f"Slide {number}  /  {clock(elapsed)} - {clock(elapsed + slide['seconds'])}\n{slide['title']}"
        story += [KeepTogether([para(heading, 'h'), para(slide['script'])])]
        elapsed += slide['seconds']
story += [PageBreak(), para('DISCUSSION PREPARATION', 'kicker'), para('Questions to expect', 'speaker')]
qa = [
    ('What makes this generative AI?', 'Gemini generates musical briefs, tool actions, playlist decisions and explanations. It revises an existing mix using conversational context. Signal extraction and mood classification are separate analysis tasks.'),
    ('Did you train the language model?', 'No. We integrate a pretrained model and build its grounding, prompts, structured contracts, tool orchestration, validators and interfaces.'),
    ('Is this RAG?', 'It is retrieval-grounded generation over structured catalog metadata. We do not claim a vector database or semantic embedding search.'),
    ('Does the system generate music audio?', 'No. It generates musical plans and playlist decisions using real track metadata. Catalog recordings are not hosted.'),
    ('What do the results establish?', 'The six paired development prompts establish observed validity, fallback, latency and variety. They do not establish listener preference. The final Studio trace is one integration trial after code changes.'),
    ('What goes to Gemini?', 'Submitted text, preferences, prior mix metadata and optional compact audio scores. Raw recordings stay local. The private key remains outside Git.'),
    ('What comes next?', 'Freeze new evaluation prompts, collect blinded human relevance and instruction-satisfaction ratings, and compare Studio separately with the original planners.')
]
for question, answer in qa:
    story += [KeepTogether([para(question, 'h'), para(answer, 'body')])]
story += [para('Evidence: github.com/Jerome397/moodmix-ai. Detailed sources appear in each slide’s native notes and in the Markdown script. Original planner measurements come from evaluation/results.json. Studio traces come from evaluation/studio-live-checks.json.', 'small')]
doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=48, leftMargin=48, topMargin=44, bottomMargin=56,
                        title='MoodMix AI: From Sound to Intent - Presenter Script', author=', '.join(DATA['speakers']))
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
