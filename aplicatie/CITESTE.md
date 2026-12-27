# Vatra Stinsă ca aplicație pentru iPhone

Capacitor pune jocul într-o aplicație iOS. Codul jocului rămâne în rădăcina repo-ului și nu se schimbă aici: `www.mjs` îl copiază la fiecare build.

- **Build:** îl face GitHub Actions („Aplicatia iOS”) la fiecare push pe `pavel` sau `main` care atinge jocul. Fișierul e la rularea respectivă, jos, la Artifacts: `VatraStinsa-ipa`.
- **Instalare din Windows:** dezarhivează, conectează telefonul prin cablu, trage `VatraStinsa.ipa` în Sideloadly. Cu un Apple ID gratuit ține 7 zile. Reinstalează peste, fără să ștergi aplicația, altfel se pierde salvarea.
- **`appId` nu se schimbă**, altfel telefonul o vede ca pe altă aplicație, cu altă salvare.
- `npm run sync` merge doar pe Mac. Pe Windows ajunge `npm run www`.
