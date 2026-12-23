# Makes a big test PDF laid out like Clip Studio's export (same objects, same order), from the page pictures in a clone of
# the private repo: python3 bigpdf.py /a/folder/outside/this/repo/big.pdf [flate]
# 21 pages at 6,071 x 8,598, about 360 MB. With flate the pages are packed another way, so ThumbThumb has to use pdf.js.
# The file has her pages in it, so it never goes in this repo.
import cv2, numpy as np, os, sys, zlib
SRC = sorted((f for f in os.listdir(os.environ.get('PICS', '/home/claude/thumbthumb/pictures')) if f.endswith('.jpg')), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))[:21]
W, H, BOX, FLATE = 6071, 8598, (728.52, 1031.76), 'flate' in sys.argv
def dots():  # round 45 degree screentone, about 71 lines an inch at 600 ppi
    n = 512; y, x = np.mgrid[0:n, 0:n].astype(np.float32); k = 2 * np.pi / (n / round(n / (8.4 * 2 ** .5)))
    t = (((np.cos(k * x) + np.cos(k * y)) / 4 + .5) * 215 + 20).astype(np.uint8); return np.tile(t, (H // n + 1, W // n + 1))[:H, :W]
S = dots()
def page(f):
    b = cv2.resize(cv2.imread(os.path.join(os.environ.get('PICS', '/home/claude/thumbthumb/pictures'), f), 0), (W, H), interpolation=cv2.INTER_CUBIC)
    b = cv2.copyTo(cv2.GaussianBlur(cv2.compare(b, S, cv2.CMP_GT), (3, 3), 0), cv2.inRange(b, 40, 238), b.copy())
    return cv2.imencode('.jpg', cv2.merge([b, b, b]), [cv2.IMWRITE_JPEG_QUALITY, 99, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_420])[1].tobytes()
off = {}
with open(sys.argv[1], 'wb') as f:
    w = lambda b: f.write(b if isinstance(b, bytes) else b.encode('latin1'))
    def obj(n, head, data=None):
        off[n] = f.tell(); w(f'{n} 0 obj\r\n{head}')
        if data is not None: w('stream\r\n'); w(data); w('\r\nendstream')
        w('\r\nendobj\r\n')
    w('%PDF-1.5\r\n'); obj(1, '<</Creator(a test)>>'); obj(2, '/DeviceRGB'); obj(3, '<<>>'); obj(4, '<</PageLayout/SinglePage/Pages 5 0 R/Type/Catalog>>')
    obj(5, f'<</Count {len(SRC)}/Kids[{" ".join(f"{6 + 3 * k} 0 R" for k in range(len(SRC)))}]/Type/Pages>>')
    for k, name in enumerate(SRC):
        a, j = 6 + 3 * k, page(name); c = f'q\r\n{BOX[0]} 0 0 {BOX[1]} 0 0 cm\r\n/Im{a + 1} Do\r\nQ'.encode(); c = zlib.compress(c) if FLATE else c
        obj(a, f'<</Contents {a + 2} 0 R/MediaBox[0 0 {BOX[0]} {BOX[1]}]/Parent 5 0 R/Resources<</ProcSet[/ImageC/PDF]/XObject<</Im{a + 1} {a + 1} 0 R>>>>/Type/Page>>')
        obj(a + 1, f'<</BitsPerComponent 8/ColorSpace 2 0 R/Filter[/DCTDecode]/Height {H}/Length {len(j)}/Subtype/Image/Type/XObject/Width {W}>>', j)
        obj(a + 2, f'<<{"/Filter/FlateDecode" if FLATE else ""}/Length {len(c)}>>', c)
    x, n = f.tell(), len(off) + 1; w(f'xref\r\n0 {n}\r\n0000000000 65535 f\r\n' + ''.join(f'{off[i]:010d} 00000 n\r\n' for i in range(1, n)) + f'trailer\r\n<</Root 4 0 R/Size {n}>>\r\nstartxref\r\n{x}\r\n%%EOF')
    print(sys.argv[1], round(f.tell() / 1e6), 'MB')
