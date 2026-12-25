"""Ekspor hasil pipeline SpineX-YSR pada LUMOS menjadi data statis untuk website.

Jalankan dari root repositori penelitian (Skripsi 2) di PC Lab dengan PYTHONPATH=.
Semua DICOM di folder masukan diproses. Contoh diambil acak ber-seed, paling banyak
dua per keadaan, tanpa melihat apakah hasilnya terlihat bagus.
"""

import argparse
import gc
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
        contoh = []
        terpilih = pilih(baris, args.seed)
        for n, b in enumerate(terpilih, 1):
            gray = np.load(b["cache"])
            nama = f"contoh-{n}.webp"
            ok, isi = cv2.imencode(".webp", gray, [cv2.IMWRITE_WEBP_QUALITY, 88])
            if not ok:
                raise IOError(f"Gagal menulis {nama}")
            (gambar / nama).write_bytes(isi.tobytes())
            contoh.append(
                dict(
                    id=f"contoh-{n}",
                    gambar=nama,
                    lebar=gray.shape[1],
                    tinggi=gray.shape[0],
                    skor=round(b["skor"], 5),
                    kotak=b["kotak"],
                )
            )

    rekap = dict(bagian=args.bagian, diproses=len(baris), gagal=len(gagal), seed=args.seed)
    rekap.update({k: sum(b["keadaan"] == k for b in baris) for k in KEADAAN})
    (args.keluar / "data/contoh.json").write_text(
        json.dumps(dict(sumber="lumos", rekap=rekap, contoh=contoh), indent=2, allow_nan=False), encoding="utf-8"
    )
    # Catatan audit untuk peneliti. Berkas ini tidak disalin ke website.
    (args.keluar / "catatan-pemilihan.json").write_text(
        json.dumps(
            dict(
                terpilih=[b["berkas"] for b in terpilih],
                gagal=gagal,
                semua=[dict(berkas=b["berkas"], skor=b["skor"], keadaan=b["keadaan"]) for b in baris],
            ),
            indent=2,
        ),
        encoding="utf-8",
    )
    print(json.dumps(rekap, indent=2))
    print("Periksa tiap gambar terpilih: jangan publikasikan bila ada nama atau identitas pada piksel.")


if __name__ == "__main__":
    main()
