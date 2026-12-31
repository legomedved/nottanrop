# Printed jar, Mandelykke 350 g (sketch, 31 Dec 2026, waiting for Lego's yes)

Lego: the first printed jar is the quality wanted for all products; orange ribbon (0.7–0.8 cm) instead of string and tag; the real lid label with seal strip, batch number and date by hand in thin black marker.

- Drawing: Magnific `Do9cTRNpcl` (`orig.png`, 768×1024), cut-out `8a2eBnhIrU` (`utklipp.png`).
- Lid: Lego's real die-cut label, Canva `DAHcw7IcpJY` (Cashewdrøm, exported 1200×2400 as `lokk-ekte.png`), ring recoloured to Mandelykke orange.
- `reparer.py` takes away string and tag → `forstorr.js` enlarges 3× (npm: `@upscalerjs/esrgan-thick`, `@tensorflow/tfjs`, `tfjs-backend-wasm`; run three parts: `node forstorr.js rep.raw stor 768 1024 <0|1|2> 3`, about 3 min) → `lokk.js` lid label and handwriting → `komp.py` ribbon, lid, print.
- Batch numbers run from 113.127 and up (Lego, 31 Dec 2026: "one of the latest"); the lid shows 113.127. The date "31.12.27" is still a placeholder. The ribbon's 50 units assume a jar about 80 mm wide.
- `masla.js` draws the small bow (Lego: "very simple and not grandious"); run it before `komp.py`. Position, tilt and size are its four arguments.
