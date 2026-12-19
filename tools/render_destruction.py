"""Build the original mono effects bank for Web Audio. Requires numpy and scipy."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io.wavfile import write

rate = 32000
rng = np.random.default_rng(262)
def clock(duration):
    return np.arange(int(rate * duration)) / rate

def noise(t, lo, hi):
    filt = butter(3, [lo, hi], fs=rate, btype="bandpass", output="sos")
    x = sosfilt(filt, rng.normal(size=t.size))
    return x / x.std()

def add(dst, src, offset):
    i = int(offset * rate)
    count = min(len(dst) - i, len(src))
    dst[i:i+count] += src[:count]

def finish(x, room):
    t = clock(room)
    # Short diffuse reflections and discrete echoes off distant walls.
    ir = noise(t, 80, 5100) * np.exp(-6*t/room)
    ir[:int(.018*rate)] = 0
    ir /= np.linalg.norm(ir)
    wet = fftconvolve(x, ir)[:len(x)]
    out = np.tanh(x + .28*wet)
    out[-800:] *= np.linspace(1, 0, 800)
    return out / abs(out).max()

def blast():
    t = clock(3)
    # Pressure front, collapsing bass resonance and turbulent tail.
    wave = np.sin(2*np.pi*(39*t + 4.2*(1-np.exp(-t*25))))
    x = wave*np.exp(-t*7)*1.28
    x += noise(t, 900, 12900)*np.exp(-t*42)*.73
    x += noise(t, 185, 3400)*np.exp(-t*8)*.48
    x += noise(t, 54, 250)*np.exp(-t*5)*.79
    x += noise(t, 28, 98)*np.exp(-t*1.91)*.62
    for delay, gain in [(.039,.57),(.13,.46),(.25,.28),(.49,.22),(.83,.15),(1.12,.072)]:
        roll = noise(t, 38, 171)*.84 + noise(t, 165, 1050)*.26
        add(x, gain * roll * np.exp(-5*t) * (1-np.exp(-200*t)), delay)
    x *= np.minimum(1,t*2200)
    return finish(x, 1.4)

def impact(base, rubber=False):
    t = clock(1)
    x = .54*noise(t, 75, 540)*np.exp(-t*27)
    x += .45*noise(t, 550, 8000)*np.exp(-t*92)
    if rubber:
        x += .96*np.sin(2*np.pi*(62*t+1.2*(1-np.exp(-49*t))))*np.exp(-t*17)
    # Inharmonic plate modes excited by the first strike and a loose rattle.
    for ratio in [1,1.56,2.46,2.85,3.96,5.2,6.46,8.3,10.31,13.7,16.2,19.32]:
        f = base*ratio*rng.uniform(.97,1.03)
        ring = np.sin(2*np.pi*f*t)*np.exp(-t*(rng.uniform(5,12)+ratio*.66))
        mode = ring*.38/(ratio**.38)*(.18 if rubber else 1)
        x += mode
        add(x,mode*.31,.052)
    for delay in [.016,.054,.096,.14]:
        add(x, noise(t, 800, 8900)*.56*np.exp(-t*72-delay*14), delay)
    return finish(x,.55)

def fire():
    t = clock(8.5)
    x = (.12*noise(t, 63, 285)+.08*noise(t, 270, 960)+.051*noise(t, 1100, 6700))
    env = np.interp(t, np.arange(0,9,.12),rng.uniform(.38,1,75))
    x *= env
    for _ in range(520):
        d = rng.uniform(.006,.08)
        u = clock(d)
        pop = noise(u, 540, rng.uniform(2400,12000))*np.exp(-u*7/d)
        add(x,pop*rng.uniform(.1,1)**3*.84,rng.uniform(0,8.45))
    # Crossfade the loop through half a second of overlapping crackles.
    n = rate//2
    x[n*-1:] = x[-n:]*np.linspace(1,0,n) + x[:n]*np.linspace(0,1,n)
    return np.tanh(x[n:]*2.3)

bank = np.concatenate([blast(), impact(128), impact(236), impact(401), impact(94,True), fire()])
write(Path(__file__).resolve().parents[1]/'public/assets/destruction.wav',rate,(bank*31500).astype('<i2'))
