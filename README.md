# easyTTS

在桌面版 ChatGPT 网页上选中英文单词或句子，点选区旁的小机器人，即可用 Mac 本机的 Kokoro 82M 朗读。默认是美式英语音色 `af_heart`、自然语速。

- 单词再次点读时从头播放。
- 句子和短语朗读时会出现一排随声音跳动的声柱。点机器人暂停或继续，拖动声柱可跳到句中的任意位置。

## 在 Mac 上安装

1. 下载或克隆本仓库。首次安装前请先安装 [uv](https://docs.astral.sh/uv/getting-started/installation/)。
2. 双击「启动 easyTTS.command」，或在项目目录运行 `./启动\ easyTTS.command`。首次运行需要联网安装 Python 依赖并下载约 337 MiB 的模型。此后本地朗读服务会随当前 macOS 用户登录启动。
3. 在桌面 Chrome 打开 `chrome://extensions`，或在 Edge 打开 `edge://extensions`。打开「开发者模式」，点击「加载未打包的扩展程序」，选择仓库内的 `extension` 文件夹。
4. 刷新 ChatGPT 网页，选中英文，再点选区旁的小机器人。

## 本地服务

扩展只在 ChatGPT 网页上显示点读控件。点击后，它将选中的文字发给本机 `127.0.0.1:8765` 的朗读服务。每次最多可读 600 字符。生成的音频缓存在进程内存中，最多保留最近 64 条。日常点读无需 API Key 或联网。

更新扩展后，在浏览器扩展页重新加载 easyTTS，再刷新 ChatGPT。若服务无法连接，重新运行启动脚本，或查看 `~/Library/Logs/easyTTS/service.log`。

要停止服务，可运行 `launchctl bootout gui/$(id -u)/local.easytts.kokoro`。如需取消随登录启动，再从 `~/Library/LaunchAgents` 移除 `local.easytts.kokoro.plist`。

## 许可证

easyTTS 源码使用 [MIT 许可证](LICENSE)。工具栏喇叭源自 Lucide Volume 1，原始许可见 [Lucide 许可证](extension/icons/LICENSE-Lucide.txt)。模型权重和运行依赖由安装脚本获取，分别遵循各自的许可证。

[Kokoro 权重与音色](https://huggingface.co/hexgrad/Kokoro-82M) · [ONNX 推理库与模型文件](https://github.com/thewh1teagle/kokoro-onnx)
