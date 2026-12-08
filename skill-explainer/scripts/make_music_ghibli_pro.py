#!/usr/bin/env python3
"""Vals estilo película animada para CubanBotGhibli: piano, cuerdas, arpa, celesta y viento suave (síntesis propia).

Uso: python3 scripts/make_music_ghibli_pro.py  ->  public/ghibli/musica_pro.mp3
Los tramos siguen los planos de src/ghibli/CubanBotGhibli.tsx (30 fps).
"""
import importlib.util, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("ma", os.path.join(HERE, "make_audio.py"))
ma = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ma)
SR, midi, pad, pluck, place, reverb, to_mp3 = ma.SR, ma.midi, ma.pad, ma.pluck, ma.place, ma.reverb, ma.to_mp3


def tt(d):
    """Tiempo en segundos para una duración en segundos."""
    return np.arange(int(d * SR)) / SR
rng = np.random.default_rng(12)

DUR = 1290 / 30
BEAT = 60 / 84
BAR = 3 * BEAT
n = int(DUR * SR)
buf = np.zeros((n, 2))


def piano(f, dur=2.2, v=0.3):
    t = tt(dur)
    y = np.zeros_like(t)
    for k, (a, d) in enumerate(((1, 2.2), (0.5, 3.2), (0.28, 4.5), (0.12, 6), (0.06, 8))):
        y += a * np.sin(2 * np.pi * f * (k + 1) * (1 + 0.0004 * k * k) * t) * np.exp(-t * d * (f / 300) ** 0.3)
    hammer = rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.04
    return v * (y + hammer) * np.minimum(t / 0.004, 1)


def strings(f, dur, v=0.12):
    t = tt(dur)
    y = np.zeros_like(t)
    for det in (-0.004, 0.0, 0.004):
        for k in range(1, 7):
            y += np.sin(2 * np.pi * f * (1 + det) * k * t + 0.3 * np.sin(2 * np.pi * 5 * t)) / k ** 1.4
    a = min(1.2, dur / 2.5)
    env = np.minimum(t / a, 1) * np.minimum((dur - t) / min(1.0, dur / 3), 1)
    return v * y * env / 3


def celesta(f, v=0.16):
    return pluck(f, 1.8, v)


CH = {
    "F": [53, 57, 60], "Dm": [50, 53, 57], "Bb": [46, 50, 53], "C": [48, 52, 55],
    "Am": [45, 48, 52], "Gm": [43, 46, 50],
}


def bars(t0, t1, prog, *, waltz=0.0, padv=0.0, harp=0.0, strv=0.0):
    t = t0
    i = 0
    while t < t1 - 0.05:
        ch = CH[prog[i % len(prog)]]
        d = min(BAR, t1 - t)
        if padv:
            for m in ch:
                place(buf, pad(midi(m), d + 0.6, padv), t)
        if strv:
            for m in ch:
                place(buf, strings(midi(m + 12), d + 0.4, strv), t, pan=-0.2)
        if waltz:
            place(buf, piano(midi(ch[0] - 12), 1.6, waltz * 1.2), t)
            for b in (1, 2):
                if b * BEAT < d:
                    for m in ch:
                        place(buf, piano(midi(m + 12), 0.9, waltz * 0.35), t + b * BEAT, pan=0.15)
        if harp:
            notes = ch + [ch[0] + 12, ch[1] + 12, ch[2] + 12]
            for k in range(6):
                if k * BEAT / 2 < d:
                    place(buf, pluck(midi(notes[k] + 12), 1.4, harp), t + k * BEAT / 2, pan=-0.4 + k * 0.15)
        t += BAR
        i += 1


def melody(t0, notes, v=0.3, octave=0, inst=piano):
    """notes: lista de (midi o None, pulsos)."""
    t = t0
    for m, beats in notes:
        if m is not None:
            place(buf, inst(midi(m + octave), max(1.2, beats * BEAT * 1.4), v) if inst is piano else inst(midi(m + octave), v), t, pan=0.1)
        t += beats * BEAT


A = [(69, 1), (72, 1), (77, 1), (76, 2), (74, 1), (72, 2), (69, 1), (67, 3)]
B = [(72, 1), (74, 1), (76, 1), (77, 2), (81, 1), (79, 1), (77, 1), (76, 1), (77, 3)]
C2 = [(77, 1), (79, 1), (81, 1), (84, 2), (81, 1), (79, 2), (77, 1), (76, 3)]

# Tramos según los 18 planos de CubanBotGhibliPro (segundos).
# 0-6.8 amanecer: cuerdas + arpa
bars(0.0, 6.8, ["F", "Dm", "Bb"], padv=0.08, strv=0.10, harp=0.10)
# 6.8-9 empuje a la ventana: crece
bars(6.8, 9.0, ["C"], padv=0.08, strv=0.16, harp=0.12)
for k, m in enumerate([84, 88, 91, 96]):
    place(buf, celesta(midi(m), 0.12), 7.6 + k * 0.25, pan=0.4)
# 9-11.2 Cubi duerme: caja de música
bars(9.0, 11.2, ["F"], padv=0.07)
melody(9.1, [(81, 1), (77, 1), (72, 2)], v=0.12, inst=celesta)
# 11.2 ojos que se abren
for k, m in enumerate([89, 93]):
    place(buf, celesta(midi(m), 0.16), 11.2 + k * 0.08, pan=0.5)
# 12.4-16.4 despierta, salta, pantalla: entra el vals ligero
bars(12.4, 16.4, ["F", "Dm", "Bb", "C"], padv=0.05, strv=0.08, waltz=0.13)
melody(12.5, A[:6], v=0.24)
# 16.4-21 campo y vuelo: vals completo
bars(16.4, 21.0, ["F", "Am", "Bb", "C"], padv=0.05, strv=0.15, waltz=0.21, harp=0.06)
melody(16.5, B, v=0.3)
# 21-28 montaje: más brillo, celesta en cada corte
bars(21.0, 28.0, ["Bb", "C", "Am", "Dm"], strv=0.14, waltz=0.21, harp=0.09)
melody(21.1, C2 + B[:4], v=0.3)
for t0 in (21.0, 22.8, 24.6, 26.2):
    for k, m in enumerate([86, 89, 93]):
        place(buf, celesta(midi(m), 0.12), t0 + k * 0.08, pan=0.5)
# 28-31.4 time-lapse: crescendo de cuerdas y glissando de arpa
bars(28.0, 31.4, ["Gm", "C"], padv=0.06, strv=0.2, waltz=0.12)
for k in range(14):
    place(buf, pluck(midi(65 + [0, 2, 4, 5, 7, 9, 11][k % 7] + 12 * (k // 7)), 1.2, 0.12), 29.6 + k * 0.1, pan=-0.5 + k * 0.07)
# 31.4-37.4 regreso y noche en casa: calma
bars(31.4, 37.4, ["Bb", "F", "Gm", "C"], padv=0.08, strv=0.11, waltz=0.09)
melody(31.6, [(81, 2), (79, 1), (77, 2), (74, 1), (72, 3), (None, 1), (74, 1), (72, 1), (70, 3)], v=0.2)
# 37.4-43 final: cadencia y acorde largo
bars(37.4, 41.0, ["F", "Bb", "C"], padv=0.08, strv=0.12, harp=0.07)
melody(37.6, A[:6], v=0.22)
for m in (53, 57, 60, 65, 69):
    place(buf, piano(midi(m), 3.5, 0.16), 41.0)
    place(buf, strings(midi(m + 12), 2.4, 0.08), 41.0)
for k, m in enumerate([89, 93, 96]):
    place(buf, celesta(midi(m), 0.1), 41.2 + k * 0.25, pan=0.5)

# viento suave de fondo
x = rng.standard_normal(n)
y = np.zeros(n)
acc = 0.0
alpha = 0.02
for i in range(0, n, 64):
    seg = x[i:i + 64]
    out = np.empty_like(seg)
    for j, v in enumerate(seg):
        acc += alpha * (v - acc)
        out[j] = acc
    y[i:i + 64] = out
wind = y * (0.5 + 0.5 * np.sin(2 * np.pi * (np.arange(n) / SR) / 9)) * 0.35
buf[:, 0] += wind[: n]
buf[:, 1] += np.roll(wind[: n], 4000)

buf = reverb(buf, wet=0.38, secs=2.6)
buf = buf / (np.max(np.abs(buf)) + 1e-9) * 0.85
tn = np.arange(n) / SR
buf *= (np.minimum(1, tn / 1.5) * np.minimum(1, (DUR - tn) / 2.5))[:, None]
out = os.path.join(os.path.dirname(HERE), "public", "ghibli", "musica_pro.mp3")
os.makedirs(os.path.dirname(out), exist_ok=True)
to_mp3(buf, out)
print("ok", out)
