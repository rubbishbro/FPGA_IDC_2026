# FPGA 模态合成电子乐器

🏆 **全国三等奖** · 2026 年全国大学生嵌入式芯片与系统设计竞赛 · FPGA 创新设计赛道

[**网页演示**](https://rubbishbro.github.io/FPGA_IDC_2026/) · [音色对比](https://rubbishbro.github.io/FPGA_IDC_2026/#listen) · [English](README.en.md) · [上板与仿真](docs/build.md) · [MIDI 编辑器](docs/web采样演奏.md) · [设计文档](docs/README.md) · [验收记录](docs/status.md)

这件乐器为[高云赛题二](https://www.gowinsemi.com.cn/university/match2026)而设计。按下 4×4 压力垫上的不同位置选音，改变按压力度控制强弱，也可以用 MIDI 演奏。Tang Mega 138K Pro 上的 SystemVerilog 电路逐采样计算振动、衰减和混响，LCD 同步显示波形和频谱。

**16 声部复音 · 12 个音色预设 · 358 个音高与鼓件资源 · 50 MHz 核心时钟**

[![双手演奏压力垫，左侧 LCD 实时显示吉他波形。点击观看有声实机演示](docs/media/live-demo.gif)](https://rubbishbro.github.io/FPGA_IDC_2026/#live)

**[▶ 实机演奏 · 29 秒原声](https://rubbishbro.github.io/FPGA_IDC_2026/#live)**　前 8 秒用自定义键位弹奏吉他旋律，随后切换长笛、小号、弦乐和鼓组。左侧 LCD 从时域波形切换到频谱。

## 没有开发板也能试

只想听演奏可直接[打开网页](https://rubbishbro.github.io/FPGA_IDC_2026/)。要自己编辑和播放 MIDI，准备 Node.js 20+、npm、Python 3 和支持 MP3、FLAC 的 libsndfile。浏览器试听用的 WAV 由仓库内的录音生成，首次运行需要执行 `build:samples`。前端无需安装 npm 依赖。

```bash
git clone --depth 1 https://github.com/rubbishbro/FPGA_IDC_2026.git
cd FPGA_IDC_2026
npm --prefix web/midi-editor run build:samples
npm --prefix web/midi-editor run dev
```

1. 在 Chrome 或 Edge 打开 <http://127.0.0.1:5173/>，播放输出选「电脑乐器采样」。
2. 展开左侧「轨道」，点击「加载巴赫合奏示例」，再按空格播放。
3. 等待 87 段录音加载完成，试试将小号轨道独奏，再取消独奏听合奏。按 Esc 清音。

转换成功时终端会显示 `393 recorded pitches`。想连接开发板，先读[构建与联机步骤](docs/build.md)，再配置[压力垫键位](docs/web采样演奏.md#自定义压力垫键位)。

![MIDI Studio 正在电脑上播放巴赫《第二勃兰登堡协奏曲》示例，左侧是轨道，右侧是音高与力度](docs/media/midi-studio.png)

*上图为电脑采样试听。九轨合奏使用本地录音。板端演奏时，16 个声部共享当前选中的音色。*

## 合成模型试听

[试听长笛连奏（19 秒）](https://raw.githubusercontent.com/rubbishbro/FPGA_IDC_2026/main/docs/media/flute-legato.mp3)　|　[对比两种钢琴合成算法（11 秒）](https://raw.githubusercontent.com/rubbishbro/FPGA_IDC_2026/main/docs/media/piano-ab.mp3)

两段音频都由离线模型生成。钢琴片段先播放 ENG0 矩阵参考，再播放 ENG1 定点递推，间隔 1 秒。长笛采用实验性连奏预设。[查看参数与复现步骤](docs/media/README.md)

## 一个音符怎样变成声音

```mermaid
flowchart LR
    P["压力垫 / MIDI"] --> V["16 声部调度"]
    F["Flash 音色参数"] --> E["ENG0 或 ENG1"]
    V --> E
    E --> M["包络、混音与效果"]
    M --> A["音频 FIFO"]
    A --> D["I2S / PT8211"]
    M --> B["显示 FIFO"]
    B --> L["LCD 波形、FFT 与极坐标"]
```

| 合成引擎 | 每个采样做什么 | 可选音色 |
| --- | --- | --- |
| [ENG0](rtl/router/engines/eng0.sv) | 用 2×2 矩阵更新每个振动模态的状态 | 钢琴、吉他 |
| [ENG1](rtl/router/engines/eng1.sv) | 用 ABC 系数和前两个状态做定点二阶递推 | 长笛、小号、大提琴、小提琴、双簧管、鼓组、班卓琴、曼陀林，以及另一版钢琴和吉他 |

板端从 Flash 加载系数。录音用于[离线提取参数和模型验证](python_monotor/README.md)。实际采样率为 48.828125 kHz，与 48 kHz 参考模型相比，音高约高 29.6 音分。

## 从哪里读代码

| 想了解 | 入口 |
| --- | --- |
| 整板如何连接 | [顶层](rtl/platform/tang_mega_138k_pro/instrument_board_top.sv) · [系统集成](rtl/platform/tang_mega_138k_pro/instrument_system.sv) · [引脚](docs/contracts/板级引脚.md) |
| 复音和音色 | [声部路由](rtl/router/voice_router.sv) · [激励与音色](docs/contracts/激励与音色前端.md) · [音色清单](rtl/router/tools/performance/resources.json) |
| 音频与画面 | [音频输出](rtl/audio/) · [FFT 与 LCD](rtl_FFT/src/) · [合唱预设](docs/contracts/合唱预设.md) |
| MIDI、通信和录制 | [Web 编辑器](web/midi-editor/) · [协议](docs/contracts/通信协议约定.md) · [键位与演奏指引](docs/contracts/自定义键位与演奏指引.md) |
| 复现实验和比赛资料 | [构建与验证](docs/build.md) · [报告索引](docs/reports/README.md) · [IDC 赛题](reference_agent_readfirst/competition_requements_most_important.md) |

## 版本与使用范围

> **已知问题**　重新综合后，有线录制可能收到命令应答却缺少 TYPE82 演奏事件。整板仿真脚本还引用了旧资源路径。详见[影响范围与复核依据](docs/bugs.md)。

[2026-11-04 验收记录](docs/status.md)对应当时的交稿版本，板级构建基于 `a447e8a7`。仓库包含 RTL、约束、音色资源和测试。构建位流、本地鸿蒙工程及浏览器生成的 WAV 不随源码分发。

仓库尚未指定统一许可。录音、字体、器件模型等第三方材料各有使用条件，详见[素材说明](docs/media/README.md)。
