(() => {
  const host = document.createElement("easytts-control");
  const shadow = host.attachShadow({ mode: "open" });
  const capsuleHeight = 34;
  const expandedWidth = 154;
  const gap = 9;
  const viewportInset = 4;
  shadow.innerHTML = `
    <style>
      :host { all: initial; position: fixed; z-index: 2147483647;
        --lift: 4px; left: var(--anchor, 4px);
        opacity: 0; visibility: hidden; pointer-events: none;
        transform: translate(max(-100%, calc(4px - var(--anchor, 4px))), var(--lift));
        transition: opacity 135ms ease, transform 180ms ease, visibility 0s linear 180ms; }
      :host([data-visible]) { --lift: 0px; opacity: 1; visibility: visible;
        pointer-events: auto; transition-delay: 0s; }
      .controls { display: flex; align-items: center; contain: layout style;
        box-sizing: border-box; height: ${capsuleHeight}px; padding-inline: 4px;
        background: linear-gradient(145deg, #29272e, #17161b);
        border: 1px solid #514a56; border-radius: 999px;
        box-shadow: 0 3px 9px #16131c35; }
      .timeline { position: relative; display: grid; align-items: center;
        width: 104px; height: 26px; margin-inline: 5px 7px; opacity: 1;
        overflow: hidden;
        transition: width 280ms cubic-bezier(.2,.8,.25,1), margin 280ms cubic-bezier(.2,.8,.25,1),
          opacity 160ms ease 45ms, visibility 0s; }
      .timeline[hidden] { width: 0; margin-inline: 0; opacity: 0; visibility: hidden;
        transition-delay: 0s, 0s, 0s, 280ms; }
      .timeline:focus-within { outline: 1px solid #ffcb78; outline-offset: 1px; border-radius: 5px; }
      .bars { display: flex; align-items: center; justify-content: space-between; min-width: 104px; }
      .bars i { width: 2px; height: 3px; border-radius: 2px; background: #ac8050;
        transform: scaleY(var(--pulse, 1)); }
      .bars i[data-played] { background: #ffc36b; }
      input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0;
        opacity: 0; cursor: pointer; touch-action: none; }
      button { flex: 0 0 28px; width: 28px; height: 28px; padding: 0; display: grid; place-items: center;
        border: 0; background: transparent; cursor: pointer;
        transition: opacity 120ms ease, transform 110ms ease; }
      button:hover { opacity: .65; }
      button:active { transform: scale(.93); }
      button:focus-visible { outline: 1px solid #ffcb78; outline-offset: 2px; }
      svg { width: 24px; height: 24px; }
      .eye-motion { transform-origin: center; transform: scaleY(var(--eye-scale, 1)); }
      .expression { transform-origin: center; transition: transform 170ms ease-out; }
      button[data-phase="idle"]:hover .expression { transform: translateY(-1px) rotate(-7deg); }
      .eyes { transform-box: fill-box; transform-origin: center; }
      .eyes path { transition: d 210ms cubic-bezier(.2,.8,.25,1); }
      button[data-phase="idle"] .eyes { animation: blink 5.1s ease-in-out infinite; }
      button[data-phase="loading"] .eyes path { animation: thinking 680ms ease-in-out infinite alternate; }
      button[data-phase="loading"] .eyes path:nth-child(2) { animation-delay: -280ms; }
      button[data-phase="playing"] .eyes path:first-child {
        d: path("M8 5 L9.6 5 Q10.5 5 10.5 6 L10.5 18 Q10.5 19 9.6 19 L8 19 Q7 19 7 18 L7 6 Q7 5 8 5 Z"); }
      button[data-phase="playing"] .eyes path:last-child {
        d: path("M14.4 5 L16 5 Q17 5 17 6 L17 18 Q17 19 16 19 L14.4 19 Q13.5 19 13.5 18 L13.5 6 Q13.5 5 14.4 5 Z"); }
      button[data-phase="paused"] .eyes path:first-child {
        d: path("M9 5.6 L9 5.6 Q9.4 5.4 10 5.8 L13.4 8 Q13.4 12 13.4 16 L10 18.2 Q8.4 19.2 8.4 17.5 L8.4 6.5 Q8.4 5.8 9 5.6 Z"); }
      button[data-phase="paused"] .eyes path:last-child {
        d: path("M13.1 7.8 L13.1 7.8 Q13.2 7.8 13.3 7.9 L18 11 Q19.4 12 18 13 L13.3 16.1 Q13.2 16.2 13.1 16.2 L13.1 8 Q13.1 7.8 13.1 7.8 Z"); }
      button[data-word-stop] .eyes path:first-child {
        d: path("M8.5 6 L12.2 6 Q12.2 6 12.2 6.1 L12.2 17.9 Q12.2 18 12.2 18 L8.5 18 Q6 18 6 15.5 L6 8.5 Q6 6 8.5 6 Z"); }
      button[data-word-stop] .eyes path:last-child {
        d: path("M11.8 6 L15.5 6 Q18 6 18 8.5 L18 15.5 Q18 18 15.5 18 L11.8 18 Q11.8 18 11.8 17.9 L11.8 6.1 Q11.8 6 11.8 6 Z"); }
      @keyframes blink {
        0%, 78%, 85%, 92%, 100% { transform: scaleY(1); }
        81%, 88% { transform: scaleY(.16); }
      }
      @keyframes thinking { from { opacity: .42; } to { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) {
        :host, :host([data-visible]) { --lift: 0px; transition: none; }
        button, .timeline, .timeline[hidden], .expression, .eyes path { transition: none; }
        button:active { transform: none; }
        .eye-motion, button[data-phase="idle"]:hover .expression { transform: none; }
        button[data-phase] .eyes, button[data-phase] .eyes path { animation: none; }
      }
      output { position: absolute; right: 0; top: 37px; width: max-content; max-width: 240px;
        padding: 7px 9px; background: #202123; color: white; border-radius: 6px;
        font: 12px/1.4 system-ui, sans-serif; }
      :host([data-placement="above"]) output { top: auto; bottom: 39px; }
      output:empty { display: none; }
    </style>
    <div class="controls">
      <button type="button">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <g class="eye-motion">
            <g class="expression">
              <g class="eyes" fill="#ffc36b">
                <path d="M8.25 7.5 L8.25 7.5 Q10.4 7.5 10.4 9.65 L10.4 13.55 Q10.4 15.7 8.25 15.7 L8.25 15.7 Q6.1 15.7 6.1 13.55 L6.1 9.65 Q6.1 7.5 8.25 7.5 Z"/>
                <path d="M15.75 8 L15.75 8 Q17.9 8 17.9 10.15 L17.9 13.65 Q17.9 15.8 15.75 15.8 L15.75 15.8 Q13.6 15.8 13.6 13.65 L13.6 10.15 Q13.6 8 15.75 8 Z"/>
              </g>
            </g>
          </g>
        </svg>
      </button>
      <div class="timeline" hidden inert>
        <div class="bars" aria-hidden="true"></div>
        <input type="range" aria-label="朗读进度" min="0" max="1" step="0.01" value="0">
      </div>
    </div><output role="status"></output>`;
  const button = shadow.querySelector("button");
  const progress = shadow.querySelector("input");
  const timeline = shadow.querySelector(".timeline");
  const bars = Array.from({ length: 17 }, () => document.createElement("i"));
  shadow.querySelector(".bars").append(...bars);
  const status = shadow.querySelector("output");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let context;
  let analyser;
  let waveform;
  let eyeScale = 1;
  let source;
  let buffer;
  let offset = 0;
  let started = 0;
  let playbackFrame = 0;
  let resumeAfterDrag = false;
  let scrubPointer = null;
  let hasProgress = false;
  let playedBars = 0;
  let selected = "";
  let phase = "idle";
  let generation = 0;
  let dragging = false;
  let frame = 0;

  function render(next) {
    phase = next;
    button.dataset.phase = next;
    button.toggleAttribute("data-word-stop", next === "playing" && !hasProgress);
    const label = {
      idle: "朗读选中的英文",
      loading: "取消朗读",
      playing: hasProgress ? "暂停朗读" : "停止朗读",
      paused: "继续朗读",
    }[next];
    button.title = label;
    button.setAttribute("aria-label", label);
    eyeScale = 1;
    button.style.removeProperty("--eye-scale");
    for (const bar of bars) bar.style.removeProperty("--pulse");
  }

  function position() {
    return source ? Math.min(buffer.duration, offset + context.currentTime - started) : offset;
  }

  function setTimelineVisible(visible) {
    timeline.inert = !visible;
    timeline.hidden = !visible;
  }

  function updateProgress() {
    const seconds = position();
    if (Math.abs(progress.valueAsNumber - seconds) >= .01) {
      progress.valueAsNumber = seconds;
    }
    const count = Math.round(seconds / Number(progress.max) * bars.length);
    for (let index = Math.min(playedBars, count); index < Math.max(playedBars, count); index++) {
      bars[index].toggleAttribute("data-played", index < count);
    }
    playedBars = count;
  }

  function animatePlayback() {
    if (hasProgress) updateProgress();
    if (!reduceMotion.matches) {
      analyser.getFloatTimeDomainData(waveform);
      let energy = 0;
      for (const sample of waveform) energy += sample * sample;
      const target = 1 + Math.min(.4, Math.sqrt(energy / waveform.length) * 2.8);
      eyeScale += (target - eyeScale) * (target > eyeScale ? .56 : .22);
      const scale = eyeScale.toFixed(2);
      if (button.style.getPropertyValue("--eye-scale") !== scale) {
        button.style.setProperty("--eye-scale", scale);
      }
      if (hasProgress) {
        const samplesPerBar = Math.floor(waveform.length / bars.length);
        bars.forEach((bar, index) => {
          const start = index * samplesPerBar;
          let peak = 0;
          for (let sample = start; sample < start + samplesPerBar; sample++) {
            peak = Math.max(peak, Math.abs(waveform[sample]));
          }
          const pulse = (1 + Math.min(3.3, peak * 10)).toFixed(2);
          if (bar.style.getPropertyValue("--pulse") !== pulse) bar.style.setProperty("--pulse", pulse);
        });
      }
    }
    if (hasProgress || !reduceMotion.matches) {
      playbackFrame = requestAnimationFrame(animatePlayback);
    }
  }

  function stopSource() {
    cancelAnimationFrame(playbackFrame);
    if (!source) return;
    source.onended = null;
    source.stop();
    source.disconnect();
    source = null;
  }

  function cancel() {
    generation++;
    stopSource();
    offset = 0;
    buffer = null;
    hasProgress = false;
    scrubPointer = null;
    resumeAfterDrag = false;
    setTimelineVisible(false);
    updateProgress();
    render("idle");
  }

  function playFromOffset() {
    if (offset >= buffer.duration) offset = 0;
    if (hasProgress) setTimelineVisible(true);
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);
    source.onended = () => {
      source.disconnect();
      source = null;
      cancelAnimationFrame(playbackFrame);
      offset = 0;
      setTimelineVisible(false);
      updateProgress();
      render("idle");
    };
    started = context.currentTime;
    source.start(0, offset);
    render("playing");
    animatePlayback();
  }

  function pause() {
    offset = position();
    stopSource();
    updateProgress();
    render("paused");
  }

  function seek(seconds) {
    const wasPlaying = Boolean(source);
    stopSource();
    offset = Math.min(buffer.duration, Math.max(0, seconds));
    updateProgress();
    if (wasPlaying && offset < buffer.duration) playFromOffset();
    else if (phase !== "paused") render("paused");
  }

  function scrubAt(event) {
    const rect = progress.getBoundingClientRect();
    seek(((event.clientX - rect.left) / rect.width) * buffer.duration);
  }

  progress.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !hasProgress) return;
    event.preventDefault();
    event.stopPropagation();
    resumeAfterDrag = Boolean(source);
    if (source) pause();
    scrubPointer = event.pointerId;
    progress.setPointerCapture(event.pointerId);
    scrubAt(event);
  });
  progress.addEventListener("pointermove", event => {
    if (event.pointerId === scrubPointer) scrubAt(event);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    progress.addEventListener(type, event => {
      if (event.pointerId !== scrubPointer) return;
      scrubPointer = null;
      if (type === "pointerup") scrubAt(event);
      if (resumeAfterDrag && offset < buffer.duration) playFromOffset();
      resumeAfterDrag = false;
    });
  }
  progress.addEventListener("input", () => {
    if (hasProgress) seek(Number(progress.value));
  });

  function placeCapsule(rects) {
    // Use the complete visible selection and the expanded player footprint.
    const firstTop = Math.min(...rects.map(rect => rect.top));
    const lastBottom = Math.max(...rects.map(rect => rect.bottom));
    const firstLeft = Math.min(...rects.map(rect => rect.left));
    const lastRight = Math.max(...rects.map(rect => rect.right));
    const last = rects.at(-1);
    const rightEdge = innerWidth - viewportInset;
    const bottomEdge = innerHeight - viewportInset;
    const above = firstTop - gap - capsuleHeight;
    const below = lastBottom + gap;
    let anchor = Math.min(Math.max(last.right, viewportInset), rightEdge);
    let top = above;
    let placement = "above";

    if (above < viewportInset) {
      if (below + capsuleHeight <= bottomEdge) {
        top = below;
        placement = "below";
      } else {
        top = Math.max(viewportInset, Math.min(last.top, bottomEdge - capsuleHeight));
        placement = "side";
        const leftAnchor = firstLeft - gap;
        const rightAnchor = lastRight + gap + expandedWidth;
        if (leftAnchor >= viewportInset + expandedWidth) anchor = leftAnchor;
        else if (rightAnchor <= rightEdge) anchor = rightAnchor;
        else return false;
      }
    }

    host.dataset.placement = placement;
    host.style.top = top + "px";
    host.style.setProperty("--anchor", anchor + "px");
    return true;
  }

  function update() {
    if (dragging) return;
    const selection = window.getSelection();
    const text = selection?.toString().trim() ?? "";
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const editable = range?.commonAncestorContainer;
    const element = editable?.nodeType === Node.ELEMENT_NODE ? editable : editable?.parentElement;
    const rects = range?.getClientRects();
    const visible = rects && Array.from(rects).filter(r =>
      r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight &&
      r.right > 0 && r.left < innerWidth);
    const eligible = visible?.length && /[A-Za-z]/.test(text) && !element?.closest("input, textarea, [contenteditable]:not([contenteditable=false])");
    const next = eligible ? text : "";
    if (next !== selected) {
      selected = next;
      cancel();
      status.textContent = "";
    }
    host.toggleAttribute("data-visible", Boolean(next) && placeCapsule(visible));
  }

  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }

  button.addEventListener("pointerdown", event => event.preventDefault());
  button.addEventListener("click", async event => {
    event.stopPropagation();
    if (phase === "playing" && hasProgress) {
      pause();
      return;
    }
    if (phase === "loading" || phase === "playing") {
      cancel();
      return;
    }
    if (buffer && hasProgress) {
      playFromOffset();
      return;
    }
    status.textContent = "";
    if (selected.length > 600) {
      status.textContent = "请选中不超过 600 字符的英文。";
      return;
    }
    const current = ++generation;
    render("loading");
    try {
      if (!context) {
        context = new AudioContext();
        analyser = context.createAnalyser();
        analyser.fftSize = 512;
        analyser.connect(context.destination);
        waveform = new Float32Array(analyser.fftSize);
      }
      await context.resume();
      const result = await chrome.runtime.sendMessage({ type: "easytts:speak", text: selected });
      if (current !== generation) return;
      if (result.error) throw new Error(result.error);
      const decoded = await context.decodeAudioData(Uint8Array.fromBase64(result.wav).buffer);
      if (current !== generation) return;
      buffer = decoded;
      const words = selected.match(/[A-Za-z]+(?:['’‑-][A-Za-z]+)*/g) ?? [];
      hasProgress = words.length > 1;
      if (hasProgress) progress.max = String(buffer.duration);
      playFromOffset();
    } catch (error) {
      if (current !== generation) return;
      render("idle");
      status.textContent = error.message?.includes("easyTTS") || error.message?.includes("无法朗读")
        ? error.message : "朗读失败，请刷新网页后重试。";
    }
  });

  document.addEventListener("selectionchange", schedule);
  document.addEventListener("pointerdown", event => {
    if (event.target !== host && event.button === 0) dragging = true;
  }, true);
  for (const event of ["pointerup", "pointercancel", "blur"]) {
    window.addEventListener(event, () => { dragging = false; schedule(); }, true);
  }
  window.addEventListener("scroll", schedule, true);
  window.addEventListener("resize", schedule);
  reduceMotion.addEventListener("change", () => {
    if (phase !== "playing") return;
    cancelAnimationFrame(playbackFrame);
    render("playing");
    animatePlayback();
  });
  render("idle");
  document.documentElement.append(host);
})();
