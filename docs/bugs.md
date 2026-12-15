# 已知问题与验收范围

2026-12-14 复核了公开源码 `6427d9cf` 与交稿构建 `a447e8a7` 的差异。以下两项硬件与仿真问题尚未修复。本文记录源码检查结论，未重新烧录或进行硬件测试。

<a id="type82"></a>
## 有线录制可能缺少 TYPE82 事件帧

**现象与影响**　重新综合后，开始和停止录制命令可能都收到成功回复，但电脑收不到有线演奏事件。此风险涉及录制回传，电脑本地采样试听不经过该链路。

**源码差异**　[comm_top.sv](../rtl/comm/comm_top.sv) 和 [transport_link.sv](../rtl/comm/transport_link.sv) 的 `perf_valid`、`perf_seq`、`perf_payload` 在交稿构建中是无默认值的输入线网。`6427d9cf` 将它们改回带零默认值的输入，同时移除了专用综合探针、测试台和运行脚本。

**为什么需要复核**　[2026-11-03 的回传报告](reports/2026-11-03_TYPE82回传链路修复.md)记录了 Gowin V1.9.12.04 在相关声明下将动态输入综合为常量的情况。相同测试中曾出现 RTL 发出 33 字节而综合网表发出 0 字节的差异。一般通信测试通过不足以说明这条链路可用。这里尚未确认当前整板位流一定出现该现象。

**复核依据**　[查看两版差异](https://github.com/rubbishbro/FPGA_IDC_2026/compare/a447e8a7...6427d9cf) · [历史测试脚本](https://github.com/rubbishbro/FPGA_IDC_2026/blob/a447e8a7585259891b60b1059a0de55bf4dff17d/sim/run_record_stream_gate.py)。验证时应对比 RTL 和综合网表的有线 UART 输出，核对起止帧、序号、有效载荷及 CRC，再检查板端录制与上位机导入。

<a id="board-sim"></a>
## 整板仿真仍引用旧目录

[run_board.py](../sim/run_board.py) 从旧目录 `FFT_spectrumshow/board/` 和旧文件 `rtl/router/tools/piano_flash.mem` 复制数据，干净检出后会缺少文件。当前显示表位于 [rtl_FFT/board/](../rtl_FFT/board/)，钢琴系数保存在 [eng0_piano.bin](../rtl/router/tools/coefficients/eng0_piano.bin)，后者需要转换为逐字节的十六进制文本。

此外，[整板测试台](../sim/unit/board/tb_instrument_board.sv)读取 `performance_resources.mem`，LED 模块会读取 `rtl/drivers/pad_led_tables/` 下的表。运行器尚未将这些资源放到仿真工作目录。可对照 [run_record_uart.py 的准备流程](../sim/run_record_uart.py)。暂时可独立运行[板级预检和模块测试](build.md)。

## 长笛实验预设的历史路径

[长笛示例](media/README.md)可直接试听。冻结的 [v1 清单](../python_monotor/modal_sim/presets/flute_soft_legato_v1/preset.json)包含迁移前的 `python/` 和 `FFT_results/` 路径及当时的模型指纹。当前目录不能直接通过其重渲染校验。复核该实验时请保留原始哈希，避免把新版模型结果当作当年的基线。

## 2026-11-04 交稿记录

交稿时整机联调和功能测试均已确认通过，原有验收事项当时已关闭。该结论对应当时的交付范围。

- [整机联调与功能验收记录](reports/2026-11-04_整机联调与功能验收.md)
- [上板功能验收汇总](上板测试.md)
- [构建指纹与交付范围](status.md)
- [历史问题与分阶段报告](reports/README.md)
