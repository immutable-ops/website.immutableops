"""Rebuild after node src/build.mjs, from the repository root."""
import json
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit

services = json.loads(Path("services.json").read_text())["services"]
pdf = Canvas("immutableops-profile.pdf", pagesize=A4, invariant=True)
pdf.setTitle("ImmutableOps | Company profile")
pdf.setAuthor("ImmutableOps")
width, height = A4
red, black, grey = "#C70438", "#141418", "#404049"

def line(x, y, text, size=11, color=black, bold=False, link=None):
    font = "Helvetica-Bold" if bold else "Helvetica"
    pdf.setFillColor(color)
    pdf.setFont(font, size)
    pdf.drawString(x, height-y, text)
    if link:
        pdf.linkURL(link,(x,height-y-3,x+pdf.stringWidth(text,font,size),height-y+size))

def paragraph(y, text, x=42, span=505, size=11):
    for row in simpleSplit(text,"Helvetica",size,span):
        line(x,y,row,size,grey)
        y+=size+4
    return y

for n, (title, intro) in enumerate([
    ("Engineering for critical systems", "ImmutableOps is a technology consultancy based in Nairobi, Kenya. We help teams run critical systems, deploy fraud management platforms and plan AI adoption."),
    ("Specialist consulting", "Bring a specific decision to a focused review, workshop or delivery engagement. We agree on the scope, evidence and handover with your team before work begins.")
]):
    pdf.drawImage("assets/brand/immutableops.png",42,height-65,width=180,height=23,mask="auto")
    line(420,56,"COMPANY PROFILE     0"+str(n+1),10,red,True)
    line(42,122,title,30,black,True)
    paragraph(152,intro,size=12)
    for i,s in enumerate(services[n*6:n*6+6]):
        y=222+i*79
        pdf.setStrokeColor("#dedee5")
        pdf.line(42,height-y+20,552,height-y+20)
        line(42,y,str(n*6+i+1).zfill(2),12,red,True)
        line(76,y,s["name"],14,black,True,s["url"])
        end=paragraph(y+18,s["summary"] if n==0 else s["deliverables"],76,470)
        assert end <= y+59
    pdf.setFillColor(black)
    pdf.rect(0,0,width,135,fill=1,stroke=0)
    line(42,749,"Start a conversation",20,"#ffffff",True,"https://immutableops.io/consultation")
    line(42,780,"info@immutableops.io",13,"#ffffff",False,"mailto:info@immutableops.io")
    line(232,780,"immutableops.io",13,"#ffffff",False,"https://immutableops.io/")
    line(420,780,"Nairobi, Kenya",13,"#ffffff")
    pdf.showPage()
pdf.save()
