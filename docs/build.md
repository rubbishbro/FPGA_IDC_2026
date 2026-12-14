# 构建、联机与验证

[项目首页](../README.md) · [当前源码注意事项](bugs.md) · [验收快照](status.md) · [English quick start](../README.en.md)

以下命令从仓库根目录运行，使用 Bash 语法。只想听示例可以直接[下载模型试听](media/README.md)。使用电脑端编辑器也无需 Gowin 工具或 FPGA。

## 1. 检查工程

| 目标 | 所需环境 | 检查内容 |
| --- | --- | --- |
| 生产源与引脚 | Python 3 | 源清单、顶层、端口和约束 |
| 资源校验 | Python 3、NumPy | Flash 文件大小、结构、参数和哈希 |
| 编辑器 | Node.js 20+、npm | 语法、MIDI、串口协议与 UI 逻辑 |
| 通信与控制 | Python 3、Icarus Verilog 13（含 vvp） | 通信单元和控制环测试 |

```bash
python3 rtl/platform/tang_mega_138k_pro/check_board.py
python3 sim/check_performance_resources.py
npm --prefix web/midi-editor run check
npm --prefix web/midi-editor test
python3 sim/run_comm.py
python3 sim/run_control_loop.py
```

2026-12-14 在源码 `6427d9cf` 上复核，板级预检覆盖 97 个生产文件和 51 个端口，资源镜像为 1,576,960 字节，Web 测试 96 项、通信测试 8 项、控制环 15 组均通过。上述检查不覆盖综合后的有线录制链路或板上运行，见[录制回传风险](bugs.md#type82)。

## 2. 生成板级工程

目标为 Tang Mega 138K Pro，器件 `GW5AST-LV138FPG676AES`、版本 B。需要支持该器件的 Gowin EDA，确保 `gw_sh` 在 PATH 中。构建脚本先校验资源，再按 [sources.f](../rtl/platform/tang_mega_138k_pro/sources.f) 加入源码和约束。

| 项目 | 文件 |
| --- | --- |
| SystemVerilog 顶层 | [instrument_board_top.sv](../rtl/platform/tang_mega_138k_pro/instrument_board_top.sv) |
| 引脚、时钟和时序 | [CST](../rtl/platform/tang_mega_138k_pro/instrument_board.cst) · [SDC](../rtl/platform/tang_mega_138k_pro/instrument_board.sdc) · [外设引脚表](contracts/板级引脚.md) |
| 构建与验收 | [build.tcl](../rtl/platform/tang_mega_138k_pro/build.tcl) · [check_board.py](../rtl/platform/tang_mega_138k_pro/check_board.py) |

如果 NumPy 安装在虚拟环境中，先激活环境。脚本会强制创建工程，请为每次构建选择新的输出目录。以下两种模式任选一种。

```bash
export BOARD_PYTHON="$(command -v python3)"
export INSTRUMENT_BUILD_DIR="$PWD/build/run-$(date +%Y%m%d-%H%M%S)"
# 只做综合
BOARD_PNR=0 gw_sh rtl/platform/tang_mega_138k_pro/build.tcl
```

如需完整布局布线及脚本中的时序检查，运行以下命令。

```bash
export BOARD_PYTHON="$(command -v python3)"
export INSTRUMENT_BUILD_DIR="$PWD/build/pnr-$(date +%Y%m%d-%H%M%S)"
BOARD_PNR=1 gw_sh rtl/platform/tang_mega_138k_pro/build.tcl
```

完整流程成功时日志中会出现 `INSTRUMENT_BOARD_TIMING_ACCEPTED`，报告位于输出目录内的 `acceptance.json`。位流目录为 `instrument_board/impl/pnr/`。时序检查失败时，脚本会将位流标记为 `.fs.UNVALIDATED`。构建脚本不执行下载。

## 3. 连接硬件

1. 按[板级引脚表](contracts/板级引脚.md)核对压力垫、串口、LCD 和音频输出连接。开发板之外还需要相应的外围电路。
2. 核对位流与[资源清单](../rtl/router/tools/performance/resources.json)。固件区起点为 `0x000000`，音色区起点为 `0x800000`，使用 [resources.bin](../rtl/router/tools/performance/resources.bin)。写入第二个文件时保留第一个文件所在区域，避免整片擦除。
3. 在板端选择有线或蓝牙 MIDI 来源，浏览器将「播放输出」切到「FPGA · 串口」。用右侧「属性 / 串口」连接对应端口。有线为 115200 8N1，蓝牙为 9600 8N1，使用 [v1 协议](contracts/通信协议约定.md)。
4. 先用当前乐器已加载的一个音高验证出声，再试和弦。切换乐器后核对[键位和音域](web采样演奏.md#自定义压力垫键位)。上位机发送计数只反映主机写入量。
5. 有线录制回传的是演奏事件，未提供 PCM 或 WAV 上传。开始和停止命令都应答成功也可能缺失事件帧，详见[已知问题](bugs.md#type82)。

## 4. 进一步仿真

安装 Questa 并设置 `QSIM_INI` 指向含所需仿真库映射的 `modelsim.ini`，将 `vlib`、`vlog`、`vsim` 加入 PATH。按需选择专项入口。

```bash
python3 sim/run_router_midi.py
python3 sim/run_audio.py
python3 sim/run_flash_ref.py
```

[整板仿真入口](../sim/run_board.py)仍有[旧路径和测试资源问题](bugs.md#board-sim)。上面的专项仿真和 Gowin 构建流程依据代码整理，本次未运行。交稿构建的时序与实板结果单列在[验收快照](status.md)中。
