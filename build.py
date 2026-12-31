"""Builds index.html, the whole game in one file, from src/. Run: python3 build.py"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import re
e=open('src/engine.js').read().split('\n');c=open('src/cave.js').read().split('\n')
def pick(src,starts):
    out=[]
    for s in starts:
        i=next(k for k,l in enumerate(src) if l.startswith(s));out.append(src[i])
    return out
def block(src,start,end):
    i=next(k for k,l in enumerate(src) if l.startswith(start));j=next(k for k in range(i,len(src)) if src[k].startswith(end));return src[i:j+1]
lib=['/* ---------- drawing helpers and characters ---------- */','let g;']
lib+=pick(e,['let sd=','const el=','const bx=','const pa=','const ln=','const lg=','const rg=','const at=','function mk'])
lib+=block(e,'function man','}}')
lib+=block(e,'function hut',' if(o.sign)')
lib+=block(e,'function stall',' for(let i=0;i<7')
lib+=pick(c,['const chunk=','const gem=','const G=','const ore=','const eye='])
lib+=block(c,'const drill=','const drill=')
lib+=block(c,'const miner=',' if(o.lantern)')
lib+=block(c,'const grub=',' pa(')
lib+=pick(c,['const bat=','const cage=','const bell=','const cone='])
s='\n'.join(lib)
s=s.replace("bx(-10,-10,8,11,3,'#3b2a22');bx(2,-10,8,11,3,'#3b2a22');","{const l=k.leg||0;bx(-10-(l===1?4:0),-10-(l===2?4:0),8,11,3,'#3b2a22');bx(2+(l===1?5:0),-10-(l===1?3:0),8,11,3,'#3b2a22')}")
s=s.replace("st:'none',scarf","st:'none',leg:o.leg,scarf")
s=s.replace("const drill=(l=1)=>{","const BIT=[['#f4fafd','#8796a3'],['#fff0a0','#c98318'],['#c9f7ff','#1b7fc0'],['#ffd0c8','#c2263a'],['#ffd9f2','#8a2fa8']];\nconst drill=(n=0,m=BIT[0],bare,pt)=>{").replace("lg(0,-9,0,11,'#ffc23f','#d97e16')","lg(0,-9,0,11,...(pt||['#ffc23f','#d97e16']))").replace("lg(0,-12,0,14,'#f4fafd','#8796a3')","lg(0,-12,0,14,...m)").replace("ln('M24 -9L28 10M33 -6L36 7M42 -3L44 4','#56626d',2.6)};","g.save();g.beginPath();g.moveTo(17,-12);g.lineTo(56,1);g.lineTo(17,14);g.clip();for(let i=-1;i<5;i++)ln(`M${18+i*9+n*3} -14l4 28`,'#56626d',2.6);g.restore();if(bare)return;el(-8,13,5,5,'#efbd95');el(-14,-9,5,5,'#efbd95')};")
s=s.replace("g.save();g.globalCompositeOperation='screen';g.translate(x,y)","g.save();g.globalCompositeOperation='screen';g.translate(x,y)")
open('index.html','w').write(open('src/head.html').read()+s+'\n'+open('src/firebase.js').read()+open('src/online.js').read()+open('src/room.js').read()+open('src/finds.js').read()+open('src/rare.js').read()+open('src/silly.js').read()+open('src/arsenal.js').read()+open('src/looks.js').read()+open('src/daily.js').read()+open('src/game.js').read().replace('/*HOLLOW*/',open('src/hollow.js').read())+'</script>\n</body>\n</html>\n')
