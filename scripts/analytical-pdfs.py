"""Run from repo root with ReportLab, DejaVu Sans and Poppler installed."""
import json, math, subprocess, tempfile
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
base=Path('public/guides')
base.mkdir(exist_ok=True)
hub=json.loads(Path('src/guides/analytical.json').read_text())
for key,name in [('body','DejaVuSans'),('bold','DejaVuSans-Bold')]:
 pdfmetrics.registerFont(TTFont(key,'/usr/share/fonts/truetype/dejavu/'+name+'.ttf'))
pdfmetrics.registerFont(TTFont('title','public/studio/dm-sans700.ttf'))
ink='#0C2542';blue='#24476A';teal='#006E75';purple='#6247A3';light='#E6F6F6';gray='#EFF3F9';rule='#C4D6E5';white='#FFFFFF'
def box(x,y,w,h,c,r=0):
 cv.setFillColor(HexColor(c)); cv.roundRect(x,y,w,h,r,fill=1,stroke=0)
def text(x,y,t,s=10,f='body',c=ink,align=0):
 cv.setFillColor(HexColor(c));cv.setFont(f,s)
 (cv.drawString,cv.drawCentredString,cv.drawRightString)[align](x,y,t)
def line(x,y,X,Y,c=rule,w=1):
 cv.setStrokeColor(HexColor(c));cv.setLineWidth(w);cv.line(x,y,X,Y)
def point(x,y,c,r=4):
 cv.setFillColor(HexColor(c));cv.circle(x,y,r,stroke=0,fill=1)
def chart(i):
 box(0,0,516,155,white)
 def label(x,y,t,c=ink):text(x,y,t,11,'bold',c,1)
 if i==0:
  for j,(gap,width) in enumerate([(.4,.2),(.6,.4)]):
   x=19+252*j
   line(x,34,x+222,34)
   label(x+111,133,['Run A   /   Rs = 2.00','Run B   /   Rs = 1.50'][j])
   for pos,c in [(5,teal),(5+gap,purple)]:
    for n in range(221):
     y=34+81*math.exp(-.5*((4.6+n/155-pos)/(width/4))**2)
     if n:line(x+n-1,prev,x+n,y,c,1.9)
     prev=y
    label(x+155*(pos-4.6),14,'%.1f'%pos,c)
  text(255,14,'min',10,'body',blue,1)
 elif i in [1,3]:
  labels=['Uncorrected','Corrected','Reference'] if i==1 else ['Neat solvent','Final extract','Before extraction']
  for j,v in enumerate(([97,99,100] if i==1 else [100,95,80])):
   y=112-43*j
   text(12,y+1,labels[j],11,'bold')
   box(146,y-2,303,15,gray,3);box(146,y-2,3.03*v,15,[teal,purple,blue][j],3)
   label(481,y+1,str(v)+'%')
 elif i==2:
  X=lambda v:258+v*157
  box(X(-1),43,314,75,light)
  for a in [-1,1]:line(X(a),43,X(a),118,teal,1.4)
  for a in [-1.5,-1,0,1,1.5]: label(X(a),26,str(a))
  line(X(-1.165),75,X(-.635),75,purple,3);point(X(-.9),75,purple,5)
  for a in [-1.165,-.635]:
   line(X(a),66,X(a),84,purple,2);label(X(a),92,str(a),purple)
  label(258,133,'Mean difference and 90% interval (percentage points)')
  label(319,74,'Equivalence region',teal)
 elif i==4:
  Y=lambda v:37+(v-1.4)*106
  for v in [1.4,1.6,2,2.2]:
   label(40,Y(v)-4,'%.1f'%v);line(70,Y(v),418,Y(v))
  cv.setDash(5,3);line(70,Y(1.6),418,Y(1.6),blue);cv.setDash()
  for v,c,t in [(2.2,teal,'28 °C'),(1.4,purple,'32 °C')]:
   line(98,Y(2),391,Y(v),c,2.6);point(98,Y(2),c);point(391,Y(v),c);label(462,Y(v)-4,t,c)
  label(40,139,'Rs');label(98,12,'38%');label(391,12,'42%');label(243,12,'Organic solvent')
 else:
  Y=lambda v:65+v*12
  box(62,Y(-2),436,48,light);line(62,65,498,65,teal)
  for v in [-2,0,2,5]:label(31,Y(v)-3,str(v)+'%')
  for j,(x,v) in enumerate([(130,5),(280,0),(430,0)]):
   point(x,Y(v),purple,5);label(x,16,['8 µg/mL','10 µg/mL','12 µg/mL'][j])
  label(362,121,'Mean bias   /   shaded band ±2%',teal)
def para(s,size=10.5,color=ink,gap=10,font='body',width=516,x=48):
 global y
 for l in simpleSplit(s,font,size,width):
  y-=size*1.38;text(x,y,l,size,font,color)
 y-=gap
def head(n,title,kicker):
 global y
 box(0,725,612,67,ink);box(0,722,612,3,teal)
 text(48,753,'Fathima Doole, PhD',16,'title',white)
 text(564,753,'ANALYTICAL DEVELOPMENT     /     %02d    +    %d'%(i+1,n),9,'bold','#AEEAEC',2)
 text(48,693,kicker.upper(),9,'bold',teal)
 y=686;para(title,22,ink,13,'title')
def finish(n):
 print(i+1,n,round(y-53))
 assert y>=53,(i,n,y)
 line(48,49,564,49)
 text(48,29,'FATHIMADOOLE.COM    /    '+a['topic'].upper(),8,'bold',blue)
 text(564,29,str(n)+'   /   4',9,'bold',teal,2)
 cv.linkURL(url,(45,15,453,45));cv.showPage()
def section(t,b):
 para(t,13,teal,2,'title');para(b,11.0,ink,13)
def band(t,b):
 global y
 lines=simpleSplit(b,'body',10,482);height=len(lines)*14+42
 box(48,y-height,516,height,light,7)
 text(64,y-19,t,11,'bold',teal)
 for j,l in enumerate(lines):text(64,y-36-j*14,l,10,'body')
 y-=height+9
for i,a in enumerate(hub['articles']):
 slug=a['slug'];url='https://fathimadoole.com/research/pharmaceutical-analytical-development/'+slug+'/'
 with tempfile.TemporaryDirectory() as tmp:
  f=tmp+'/chart.pdf';cv=Canvas(f,pagesize=(516,155));chart(i);cv.save()
  subprocess.run(['pdftoppm','-scale-to','1290','-png','-singlefile',f,str(base/slug)],check=True)
 cv=Canvas(str(base/(slug+'.pdf')),pagesize=(612,792),invariant=1)
 cv.setTitle(a['title']);cv.setAuthor('Fathima Doole | Scientific guides')
 head(1,a['title'],'01   /   Theory and equations')
 para(a['lead'],11,blue,11)
 for t,b in a['sections']:section(t,b)
 for t,b in a['equations']:band(t,b)
 finish(1)
 head(2,'Worked example','02   /   '+a['topic'])
 para(a['case'],11);table=a['table'];w=516/len(table[0])
 for j,row in enumerate(table):
  box(48,y-22,516,22,ink if not j else gray if j%2 else '#F9FBFD')
  for k,v in enumerate(row):
   font='bold' if not j or not k else 'body'
   size=min(9.6,(w-8)/pdfmetrics.stringWidth(v,font,1))
   assert size>=8
   text(48+(k+.5)*w,y-15,v,size,font,ink if j else white,1)
  y-=22
 y-=12
 for j,(t,b) in enumerate(a['steps']):section(str(j+1)+'   '+t,b)
 band('Decision',a['decision'])
 finish(2)
 head(3,'How to investigate the result','03   /   '+a['topic'])
 cv.saveState();cv.translate(48,y-155);chart(i);cv.restoreState();y-=156
 para(a['caption'],9.8,blue,12)
 for t,b in a['investigation']:section(t,b)
 finish(3)
 head(4,'Practice and reference notes','04   /   '+a['topic'])
 para(a['challenge'][0],11,ink,10,'bold');band('Worked answer',a['challenge'][1])
 for t,b in a['faq']:
  para(t,10.7,teal,1,'bold');para(b,10.8,ink,10)
 para('Sources and further reading',13,ink,4,'title')
 for j in a['refs']:
  tt,u=hub['sources'][j];text(48,y-13,tt,9.4,'body',teal);cv.linkURL(u,(48,y-18,564,y));y-=18
 y-=10;para('Illustrative data and decision limits for education. Use the applicable approved procedure and protocol for regulated decisions. Select a source to open it, or use the footer to return to the guide.',9,blue,0)
 finish(4);cv.save()
