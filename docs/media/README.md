# 试听与素材来源

## 实机演奏

[播放 29 秒演奏视频](https://rubbishbro.github.io/FPGA_IDC_2026/#live) · [下载 MP4](https://raw.githubusercontent.com/rubbishbro/FPGA_IDC_2026/main/docs/media/live-demo.mp4)

- **00:00–00:08**　使用自定义键位在 4×4 压力垫上弹奏吉他旋律，左侧 LCD 显示时域波形。
- **00:08–00:29**　依次试听长笛、小号、大提琴、小提琴、双簧管、鼓组和班卓琴，观察各音色的频谱。

选自团队参赛视频的 01:02.15–01:09.87 和 01:14.87–01:36.32。保留拍摄原声，切点处做短淡入淡出。首页动图为第一段的静音预览。

## 离线模型试听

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


## 网页演示维护

[在线演示](https://rubbishbro.github.io/FPGA_IDC_2026/)由独立的 `gh-pages` 分支发布。更新时，将本目录的 `index.html`、`stage.css`、`stage.js`、`peaks.js`、`stage.jpg`、`live-demo.mp4`、两段 MP3 和 `.nojekyll` 同步到该分支根目录。不要把工程录音库、测试数据或调试记录复制到网站。

从本目录执行 `python3 -m http.server 8107 --bind 127.0.0.1`，用浏览器打开 <http://127.0.0.1:8107/>。检查两个视频章节、三种试听、跳转与自动停止。波形包络按各片段的峰值归一化，纵轴做平方根压缩，仅用于定位。听感比较使用音频本身的增益。
