chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message.type !== "easytts:speak" || sender.id !== chrome.runtime.id) return;
  read(message.text).then(reply, () => {
    reply({ error: "无法连接本地朗读服务，请确认 easyTTS 已启动。" });
  });
  return true;
});

async function read(text) {
  const response = await fetch("http://127.0.0.1:8765/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-EasyTTS": "1" },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) return { error: "这段文字暂时无法朗读，请稍后重试。" };
  const bytes = new Uint8Array(await response.arrayBuffer());
  return { wav: bytes.toBase64() };
}
