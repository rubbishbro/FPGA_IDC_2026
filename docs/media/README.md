# 试听与素材来源

| 片段 | 如何聆听 | 对应实现 |
| --- | --- | --- |
| [长笛连奏](flute-legato.mp3) | 留意相邻音之间的重叠和起音弯音。示例涵盖 D4 到 E5 之间的八个指定音高。 | [实验预设](../../python_monotor/modal_sim/presets/flute_soft_legato_v1/README.md) · [原始 WAV](../../python_monotor/results/presets/flute_soft_legato_v1/reference.wav) |
| [钢琴 A/B](piano-ab.mp3) | 同一 MIDI 70，A 为 0–5 秒，B 为 6–11 秒。比较敲击瞬间和松键后的衰减。 | [渲染程序](../../sim/render_piano_muted_compare.py) · [矩阵转换](../../rtl/router/tools/matrix_resources.py) |

两段都是 48 kHz 的离线渲染，未使用开发板录音。长笛实验预设未写入生产 Flash。钢琴 A 使用 64 个模态的浮点矩阵参考，B 从 48 个选中模态中静音 1 个不满足量化稳定性条件的模态。两段使用相同的激励、包络、琴体滤波与增益。MP3 适合试听，做数值比较请用脚本生成的 WAV 和报告。

## 复现钢琴对比

在仓库根目录使用独立的 Python 环境运行。输出写入 `build/piano_midi70_muted/`。

```bash
python3 -m pip install -r python_monotor/requirements.txt
python3 sim/render_piano_muted_compare.py
```

试听文件可用带 libmp3lame 的 FFmpeg 编码。以下命令将副本写入本地构建目录。

```bash
ffmpeg -i build/piano_midi70_muted/AB_compare.wav -map_metadata -1 -c:a libmp3lame -b:a 160k build/piano-ab.mp3
ffmpeg -i python_monotor/results/presets/flute_soft_legato_v1/reference.wav -map_metadata -1 -c:a libmp3lame -b:a 192k build/flute-legato.mp3
```

## 界面和第三方材料

[编辑器截图](midi-studio.png)来自本地 MIDI Studio 的巴赫九轨示例。曲谱录入者为 Andy Vaught，来源为 [Mutopia Project 的 BWV 1047](https://www.mutopiaproject.org/ftp/BachJS/BWV1047/brandenburg_2/)。[采样演奏说明](../web采样演奏.md)记录了节选方式和录音处理流程。

各目录的授权范围独立，例如[钢琴录音](../../music_resources/UprightPian/cc0.txt)、[AVL 鼓组](../../music_resources/avl-drumkits/LICENSE)、[侧栏字体](../../rtl_FFT/board/sidebar_font.LICENSE)和 [Flash 仿真模型](../../rtl/tb/router/vendor/w25q128/LICENSE)。再分发前请逐项确认授权。浏览器生成的本地采样不作为独立音源包发布。
