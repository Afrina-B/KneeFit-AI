import numpy as np
from PIL import Image, ImageDraw
import os

os.makedirs("demo_data", exist_ok=True)

def create_knee_image(filename, meniscus_thickness=5):
    # Create a 256x256 grayscale image
    img = Image.new("L", (256, 256), color=40)
    draw = ImageDraw.Draw(img)

    # Femur (top bone) - ellipse
    draw.ellipse([50, 20, 200, 120], fill=180, outline=200)
    # Tibia (bottom bone) - ellipse
    draw.ellipse([60, 150, 210, 240], fill=170, outline=190)
    # Joint space (dark gap)
    draw.rectangle([50, 120, 210, 150], fill=30)
    # Medial meniscus (small wedge on left side)
    draw.polygon([(50, 120), (100, 120), (75, 135)], fill=100)

    # Add some noise
    arr = np.array(img)
    noise = np.random.normal(0, 10, arr.shape)
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    Image.fromarray(arr).save(f"demo_data/{filename}.png")

    # Create masks
    femur_mask = Image.new("L", (256, 256), 0)
    draw_femur = ImageDraw.Draw(femur_mask)
    draw_femur.ellipse([50, 20, 200, 120], fill=255)
    femur_mask.save(f"demo_data/{filename}_femur.png")

    tibia_mask = Image.new("L", (256, 256), 0)
    draw_tibia = ImageDraw.Draw(tibia_mask)
    draw_tibia.ellipse([60, 150, 210, 240], fill=255)
    tibia_mask.save(f"demo_data/{filename}_tibia.png")

    meniscus_mask = Image.new("L", (256, 256), 0)
    draw_meniscus = ImageDraw.Draw(meniscus_mask)
    draw_meniscus.polygon([(50, 120), (100, 120), (75, 135)], fill=255)
    meniscus_mask.save(f"demo_data/{filename}_meniscus.png")

    print(f"Created {filename} with meniscus thickness ~{meniscus_thickness}px")

# Generate 3 demo cases
create_knee_image("case1", meniscus_thickness=5)
create_knee_image("case2", meniscus_thickness=3)
create_knee_image("case3", meniscus_thickness=7)
