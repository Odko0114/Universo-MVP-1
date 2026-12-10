import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
genre=sys.argv[1]; TOTF=int(sys.argv[2]); CUTF=int(sys.argv[3]); PAYF=int(sys.argv[4]); ENDF=int(sys.argv[5]); outp=sys.argv[6]
SR=48000; TOT=TOTF/30; N=int(TOT*SR); out=np.zeros(N); rng=np.random.default_rng(3)
def lp(x,fc): return sosfilt(butter(2,fc,'low',fs=SR,output='sos'),x)
def hp(x,fc): return sosfilt(butter(2,fc,'high',fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def add(w,st):
    s=int(st*SR); n=min(len(w),N-s)
    if n>0: out[s:s+n]+=w[:n]
def tone(f,dur,kind,amp):
    t=np.arange(int(dur*SR))/SR
    if kind=='pad':
        w=sum(np.sin(2*np.pi*f*d*t+p) for d,p in [(1,0),(1.004,1),(0.996,2),(2,.4)])/4
        w*=np.minimum(1,t/0.8)*np.minimum(1,(dur-t)/0.8); w=lp(w,2400)
    elif kind=='pluck':
        w=(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*7)*np.minimum(1,t/.004)
    elif kind=='brass':
        w=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,9)); w=lp(w*np.minimum(1,t/.03)*np.exp(-t*2.2),3500)
    elif kind=='bell':
        w=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*3))*np.exp(-t*1.4)*np.minimum(1,t/.003)
    elif kind=='bass':
        w=np.sin(2*np.pi*f*t)*np.exp(-t*4)*np.minimum(1,t/.005)
    return w*amp
def kick(st,a=.35):
    t=np.arange(int(.25*SR))/SR; add(np.sin(2*np.pi*(55+90*np.exp(-t*30))*t)*np.exp(-t*14)*a,st)
def hat(st,a=.05):
    t=np.arange(int(.05*SR))/SR; add(hp(rng.normal(0,1,len(t)),7000)*np.exp(-t*80)*a,st)
CUT=CUTF/30; PAY=PAYF/30; END=ENDF/30
if genre=='cooking':   # breezy cooking-show swing, G major, 118 bpm
    bpm=118; key=55; prog=[[0,4,7],[9,12,16],[2,5,9],[7,11,14]]
elif genre=='weather': # TV news/weather theme, brass stabs, D major, 124 bpm
    bpm=124; key=50; prog=[[0,4,7],[5,9,12],[7,11,14],[0,4,7]]
else:                  # airport: calm ambient lounge, A major, 96 bpm
    bpm=96; key=57; prog=[[0,4,7,11],[5,9,12,16],[2,5,9,12],[7,11,14,17]]
beat=60/bpm
# hook half
t=0.0; k=0
while t<CUT-0.05:
    c=prog[(k//4)%4]
    if genre=='weather':
        if k%4==0:
            for m in c: add(tone(hz(key+m+12),.45,'brass',.05),t)
        if k%2==0: kick(t,.25)
        hat(t+beat/2)
    elif genre=='cooking':
        add(tone(hz(key+c[0]-12),beat*.9,'bass',.16),t)
        add(tone(hz(key+c[(k%3)]+12),.4,'pluck',.07),t+beat*0.66)
        hat(t,.03)
    else:
        if k%4==0:
            for m in c: add(tone(hz(key+m),4*beat+.4,'pad',.05),t)
        if k%2==0: add(tone(hz(key+c[(k//2)%len(c)]+24),1.2,'bell',.05),t)
    t+=beat; k+=1
if genre=='airport':  # PA chime at the very start: ding-dong
    add(tone(hz(76),1.4,'bell',.22),0.05); add(tone(hz(72),1.6,'bell',.22),0.45)
# riser + impact at the cut
n=int(1.3*SR); tt=np.arange(n)/SR; add(hp(rng.normal(0,1,n),900)*(tt/1.3)**3*.35,CUT-1.3)
tt=np.arange(int(.6*SR))/SR; add(np.sin(2*np.pi*(70*np.exp(-tt*8)+42)*tt)*np.exp(-tt*7)*.9+lp(rng.normal(0,1,len(tt)),3000)*np.exp(-tt*9)*.3,CUT)
if genre=='weather':  # thunder rumble under the last hook shot
    n=int(2.5*SR); tt=np.arange(n)/SR; add(lp(rng.normal(0,1,n),180)*np.exp(-tt*1.2)*np.minimum(1,tt/.05)*.9,CUT-2.6)
# site half: brighter groove, same key
t=CUT; k=0
while t<PAY:
    c=prog[(k//4)%4]
    kick(t); hat(t+beat/2)
    add(tone(hz(key+c[0]-12),beat*.9,'bass',.18),t)
    for j,m in enumerate(c[:3]): add(tone(hz(key+m+12),.45,'pluck',.05),t+j*0.0)
    if k%4==0:
        for m in c: add(tone(hz(key+m),4*beat+.3,'pad',.03),t)
    t+=beat; k+=1
for fr in []: pass
# payoff + end: resolve
for m in [0,7,12,16,19]: add(tone(hz(key+m),TOT-PAY,'pad',.05),PAY)
for i,m in enumerate([19,24,28,31]): add(tone(hz(key+m),2.4,'bell',.11),PAY+0.2+i*0.3)
add(tone(hz(key+24),2.5,'bell',.12),END)
fo=int(.6*SR); out[-fo:]*=np.linspace(1,0,fo)
out/=np.max(np.abs(out))*1.1
st=np.stack([out,out],1)
wavfile.write(outp,SR,(st*32767).astype(np.int16))
