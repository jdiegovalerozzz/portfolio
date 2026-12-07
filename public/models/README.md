# Drop-in 3D Model Slot (`public/models/`)

1. Download any `.glb` model (for example, the CC-BY Tachikoma from Sketchfab:
   https://sketchfab.com/3d-models/tachikoma-efb456208579457fae7874944439c0f8).
2. Rename the file to **`tachikoma.glb`** and place it inside this folder:
   `C:\Users\Usuario\Desktop\portfolio-v2\public\models\tachikoma.glb`
3. Reload the page (`npm run dev` or rebuild with `npm run build`).

The Astro server automatically detects `tachikoma.glb`, loads it into React Three Fiber with offline Draco decompression (`/draco/`), auto-centers and scales it to fit the stage, and lets visitors toggle between your `.glb` model and the procedural Section 9 Optical Pod.

---

# Espacio para Modelo 3D (`.glb`)

1. Descarga tu modelo `.glb` (por ejemplo, el Tachikoma CC-BY de Sketchfab).
2. Renómbralo a **`tachikoma.glb`** y suéltalo aquí:
   `C:\Users\Usuario\Desktop\portfolio-v2\public\models\tachikoma.glb`
3. Recarga la página o vuelve a compilar: Astro lo detecta automáticamente, lo centra/escala en la escena 3D y habilita el selector en pantalla sin errores 404 si aún no lo colocas.
