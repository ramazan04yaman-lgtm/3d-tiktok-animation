# Kontaktbögen der Rohfassung: python blatt.py <szenen> <aus.jpg>  (Zeile = Szene, 12 Bilder)
import sys, glob; from PIL import Image
K = [int(x) for x in sys.argv[1].split(',')]; B = Image.new('RGB', (12 * 160, len(K) * 284))
for r, k in enumerate(K):
    f = sorted(glob.glob(f'build/roh/{k:02d}_*.jpg'))
    for c in range(12): B.paste(Image.open(f[round(c * (len(f) - 1) / 11)]).resize((160, 284)), (c * 160, r * 284))
B.save(sys.argv[2])
