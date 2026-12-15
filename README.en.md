# FPGA Modal Synthesizer

🏆 **National Third Prize** · FPGA Innovation Design Track, 2026 National Collegiate Embedded Chip and System Design Competition

[**Live demo**](https://rubbishbro.github.io/FPGA_IDC_2026/) · [Compare engines](https://rubbishbro.github.io/FPGA_IDC_2026/#listen) · [中文](README.md) · [Build guide](docs/build.md) · [Design documents](docs/README.md) · [Known issues](docs/bugs.md)

A pressure pad or MIDI note starts a bank of resonators on a **Gowin Tang Mega 138K Pro**. SystemVerilog computes each audio sample on the FPGA. The LCD shows the waveform, FFT spectrum and polar view as you play.

Built for [Gowin’s second challenge](https://www.gowinsemi.com.cn/university/match2026), the instrument uses a 4×4 pressure pad grid to control pitch and dynamics.

**16 voices · 12 selectable presets · 358 pitched notes and drum entries · 50 MHz core**

[![Playing the 4×4 pressure pads with a live waveform on the LCD. Open the video for sound.](docs/media/live-demo.gif)](https://rubbishbro.github.io/FPGA_IDC_2026/#live)

**[▶ Watch the hardware demo with sound · 29 s](https://rubbishbro.github.io/FPGA_IDC_2026/#live)** — The first eight seconds show a guitar phrase on a custom pad layout. Listen for the switch to flute, trumpet, strings and drums as the LCD changes from waveform to spectrum.

## Try it without hardware

[Watch the performance or compare the engines](https://rubbishbro.github.io/FPGA_IDC_2026/) in a browser without installing anything. To edit and play MIDI locally, install Node.js 20+, npm, Python 3 and libsndfile with FLAC and MP3 support. The first command after cloning converts the bundled recordings to local WAV files. No npm packages are required.

```bash
git clone --depth 1 https://github.com/rubbishbro/FPGA_IDC_2026.git
cd FPGA_IDC_2026
npm --prefix web/midi-editor run build:samples
npm --prefix web/midi-editor run dev
```

Open <http://127.0.0.1:5173/> in Chrome or Edge. Leave the output on **电脑乐器采样** (local samples), expand **轨道** (tracks) on the left, choose **加载巴赫合奏示例** (load Bach ensemble) and press Space. The demo loads 87 of the 393 locally generated samples. Press Esc to stop all notes.

![MIDI Studio playing the nine-track Brandenburg Concerto No. 2 example locally](docs/media/midi-studio.png)

*The browser plays local instrument samples for this nine-track demo. The FPGA shares one selected preset across 16 voices.*

## Listen to the offline models

[Listen to the flute phrase (19 s)](https://raw.githubusercontent.com/rubbishbro/FPGA_IDC_2026/main/docs/media/flute-legato.mp3) · [Compare two piano engines (11 s)](https://raw.githubusercontent.com/rubbishbro/FPGA_IDC_2026/main/docs/media/piano-ab.mp3)

Both clips are offline model renders. The piano plays MIDI note 70 twice, first with the ENG0 matrix reference and then with the ENG1 fixed-point recurrence. The flute uses an experimental eight-note preset. [Audio sources and reproduction](docs/media/README.md)

## Inside the instrument

| Area | Implementation |
| --- | --- |
| [ENG0](rtl/router/engines/eng0.sv) | A 2×2 state matrix updates each mode for piano and guitar. |
| [ENG1](rtl/router/engines/eng1.sv) | Fixed-point second-order recurrence for flute, trumpet, cello, violin, oboe, drums, banjo, mandolin and alternate piano and guitar presets. |
| [Routing](rtl/router/voice_router.sv) | Pressure pads and MIDI drive the voices. [Flash resources](rtl/router/tools/performance/resources.json) supply model parameters. |
| [Audio](rtl/audio/) and [display](rtl_FFT/src/) | Separate PCM FIFOs feed I2S/PT8211 audio and LCD visualization. The actual 48.828125 kHz sample rate raises pitch by about 29.6 cents relative to the 48 kHz model. |
| [Python models](python_monotor/README.md) | Parameter extraction from recordings, offline rendering and comparison with RTL output. |

## Verify and build

From the repository root, run the following checks with Python 3, NumPy and Node.js. The last two commands also require Icarus Verilog and vvp.

```bash
python3 rtl/platform/tang_mega_138k_pro/check_board.py
python3 sim/check_performance_resources.py
npm --prefix web/midi-editor run check
npm --prefix web/midi-editor test
python3 sim/run_comm.py
python3 sim/run_control_loop.py
```

Use Gowin EDA with the GW5AST-LV138FPG676AES device, revision B. The [build script](rtl/platform/tang_mega_138k_pro/build.tcl) creates a project for [instrument_board_top](rtl/platform/tang_mega_138k_pro/instrument_board_top.sv). Select a fresh output directory for each run.

```bash
export BOARD_PYTHON="$(command -v python3)"
export INSTRUMENT_BUILD_DIR="$PWD/build/pnr-$(date +%Y%m%d-%H%M%S)"
BOARD_PNR=1 gw_sh rtl/platform/tang_mega_138k_pro/build.tcl
```

Use `BOARD_PNR=0` for synthesis only. For a full run, look for `INSTRUMENT_BOARD_TIMING_ACCEPTED` and inspect `acceptance.json`. The build does not program the board. See the [pin map](docs/contracts/板级引脚.md) and [build guide](docs/build.md) before connecting peripherals.

The [v1 protocol](docs/contracts/通信协议约定.md) uses wired UART at 115200 8N1 or Bluetooth at 9600 8N1. Wired recording returns performance events. PCM upload is unavailable.

## Version notes

The [November 4, 2026 acceptance record](docs/status.md) refers to a build from `a447e8a7`. Two limitations apply to the later source snapshot `6427d9cf`.

- [Wired recording](docs/bugs.md#type82) may acknowledge commands without transmitting TYPE82 events after synthesis. The dedicated gate-level regression is absent from this snapshot.
- [Full-board simulation](docs/bugs.md#board-sim) references old memory paths and lacks some runtime fixtures.

Generated bitstreams, the local HarmonyOS project and browser-generated WAVs are excluded. No repository-wide license has been specified. Check the [third-party notices](docs/media/README.md) before redistributing materials.
