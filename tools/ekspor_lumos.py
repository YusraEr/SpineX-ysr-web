"""Ekspor hasil pipeline SpineX-YSR pada LUMOS menjadi data statis untuk website.

Jalankan dari root repositori penelitian (Skripsi 2) di PC Lab dengan PYTHONPATH=.
Semua DICOM di folder masukan diproses dan masuk katalog. Contoh untuk beranda diambil
acak ber-seed, paling banyak dua per keadaan, tanpa melihat apakah hasilnya terlihat bagus.
"""

import argparse
import gc
import html
import json
import random
import tempfile
from pathlib import Path

import cv2
import numpy as np
import torch
import yaml

from modules.registry import register_custom_modules
from scripts.predict_pipeline import detect, prepare, triage
from src.utils.io import load_paths
from src.utils.seed import set_global_seed
from src.xai.triage_maps import Ensemble
from ultralytics import YOLO

KEADAAN = ("dengan_kotak", "tanpa_kotak", "tidak_diteruskan")


def baca_argumen():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--lumos", type=Path, required=True, help="Folder DICOM LUMOS, dibaca sampai subfolder")
    p.add_argument("--bagian", required=True, help='Nama bagian yang tampil di website, misalnya "pasien 741 sampai 803"')
    p.add_argument("--keluar", type=Path, required=True, help="Folder keluaran baru")
    p.add_argument(
        "--tahan", nargs="*", default=[], metavar="BERKAS",
        help="Nama berkas yang gambarnya memuat identitas. Tidak ikut diekspor, tetapi jumlahnya tetap dilaporkan",
    )
    p.add_argument("--seed", type=int, default=20261225)
    p.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
    p.add_argument("--det-weights", default="runs/det/run5b_saconv_bce_s42/weights/best.pt")
    p.set_defaults(fp16=False, conf=0.25, vis_conf=0.30)
    return p.parse_args()


def pilih(baris, seed, maksimum=2):
    """Urutkan menurut nama berkas, acak sekali, lalu ambil yang pertama untuk tiap keadaan."""
    acak = sorted(baris, key=lambda b: b["berkas"])
    random.Random(seed).shuffle(acak)
    return [b for k in KEADAAN for b in [x for x in acak if x["keadaan"] == k][:maksimum]]


def main():
    args = baca_argumen()
    berkas = sorted(
        p for p in args.lumos.rglob("*") if p.suffix.lower() in {".dcm", ".dicom"} and not p.name.startswith("._")
    )
    tahan = {Path(n).name for n in args.tahan}
    asing = tahan - {p.name for p in berkas}
    if asing:
        raise SystemExit(f"Berkas --tahan tidak ditemukan: {', '.join(sorted(asing))}")
    ditahan = [p for p in berkas if p.name in tahan]
    berkas = [p for p in berkas if p.name not in tahan]
    if not berkas:
        raise SystemExit("Tidak ada DICOM di folder masukan.")
    if args.keluar.exists() and any(args.keluar.iterdir()):
        raise SystemExit("Folder keluaran harus kosong.")

    set_global_seed(42, deterministic=False)
    paths = load_paths()
    root = paths["project_root"]
    cfg = yaml.safe_load((root / "configs/cls/ensemble_locked.yaml").read_text())
    kelas = yaml.safe_load((paths["configs_dir"] / "data/classes.yaml").read_text())["classes"]
    batas = cfg["thresholds"]["tau_sens95"]

    baris, gagal = [], []
    with tempfile.TemporaryDirectory() as sementara:
        ensemble = Ensemble(paths, cfg, args.device)
        for i, path in enumerate(berkas):
            try:
                gray, _, _ = prepare(path, "raw")
            except Exception as e:  # Berkas rusak dihitung dan dilaporkan, bukan dilewati diam-diam.
                gagal.append((path.name, type(e).__name__))
                continue
            _, skor = triage(ensemble, cv2.resize(gray, (384, 384), interpolation=cv2.INTER_AREA))
            simpan = Path(sementara) / f"{i}.npy"
            np.save(simpan, gray)
            baris.append(dict(berkas=path.relative_to(args.lumos).as_posix(), cache=simpan, skor=float(skor), kotak=None))
        del ensemble
        gc.collect()
        if args.device.startswith("cuda"):
            torch.cuda.empty_cache()

        register_custom_modules()
        detektor = YOLO(str(root / args.det_weights))
        for b in baris:
            if b["skor"] >= batas:
                gray = np.load(b["cache"])
                h, w = gray.shape
                temuan = detect(detektor, gray, (h, w), cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR), kelas, args)
                b["kotak"] = []
                for t in temuan:
                    if t["confidence"] < args.vis_conf:
                        continue
                    x1, y1, x2, y2 = np.clip(np.array(t["bbox_xyxy_orig"]) / [w, h, w, h], 0, 1)
                    b["kotak"].append(
                        dict(
                            kelas=t["class_id"],
                            keyakinan=round(t["confidence"], 4),
                            x=round(float(x1), 5),
                            y=round(float(y1), 5),
                            w=round(float(x2 - x1), 5),
                            h=round(float(y2 - y1), 5),
                        )
                    )
            b["keadaan"] = (
                "tidak_diteruskan" if b["kotak"] is None else "dengan_kotak" if b["kotak"] else "tanpa_kotak"
            )

        gambar = args.keluar / "public/contoh"
        gambar.mkdir(parents=True)
        (args.keluar / "data").mkdir()
        def tulis(nama, img, mutu):
            ok, isi = cv2.imencode(".webp", img, [cv2.IMWRITE_WEBP_QUALITY, mutu])
            if not ok:
                raise IOError(f"Gagal menulis {nama}")
            (gambar / nama).write_bytes(isi.tobytes())
            return nama

        # Nomor katalog mengikuti urutan nama berkas, jadi tidak bergantung pada hasil model.
        for n, b in enumerate(baris, 1):
            gray = np.load(b["cache"])
            h, w = gray.shape
            b["id"] = f"r{n:03d}"
            b["rontgen"] = dict(
                id=b["id"],
                gambar=tulis(f"{b['id']}.webp", gray, 88),
                kecil=tulis(
                    f"{b['id']}-kecil.webp",
                    cv2.resize(gray, (360, round(h * 360 / w)), interpolation=cv2.INTER_AREA),
                    80,
                ),
                lebar=w,
                tinggi=h,
                skor=round(b["skor"], 5),
                kotak=b["kotak"],
            )

    terpilih = pilih(baris, args.seed)
    rekap = dict(bagian=args.bagian, gagal=len(gagal), dikecualikan=len(ditahan), seed=args.seed)
    (args.keluar / "data/katalog.json").write_text(
        json.dumps(
            dict(sumber="lumos", rekap=rekap, contoh=[b["id"] for b in terpilih], rontgen=[b["rontgen"] for b in baris]),
            indent=1,
            allow_nan=False,
        ),
        encoding="utf-8",
    )
    # Lembar untuk memeriksa identitas pada piksel. Berkas ini tidak disalin ke website.
    isi = "".join(
        f'<figure><img loading="lazy" src="public/contoh/{b["id"]}.webp"><figcaption>{b["id"]}: '
        f'{html.escape(b["berkas"])}</figcaption></figure>'
        for b in baris
    )
    (args.keluar / "periksa-identitas.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>Periksa identitas</title>'
        "<style>body{font:16px sans-serif}figure{margin:0 0 3em}img{max-width:100%}</style>"
        "<h1>Cari nama, nomor, atau tanggal pada tiap gambar</h1>" + isi,
        encoding="utf-8",
    )
    # Catatan audit untuk peneliti. Berkas ini tidak disalin ke website.
    (args.keluar / "catatan-pemilihan.json").write_text(
        json.dumps(
            dict(
                terpilih=[b["id"] for b in terpilih],
                ditahan=[p.name for p in ditahan],
                gagal=gagal,
                semua=[dict(id=b["id"], berkas=b["berkas"], skor=b["skor"], keadaan=b["keadaan"]) for b in baris],
            ),
            indent=2,
        ),
        encoding="utf-8",
    )
    print(json.dumps(rekap | {k: sum(b["keadaan"] == k for b in baris) for k in KEADAAN}, indent=2))
    print("Buka periksa-identitas.html dan periksa SEMUA gambar. Bila ada identitas, ulangi dengan --tahan NAMA_BERKAS.")


if __name__ == "__main__":
    main()
