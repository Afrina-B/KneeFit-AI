import os
from io import BytesIO
import numpy as np
from PIL import Image, ImageOps
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from scipy import stats
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Allow frontend to call
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Calibration: 1 px = 0.5 mm (demo)
PIXEL_TO_MM = 0.5

def load_mask(path):
    return np.array(Image.open(path).convert("L")) > 128

def masks_from_uploaded_image(image_bytes):
    image = ImageOps.fit(Image.open(BytesIO(image_bytes)).convert("L"), (256, 256))
    pixels = np.array(image)
    bright = pixels > np.percentile(pixels, 65)
    femur_mask = np.zeros((256, 256), dtype=bool)
    tibia_mask = np.zeros((256, 256), dtype=bool)
    meniscus_mask = np.zeros((256, 256), dtype=bool)
    femur_mask[:120, :] = bright[:120, :]
    tibia_mask[145:, :] = bright[145:, :]
    meniscus_mask[115:145, :] = (pixels[115:145, :] >= 70) & (pixels[115:145, :] <= 160)
    return femur_mask, tibia_mask, meniscus_mask

def measure_from_masks(femur_mask, tibia_mask, meniscus_mask):
    # Femur width: max horizontal extent
    femur_cols = np.where(femur_mask.any(axis=0))[0]
    femur_width_px = femur_cols.max() - femur_cols.min()
    femur_rows = np.where(femur_mask.any(axis=1))[0]
    femur_ap_px = femur_rows.max() - femur_rows.min()

    # Tibia width and AP
    tibia_cols = np.where(tibia_mask.any(axis=0))[0]
    tibia_width_px = tibia_cols.max() - tibia_cols.min()
    tibia_rows = np.where(tibia_mask.any(axis=1))[0]
    tibia_ap_px = tibia_rows.max() - tibia_rows.min()

    # Meniscus thickness: average width of meniscus mask
    meniscus_rows = np.where(meniscus_mask.any(axis=1))[0]
    meniscus_thickness_px = 0
    if len(meniscus_rows) > 0:
        thicknesses = []
        for r in range(meniscus_rows.min(), meniscus_rows.max()+1):
            cols = np.where(meniscus_mask[r, :])[0]
            if len(cols) > 0:
                thicknesses.append(cols.max() - cols.min())
        meniscus_thickness_px = np.mean(thicknesses) if thicknesses else 0

    return {
        "femur_width_mm": femur_width_px * PIXEL_TO_MM,
        "femur_ap_mm": femur_ap_px * PIXEL_TO_MM,
        "tibia_width_mm": tibia_width_px * PIXEL_TO_MM,
        "tibia_ap_mm": tibia_ap_px * PIXEL_TO_MM,
        "meniscus_thickness_mm": meniscus_thickness_px * PIXEL_TO_MM,
    }

@app.get("/")
def root():
    return {"message": "KneeSight API is running"}

@app.post("/analyze")
async def analyze(
    case_id: str = Form(...),
    age: int = Form(...),
    sex: str = Form(...),
    oa_status: str = Form(...),
    image: UploadFile | None = File(None),
):
    if image is not None:
        uploaded_bytes = await image.read()
        femur_mask, tibia_mask, meniscus_mask = masks_from_uploaded_image(uploaded_bytes)
    else:
        femur_mask = load_mask(f"demo_data/{case_id}_femur.png")
        tibia_mask = load_mask(f"demo_data/{case_id}_tibia.png")
        meniscus_mask = load_mask(f"demo_data/{case_id}_meniscus.png")

    # Measure
    measurements = measure_from_masks(femur_mask, tibia_mask, meniscus_mask)

    # OA analysis (demo dataset)
    demo_dataset = [
        {"thickness": 5.0, "oa": "OA", "age": 65, "sex": "M"},
        {"thickness": 3.2, "oa": "Non-OA", "age": 45, "sex": "F"},
        {"thickness": 4.1, "oa": "OA", "age": 70, "sex": "F"},
        {"thickness": 2.8, "oa": "Non-OA", "age": 38, "sex": "M"},
        {"thickness": 6.0, "oa": "Non-OA", "age": 29, "sex": "M"},
        {"thickness": 3.5, "oa": "OA", "age": 60, "sex": "F"},
    ]
    demo_dataset.append({"thickness": measurements["meniscus_thickness_mm"], "oa": oa_status, "age": age, "sex": sex})

    oa_thickness = [d["thickness"] for d in demo_dataset if d["oa"] == "OA"]
    non_oa_thickness = [d["thickness"] for d in demo_dataset if d["oa"] == "Non-OA"]
    t_stat, p_value = stats.ttest_ind(oa_thickness, non_oa_thickness)

    # Implant matching (demo data)
    implants = [
        {"size": "XS", "femur_width_mm": 60, "femur_ap_mm": 50, "tibia_width_mm": 55, "tibia_ap_mm": 45},
        {"size": "S", "femur_width_mm": 70, "femur_ap_mm": 60, "tibia_width_mm": 65, "tibia_ap_mm": 55},
        {"size": "M", "femur_width_mm": 80, "femur_ap_mm": 70, "tibia_width_mm": 75, "tibia_ap_mm": 65},
        {"size": "L", "femur_width_mm": 90, "femur_ap_mm": 80, "tibia_width_mm": 85, "tibia_ap_mm": 75},
        {"size": "XL", "femur_width_mm": 100, "femur_ap_mm": 90, "tibia_width_mm": 95, "tibia_ap_mm": 85},
    ]

    # Compute distances
    for imp in implants:
        imp["distance"] = np.sqrt(
            (measurements["femur_width_mm"] - imp["femur_width_mm"])**2 +
            (measurements["femur_ap_mm"] - imp["femur_ap_mm"])**2 +
            (measurements["tibia_width_mm"] - imp["tibia_width_mm"])**2 +
            (measurements["tibia_ap_mm"] - imp["tibia_ap_mm"])**2
        )
    implants.sort(key=lambda x: x["distance"])
    top_3 = implants[:3]

    return {
        "measurements": measurements,
        "oa_analysis": {
            "p_value": p_value,
            "mean_oa": np.mean(oa_thickness) if oa_thickness else None,
            "mean_non_oa": np.mean(non_oa_thickness) if non_oa_thickness else None,
            "sample_size_oa": len(oa_thickness),
            "sample_size_non_oa": len(non_oa_thickness),
        },
        "implant_candidates": top_3,
        "patient": {
            "case_id": case_id,
            "age": age,
            "sex": sex,
            "oa_status": oa_status,
        },
    }