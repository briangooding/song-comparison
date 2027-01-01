# Signal / Compare

A small, local-first audio reference comparison tool. Load multiple WAV or MP3 files and compare their waveform, average spectrum, loudness, level and stereo image in one view.

## Run it

No build step or package install is required.

1. Clone or download this repository.
2. Open `index.html` in a current browser. If your browser restricts local-file access, serve the folder with any static file server and open its local URL.
3. Select **Add audio** and choose two or more WAV or MP3 files. Use **ON/OFF** on a source to toggle it into or out of the comparison while keeping it loaded; use **×** to remove it, or **Clear all** to reset. Full filenames are shown in source cards, chart legends and result rows.

Files are decoded and analyzed in the browser with the Web Audio API. Audio is not uploaded or sent to a service. Large files need enough browser memory for their decoded audio buffers.

## Windows desktop download

The Windows desktop app is packaged as a standalone portable `.exe` with a pear app icon; it does not install Electron separately. After the GitHub Actions build finishes, download it from the latest **Build Windows app** run under **Artifacts**: [Windows builds](https://github.com/briangooding/song-comparison/actions/workflows/build-windows.yml). The app works offline and keeps audio on your computer.

To build it locally, install Node.js 24 or newer, then run:

```sh
npm install
npm run dist:win
```

The portable executable is written to `dist/`. It includes the same WAV/MP3 analysis interface, including file drag-and-drop.

## What it shows

- **Spectrum analyzer:** overlaid, averaged short-time magnitude spectra.
- **Waveform:** overlaid mono-summed waveform previews. Drag across the plot to zoom to a section shared proportionally across files; use **Reset zoom** or double-click to return to the full view.
- **Peak and level:** sample peak in dBFS, estimated true peak in dBTP, full-file RMS and an RMS-derived VU-style level.
- **Loudness:** a per-file integrated loudness estimate in LUFS.
- **Dynamics:** an estimated 400 ms block-level spread (95th percentile minus 10th percentile), shown in dB.
- **Stereo field:** a mid/side goniometer-style plot for stereo material. Mono material is plotted as dual mono.
- **Exports: PNG report with plots and measurements; CSV table with one row per audio file.

## Measurement notes

This is a lightweight visual comparison aid, not a standards-certified loudness meter.

- Loudness uses 400 ms blocks, averages channels to mono, applies a -70 dBFS absolute floor and a relative gate 10 LU below the ungated estimate, then applies a -0.691 offset. It does not implement the full ITU-R BS.1770 K-weighting and channel weighting, so treat the LUFS value as an estimate.
- True peak starts with the sample peak and checks three Catmull–Rom interpolated points between adjacent samples (4× sampling). It is an estimate, not a standards-grade oversampled true-peak detector.
- RMS is calculated across the complete file after channels are averaged. The VU-style number is RMS +3 dB, a simple display convention rather than a time-constant VU meter.
- The DR figure is the difference between the 95th and 10th percentiles of 400 ms block RMS levels. It is a simple dynamics estimate, not EBU R 128 Loudness Range (LRA) or a standardized dynamic-range measurement.
- The plotted spectrum uses a 2048-sample Hann window at up to 48 evenly spaced positions per file. Its frequency bins are logarithmically spaced from 20 Hz to 20 kHz, with labeled 100 Hz, 500 Hz, 2 kHz, 4 kHz and 10 kHz ticks; the level axis is a compact display scale.
- Stereo field points are sampled across the file and plotted from mid (L+R) and side (L−R) components.

## Compatibility

Requires a modern desktop or mobile browser with Web Audio API support and a browser decoder for the selected file. WAV is widely supported; MP3 support depends on the browser. The file picker accepts WAV and MP3 extensions, and actual decoding errors are reported in the page.

## Development

The app is a single static `index.html` file with no external runtime dependencies. Use the sun/moon control in the header to switch between dark and light themes; the choice is saved in browser local storage. Use **Export PNG** for a chart and measurements report, or **Export CSV** for a per-file measurement table. There is no automated test suite currently. A basic manual check is to load representative mono and stereo WAV/MP3 files, confirm that each source receives a distinct color and updates all plots/readouts, remove a source, clear all sources, and try an unsupported or malformed audio file to check the error message. Resize the page to check the responsive layout.

See [CHANGELOG.md](CHANGELOG.md) for release notes.
