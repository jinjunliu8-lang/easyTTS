# GPT点读机

GPT点读机是一款给英语学习用的桌面浏览器扩展。在 ChatGPT 网页选中一个英文单词、短语或句子，点选区旁带黄眼睛的浮动胶囊，即可听到自然语速的美式英语朗读。音频由 Windows 或 macOS 本机的 Kokoro 82M 生成。

## 点读怎么用

1. 在 ChatGPT 的回复里选中 `attitude`，点击选区旁的小机器人，就能听这个词的发音。
2. 再试着选中一句完整的英文，例如 `You can start with a short sentence.`。点击机器人后，它旁边的声柱会随声音起伏。
3. 读句子时，点机器人暂停，再点从原位置继续。暂停时会保留声柱和当前位置，拖动声柱可以反复听同一小段。整句读完后，胶囊会自动缩回小机器人。读单词时只显示机器人，再次播放从头读。

## 首次安装

需要 Windows 10/11（x64）或 macOS，以及当前版本的桌面 Chrome 或 Edge。首次安装需要联网，模型文件约 337 MiB。

### 1. 下载并启动本地朗读服务

先下载并解压 GPT点读机，把整个文件夹放到一个固定位置，再安装 uv。 [下载 ZIP](https://github.com/jinjunliu8-lang/easyTTS/archive/refs/heads/main.zip) · [uv 安装指南](https://docs.astral.sh/uv/getting-started/installation/)

**Windows**

1. 在解压目录双击 **start-windows.cmd**。首次运行会安装 Python 依赖并下载模型。
2. 看到窗口显示 `easyTTS ready at http://127.0.0.1:8765` 后，保持窗口打开。要停止服务，关闭窗口即可。下次使用时再双击启动。

**macOS**

双击 **启动 easyTTS.command**，等终端显示 **easyTTS 已启动**。也可以在解压目录运行 `zsh "./启动 easyTTS.command"`。启动成功后可关闭终端，本地服务会随 macOS 用户登录启动。

### 2. 加载浏览器扩展

1. 在 Chrome 地址栏打开 `chrome://extensions/`，或在 Edge 打开 `edge://extensions/`。
2. 打开 **开发者模式**，点击 **加载未打包的扩展程序**。Edge 中对应按钮为 **加载解压缩的扩展**。
3. 选择解压目录下的 **`extension` 文件夹**。选对后，扩展管理页会显示已启用的 **GPT点读机**。
4. 刷新 ChatGPT 网页，选中回复中的英文，点击带黄眼睛的浮动胶囊。

## 常见问题

| 遇到的情况 | 怎么处理 |
| --- | --- |
| 选完英文没出现机器人 | 确认是在桌面浏览器的 ChatGPT 网页上选中回复里的英文，并确认 GPT点读机已启用，然后刷新页面。 |
| 点了机器人，提示无法连接本地服务 | 确认本地服务正在运行。Windows 请检查 `start-windows.cmd` 窗口是否打开及是否有错误。macOS 可重跑启动脚本，或查看 `~/Library/Logs/easyTTS/service.log`。 |
| 句子可以拖动，单词没有进度条 | 进度条用于句子和短语。单词点一下就能播放，再次播放从头读。 |
| 更新后页面还显示旧样式 | 把新版文件更新到原目录，在扩展管理页的 GPT点读机卡片上点 **重新加载**，再刷新 ChatGPT。 |

## 本地服务与隐私

点击机器人后，扩展只把选中的文字交给本机 `127.0.0.1:8765` 的朗读服务。一次最多 600 字符。最近 64 条生成的音频缓存在进程内存中。安装完成后，语音合成无需 API Key，也无需访问云端 TTS。

在 macOS 上，可运行 `launchctl bootout gui/$(id -u)/local.easytts.kokoro`。如需取消随登录启动，再从 `~/Library/LaunchAgents` 移除 `local.easytts.kokoro.plist`。

## 许可证

GPT点读机源码使用 MIT 许可证。工具栏图标源自 Lucide Volume 1，模型权重和运行依赖遵循各自的许可证。 [MIT 许可证](LICENSE) · [Lucide 许可证](extension/icons/LICENSE-Lucide.txt) · [Kokoro 模型](https://huggingface.co/hexgrad/Kokoro-82M) · [ONNX 推理库](https://github.com/thewh1teagle/kokoro-onnx)
