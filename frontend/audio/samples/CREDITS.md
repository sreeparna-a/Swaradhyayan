# Sound credits

All instrument sounds in Swaradhyayan are recordings, not synthesized. Sources and licences:

| Sound | Folder | Source | Licence |
|---|---|---|---|
| Tabla strokes (Dha, Dhin, Dhi, Na, Ti, Tin, Ta, Ge, Ga, Ke, Tun, Dhun) | `tabla/` | **Naad** by Oormi Creations — https://github.com/oormicreations/naad (`Bol/` folder, real recorded strokes) | MIT (see `LICENSE-naad-MIT.txt`) |
| Harmonium notes | `harmonium/` | **"Harmonium samples – all keys and drones"** by *donyaquick*, Freesound #330410, via https://github.com/Itamal/tonejs-instruments | CC BY 3.0 — attribution required |
| Sitar notes | `sitar/` | **FluidR3 GM** SoundFont (Frank Wen), pre-rendered per note by https://github.com/gleitz/midi-js-soundfonts | MIT |
| Tanpura drone loop | `drone/` | Cut from this project's own `C Scale Tanpura.mp3` | project's own recording |

## What was done to the recordings
- **Tabla**: leading silence trimmed, take-to-take loudness matched, short fade-outs, and **re-tuned down ~2.9 semitones** (resampled 16/19) so the dayan sits on Sa = 261.2 Hz, in tune with the C-scale tanpura. Source dayan fundamental measured ≈ 310 Hz.
- **Harmonium**: slow bellows attack trimmed, 6 s kept, level-matched, MP3 mono. Each note's measured tuning (≈ +7 cents vs A=440) is stored in `manifest.json` and corrected at playback.
- **Sitar**: trimmed, level-matched, MP3 mono.
- **Playback**: swaras are pitched in just intonation from Sa = 261.23 Hz (the measured tonic of the tanpura recording) by small playback-rate changes of the nearest real note.

## Not included
Real vocal and bansuri/sarangi recordings. Research datasets such as Saraga (MTG-UPF) or the Tabla Solo dataset have restricted/non-commercial licences and are hosted outside GitHub, so they were not bundled.
