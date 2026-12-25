"""From the project root, run python scripts/render-cv.py with ReportLab installed."""
import json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor
for name, weight in [('DM',400),('Bold',700)]:
    pdfmetrics.registerFont(TTFont(name,f'public/studio/dm-sans{weight}.ttf'))
cv=json.loads(Path('src/content/sections/cv.json').read_text())
pages=json.loads(Path('src/content/cv.json').read_text())
pdf=canvas.Canvas('public'+cv['document'],pagesize=(612,792),pageCompression=1)
pdf.setTitle('Fathima T. Doole, PhD'+' | Curriculum vitae')
pdf.setAuthor('Fathima T. Doole')
navy='#112b4c'
teal='#006877'
body='#203952'
dim='#445e73'

def write(x,y,text,font='DM',size=10,color=body,link=''):
    pdf.setFont(font,size)
    pdf.setFillColor(HexColor(color))
    pdf.drawString(x,y,text)
    if link:
        pdf.linkURL(link,(x,y-2,x+pdfmetrics.stringWidth(text,font,size),y+size),relative=0)
def rule(y):
    pdf.setStrokeColor(HexColor('#b7ced9'))
    pdf.setLineWidth(.65)
    pdf.line(42,y,570,y)
def content(page,start,size,gap,draw):
    y=start
    def wrap(text,font='DM',sz=size,color=body,indent=0,link=''):
        nonlocal y
        for line in simpleSplit(text,font,sz,528-indent):
            if draw:write(42+indent,y,line,font,sz,color,link)
            y-=sz*1.26
    for section in page['sections']:
        y-=gap*1.25
        if draw:
            rule(y)
            write(42,y-17,section['title'].upper(),'Bold',11,teal)
        y-=24
        for item in section['items']:
            y-=gap
            link=item['url']
            wrap(item['title'],'Bold',size+.55,teal if link else navy,link=link)
            if item['meta']:wrap(item['meta'],'DM',size-.45,dim)
            for text in item['lines']:
                y-=2
                multi=len(item['lines'])>1
                if draw and multi:write(43,y,'•','Bold',size,teal)
                wrap(text,indent=12 if multi else 0)
    return y
for n,page in enumerate(pages,1):
    pdf.setFillColor(HexColor(teal))
    pdf.rect(42,758,30,3,fill=1,stroke=0)
    write(80,756,'CURRICULUM VITAE    /    FATHIMA T. DOOLE, PhD','Bold',8.8,teal)
    write(483,756,'DECEMBER 2026','Bold',8.8,dim)
    write(42,721,'Fathima T. Doole, PhD' if n==1 else page['label'],'Bold',25 if n==1 else 21,navy)
    start=708
    if n==1:
        write(42,700,'Senior Scientist   /   Analytical development and biopharmaceutics   /   Kalamazoo, MI','Bold',11,teal)
        write(42,680,'fathimadoole.com','DM',10,body,'https://fathimadoole.com/')
        write(148,680,'Contact Fathima','DM',10,teal,'https://fathimadoole.com/contact/')
        write(252,680,'LinkedIn','DM',10,teal,cv['link'])
        write(316,680,'Google Scholar','DM',10,teal,'https://scholar.google.com/citations?user=9yJJ3XUAAAAJ')
        start=674
    size=10.7
    while content(page,start,size,6,False)<52:size-=.1
    assert size>=9.3
    gap=6
    while gap<14 and content(page,start,size,gap+.25,False)>52:gap+=.25
    print(n,round(size,2),gap,content(page,start,size,gap,True))
    rule(42)
    write(42,25,'fathimadoole.com/cv/','Bold',9,teal,'https://fathimadoole.com/cv/')
    write(527,25,f'{n:02}  /  {len(pages):02}','Bold',9,dim)
    pdf.showPage()
pdf.save()
