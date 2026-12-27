# easyTTS

easyTTS 是一款给英语学习用的桌面浏览器扩展。在 ChatGPT 网页选中一个英文单词、短语或句子，点选区旁的黄色小机器人，即可听到自然语速的美式英语朗读。音频由 Mac 本机的 Kokoro 82M 生成。

## 点读怎么用

1. 在 ChatGPT 的回复里选中 `attitude`，点击选区旁的小机器人，就能听这个词的发音。
2. 再试着选中一句完整的英文，例如 `You can start with a short sentence.`。点击机器人后，它旁边的声柱会随声音起伏。
3. 读句子时，点机器人暂停，再点从原位置继续。拖动声柱可以跳到句子中间，反复听同一小段。读单词时只显示机器人，再次播放从头读。

## 首次安装

需要一台 Mac、桌面版 Chrome 或 Edge，以及 uv。首次安装需要联网，模型文件约 337 MiB。

### 1. 下载并启动本地朗读服务

1. 下载并解压 easyTTS，把解压后的整个文件夹放到一个固定位置。 [下载 ZIP](https://github.com/jinjunliu8-lang/easyTTS/archive/refs/heads/main.zip)
2. 如果还没有 uv，先按照官方指南安装。 [uv 安装指南](https://docs.astral.sh/uv/getting-started/installation/)
3. 在解压目录双击 **启动 easyTTS.command**，等终端显示 **easyTTS 已启动**。也可以在终端进入该目录后运行：

   ```sh
   zsh "./启动 easyTTS.command"
   ```

首次启动会安装依赖并下载模型。服务配置完成后，可以关闭终端窗口。此后登录 macOS 时，本地服务会自动启动。

### 2. 加载浏览器扩展

1. 在 Chrome 地址栏打开 `chrome://extensions/`，或在 Edge 打开 `edge://extensions/`。
2. 打开 **开发者模式**，点击 **加载未打包的扩展程序**。Edge 中对应按钮为 **加载解压缩的扩展**。
3. 选择解压目录下的 **`extension` 文件夹**。选对后，扩展管理页会显示已启用的 **easyTTS**。
4. 刷新 ChatGPT 网页，选中回复中的英文，点击黄色小机器人。

## 常见问题

| 遇到的情况 | 怎么处理 |
| --- | --- |
| 选完英文没出现机器人 | 确认是在桌面浏览器的 ChatGPT 网页上选中回复里的英文，并确认 easyTTS 已启用，然后刷新页面。 |
| 点了机器人，提示无法连接本地服务 | 再运行一次 **启动 easyTTS.command**，等出现启动成功提示。若仍失败，可查看 `~/Library/Logs/easyTTS/service.log`。 |
| 句子可以拖动，单词没有进度条 | 进度条用于句子和短语。单词点一下就能播放，再次播放从头读。 |
| 更新后页面还显示旧样式 | 把新版文件更新到原目录，在扩展管理页的 easyTTS 卡片上点 **重新加载**，再刷新 ChatGPT。 |

## 本地服务与隐私

点击机器人后，扩展只把选中的文字交给本机 `127.0.0.1:8765` 的朗读服务。一次最多 600 字符。最近 64 条生成的音频缓存在进程内存中。安装完成后，语音合成无需 API Key，也无需访问云端 TTS。

要停止服务，可运行 `launchctl bootout gui/$(id -u)/local.easytts.kokoro`。如需取消随登录启动，再从 `~/Library/LaunchAgents` 移除 `local.easytts.kokoro.plist`。

## 许可证

easyTTS 源码使用 MIT 许可证。工具栏图标源自 Lucide Volume 1，模型权重和运行依赖遵循各自的许可证。 [MIT 许可证](LICENSE) · [Lucide 许可证](extension/icons/LICENSE-Lucide.txt) · [Kokoro 模型](https://huggingface.co/hexgrad/Kokoro-82M) · [ONNX 推理库](https://github.com/thewh1teagle/kokoro-onnx)
