import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=48000; TOT=951/30; N=int(TOT*SR); t=np.arange(N)/SR
out=np.zeros((N,2))
def lp(x,fc): return sosfilt(butter(2,fc,'low',fs=SR,output='sos'),x)
def hp(x,fc): return sosfilt(butter(2,fc,'high',fs=SR,output='sos'),x)
def note(f,start,dur,amp,kind='pad'):
    s=int(start*SR); n=int(dur*SR); n=min(n,N-s)
    if n<=0: return
    tt=np.arange(n)/SR
    if kind=='pad':
        w=sum(np.sin(2*np.pi*f*d*tt+ph) for d,ph in [(1,0),(1.003,1),(0.997,2),(2.0,.5)])/4
        w+=0.25*np.sin(2*np.pi*f*0.5*tt)
        env=np.minimum(1,tt/1.2)*np.minimum(1,(dur-tt)/1.0)
        w=lp(w*env,2500)
    elif kind=='pluck':
        w=np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt)+0.1*np.sin(2*np.pi*3*f*tt)
        env=np.exp(-tt*6)*np.minimum(1,tt/0.004)
        w=w*env
    elif kind=='bell':
        w=np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*2.76*f*tt)*np.exp(-tt*3)
        w*=np.exp(-tt*1.4)*np.minimum(1,tt/0.003)
    pan=0.5
    out[s:s+n,0]+=w*amp; out[s:s+n,1]+=w*amp
hz=lambda m:440*2**((m-69)/12)
# documentary half: slow, warm, slightly curious (D major → B minor → G → A), 4 chords over 16.2 s
chords=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]]
for i,c in enumerate(chords):
    for m in c: note(hz(m),i*4.0,4.6 if i<3 else 4.3,0.06,'pad')
# a little "curious" melody in plucks (pizzicato-ish) in the doc half
mel=[(74,1.0),(76,1.5),(78,2.0),(74,3.0),(71,5.0),(73,5.5),(74,6.0),(78,7.0),(79,9.0),(78,9.5),(76,10.0),(74,11.0),(76,13.0),(78,13.4),(81,13.8)]
for m,st in mel: note(hz(m),st,0.8,0.10,'pluck')
CUT=486/30
# riser into the cut
n=int(1.4*SR); s=int((CUT-1.4)*SR); tt=np.arange(n)/SR
noise=np.random.default_rng(1).normal(0,1,n); r=hp(noise,800)*(tt/1.4)**3*0.35
out[s:s+n,0]+=r; out[s:s+n,1]+=r
# whoosh / impact at the cut
n=int(0.6*SR); s=int(CUT*SR); tt=np.arange(n)/SR
boom=np.sin(2*np.pi*(70*np.exp(-tt*8)+42)*tt)*np.exp(-tt*7)*0.9
w=lp(np.random.default_rng(2).normal(0,1,n),3000)*np.exp(-tt*9)*0.3
out[s:s+n,0]+=boom+w; out[s:s+n,1]+=boom+w
# site half: brighter pulse (D major, 112 bpm) with plucks + soft kick
bpm=112; beat=60/bpm; end_site=801/30
chords2=[[62,66,69],[59,62,66],[55,59,62],[57,61,64]]
k=0; tb=CUT
while tb<end_site+0.3:
    c=chords2[(k//4)%4]
    for j,m in enumerate(c): note(hz(m+12 if j==2 else m),tb+j*beat/3*0.0,0.5,0.07,'pluck')
    note(hz(c[0]-24),tb,beat*0.9,0.18,'pluck')
    # kick
    n=int(0.25*SR); s=int(tb*SR)
    if s+n<N:
        tt=np.arange(n)/SR; kk=np.sin(2*np.pi*(55+90*np.exp(-tt*30))*tt)*np.exp(-tt*14)*0.35
        out[s:s+n,0]+=kk; out[s:s+n,1]+=kk
    tb+=beat; k+=1
for i,c in enumerate(chords2*2):
    for m in c: note(hz(m-12),CUT+i*4*beat,4*beat+0.3,0.035,'pad')
# payoff + end card: warm resolve + bell
P=801/30
for m in [50,57,62,66,69]: note(hz(m),P,TOT-P,0.055,'pad')
for m,st in [(74,P+0.2),(78,P+0.5),(81,P+0.8),(86,891/30)]: note(hz(m),st,2.5,0.12,'bell')
# little "pop" at each site section change
for fr in [606,711]:
    n=int(0.12*SR); s=int(fr/30*SR); tt=np.arange(n)/SR
    p=np.sin(2*np.pi*900*tt*np.exp(-tt*10))*np.exp(-tt*40)*0.2; out[s:s+n,0]+=p; out[s:s+n,1]+=p
# fade out last 0.6s
fo=int(0.6*SR); out[-fo:]*=np.linspace(1,0,fo)[:,None]
out/=np.max(np.abs(out))*1.1
wavfile.write('out/music.wav',SR,(out*32767).astype(np.int16))
