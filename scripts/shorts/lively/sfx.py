# Sound effects for lively Shorts, synthesised from scratch (free to use).
# Args: out.wav END then events as kind@time (kinds: whoosh, pop, ding, thud).
import numpy as np, wave, sys
SR=44100; out=sys.argv[1]; END=float(sys.argv[2]); N=int(SR*(END+1)); X=np.zeros(N)
rng=np.random.default_rng(3)
def put(t0,sig):
    i=int(t0*SR); sig=sig[:max(0,N-i)]; X[i:i+len(sig)]+=sig
def whoosh(d=.45):
    n=int(d*SR); t=np.arange(n)/SR; w=rng.standard_normal(n)
    # sweep a simple one-pole low-pass from dark to bright and back
    fc=300+5000*np.sin(np.pi*t/d)**2; a=np.exp(-2*np.pi*fc/SR); y=np.zeros(n); p=0.
    for k in range(n): p=a[k]*p+(1-a[k])*w[k]; y[k]=p
    return y*np.sin(np.pi*t/d)**1.5*1.4
def pop():
    n=int(.12*SR); t=np.arange(n)/SR; f=900*np.exp(-t/.03)+300
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.035)*.7
def ding():
    n=int(1.2*SR); t=np.arange(n)/SR
    return sum(np.sin(2*np.pi*f*t)*np.exp(-t/dd)*g for f,dd,g in ((1568,.5,.35),(2349,.35,.2),(3136,.25,.12)))
def thud():
    n=int(.35*SR); t=np.arange(n)/SR; f=45+80*np.exp(-t/.05)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.12)*.9
K={'whoosh':whoosh,'pop':pop,'ding':ding,'thud':thud}
for ev in sys.argv[3:]:
    k,t=ev.split('@'); put(float(t),K[k]())
X=X/max(1,np.abs(X).max())*.8
s=(np.clip(X,-1,1)*32767).astype(np.int16)
w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes()); w.close()
