// Real-time bidirectional voice conversation session for Pico on SimuIDE Learn.
// Handles continuous speech recognition, interim transcripts, silence commit,
// barge-in interruption, cloud TTS (/api/tutor/speech) with Web Speech fallback,
// and automatic turn-taking resume. Runs in browsers and Node tests via DI.
(function () {
  "use strict";

  const STOP_COMMAND_RE = /^(?:stop|end|exit|close|quit)\s+(?:voice|call|listening|conversation|chat)\b|\b(?:goodbye|bye)\s+pico\b|^hang\s+up\b/i;

  function formatSpokenReply(text, maxChars = 360) {
    let clean = String(text || "");
    clean = clean.replace(/```[\s\S]*?```/g, " I've placed the updated code in the editor. ");
    clean = clean
      .replace(/^\s*#{1,6}\s+/gm, "")
      .replace(/^\s*[-*•]\s+/gm, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]*)`/g, "$1");
    if (globalThis.PicoCoach?.pronounce) {
      clean = globalThis.PicoCoach.pronounce(clean);
    }
    clean = clean.replace(/\s+/g, " ").trim();
    if (clean.length <= maxChars) return clean;
    const clipped = clean.slice(0, maxChars);
    const lastStop = Math.max(clipped.lastIndexOf(". "), clipped.lastIndexOf("! "), clipped.lastIndexOf("? "));
    if (lastStop > maxChars * 0.45) return clipped.slice(0, lastStop + 1).trim();
    const lastSpace = clipped.lastIndexOf(" ");
    return (lastSpace > maxChars * 0.5 ? clipped.slice(0, lastSpace) : clipped).trim() + "…";
  }

  function isStopCommand(transcript) {
    return STOP_COMMAND_RE.test(String(transcript || "").trim());
  }

  function normalizeHistory(messages, maxTurns = 10) {
    if (!Array.isArray(messages)) return [];
    const out = [];
    for (const msg of messages) {
      if (!msg || typeof msg.text !== "string") continue;
      const text = msg.text.trim().slice(0, 400);
      if (!text) continue;
      const role = msg.role === "user" ? "user" : (msg.role === "tutor" || msg.role === "assistant" || msg.role === "model" ? "model" : null);
      if (!role) continue;
      out.push({ role, text });
    }
    return out.slice(-maxTurns);
  }

  function createVoiceSession(opts = {}) {
    const {
      SpeechRecognitionCtor = (typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null),
      speechSynthesis = (typeof window !== "undefined" ? window.speechSynthesis : null),
      UtteranceCtor = (typeof window !== "undefined" ? window.SpeechSynthesisUtterance : null),
      fetchFn = (typeof fetch !== "undefined" ? fetch : null),
      createAudio = (src) => new Audio(src),
      lang = (typeof navigator !== "undefined" && navigator.language) || "en-US",
      silenceMs = 900,
      resumeDelayMs = 200,
      ttsTimeoutMs = 3000,
      ttsWatchdogMs = 15000,
      enableMicMeter = true,
      onAsk = async () => ({ text: "" }),
      onStateChange = () => {},
      onBeforeStart = () => {},
      onSpeakingChange = () => {},
      getHistory = () => [],
    } = opts;

    let state = "idle"; // 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused'
    let active = false;
    let paused = false;
    let muted = false;
    let cloudVoice = false;
    let cloudRetryAfter = 0;
    let interim = "";
    let finalBuffer = "";
    let lastError = null;
    let micLevel = 0;
    let turnSeq = 0;
    let speechSeq = 0;

    let recognition = null;
    let silenceTimer = null;
    let resumeTimer = null;
    let ttsTimer = null;
    let ttsAbort = null;
    let activeAudio = null;
    let activeObjectUrl = null;
    let activeUtterance = null;
    let stream = null;
    let audioCtx = null;
    let meterRaf = null;
    let meterTimer = null;

    function emit(extra = {}) {
      onStateChange({
        state,
        active,
        paused,
        muted,
        cloudVoice,
        interim,
        micLevel,
        error: lastError,
        ...extra,
      });
    }

    function setState(next, extra = {}) {
      state = next;
      emit(extra);
    }

    function clearSilenceTimer() {
      if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    }

    function clearResumeTimer() {
      if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
    }

    function stopRecognition() {
      clearSilenceTimer();
      const rec = recognition;
      recognition = null;
      if (!rec) return;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try { rec.abort ? rec.abort() : rec.stop(); } catch {}
    }

    function stopSpeech() {
      speechSeq++;
      if (ttsTimer) { clearTimeout(ttsTimer); ttsTimer = null; }
      if (ttsAbort) { try { ttsAbort.abort(); } catch {} ttsAbort = null; }
      if (activeAudio) {
        try { activeAudio.pause(); } catch {}
        activeAudio.onplaying = null;
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio = null;
      }
      if (activeObjectUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
        try { URL.revokeObjectURL(activeObjectUrl); } catch {}
      }
      activeObjectUrl = null;
      if (activeUtterance) {
        activeUtterance.onstart = null;
        activeUtterance.onend = null;
        activeUtterance.onerror = null;
        activeUtterance = null;
        try { speechSynthesis?.cancel(); } catch {}
      }
      onSpeakingChange(false);
    }

    function stopMicMeter() {
      if (meterRaf && typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(meterRaf);
        meterRaf = null;
      }
      if (meterTimer) { clearInterval(meterTimer); meterTimer = null; }
      if (stream) {
        try { stream.getTracks().forEach((t) => t.stop()); } catch {}
        stream = null;
      }
      if (audioCtx) {
        try { audioCtx.close?.(); } catch {}
        audioCtx = null;
      }
      micLevel = 0;
    }

    async function startMicMeter() {
      if (!enableMicMeter || stream) return;
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return;
      const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return;
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        audioCtx = new AC();
        const source = audioCtx.createMediaStreamSource(s);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const sample = () => {
          if (!active || !stream) return;
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / data.length);
          const nextLevel = Math.min(1, Number((rms * 4.5).toFixed(2)));
          if (Math.abs(nextLevel - micLevel) > 0.04) {
            micLevel = nextLevel;
            emit();
          }
          meterRaf = typeof requestAnimationFrame !== "undefined" ? requestAnimationFrame(sample) : null;
        };
        if (typeof requestAnimationFrame !== "undefined") meterRaf = requestAnimationFrame(sample);
        else meterTimer = setInterval(sample, 80);
      } catch {
        // Non-blocking: SpeechRecognition can still operate without the level meter.
      }
    }

    function scheduleResume() {
      clearResumeTimer();
      if (!active || paused) return;
      resumeTimer = setTimeout(() => {
        resumeTimer = null;
        if (active && !paused && state !== "thinking" && state !== "speaking") {
          beginListening();
        }
      }, resumeDelayMs);
    }

    function speakText(text, currentTurn) {
      return new Promise((resolve) => {
        const spoken = formatSpokenReply(text);
        if (!spoken || muted || !active || paused || currentTurn !== turnSeq) {
          resolve();
          return;
        }
        const ticket = ++speechSeq;
        const isCurrent = () => active && !paused && currentTurn === turnSeq && ticket === speechSeq;
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (ticket !== speechSeq) { resolve(); return; }
          if (ttsTimer) { clearTimeout(ttsTimer); ttsTimer = null; }
          if (activeObjectUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
            try { URL.revokeObjectURL(activeObjectUrl); } catch {}
          }
          activeObjectUrl = null;
          activeAudio = null;
          activeUtterance = null;
          onSpeakingChange(false);
          resolve();
        };

        const runLocal = () => {
          if (!isCurrent()) { finish(); return; }
          if (!speechSynthesis || !UtteranceCtor) { finish(); return; }
          let utt;
          try {
            utt = new UtteranceCtor(spoken);
          } catch {
            finish();
            return;
          }
          const voices = typeof speechSynthesis.getVoices === "function"
            ? speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang))
            : [];
          const picked = voices.find((v) => /Zira|Samantha|Hazel|Google US/i.test(v.name)) || voices.find((v) => v.localService) || voices[0];
          if (picked) utt.voice = picked;
          utt.lang = picked?.lang || lang;
          utt.rate = 1;
          utt.pitch = 1.06;
          utt.onstart = () => {
            if (settled || !isCurrent()) return;
            onSpeakingChange(true);
            setState("speaking");
          };
          utt.onend = finish;
          utt.onerror = finish;
          activeUtterance = utt;
          setState("speaking");
          ttsTimer = setTimeout(finish, ttsWatchdogMs);
          try {
            speechSynthesis.speak(utt);
          } catch {
            finish();
          }
        };

        const runCloud = async () => {
          if (!fetchFn || typeof URL === "undefined" || !URL.createObjectURL) {
            runLocal();
            return;
          }
          const controller = new AbortController();
          ttsAbort = controller;
          const reqTimer = setTimeout(() => controller.abort(), ttsTimeoutMs);
          try {
            const resp = await fetchFn("/api/tutor/speech", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ text: spoken.slice(0, 400) }),
              signal: controller.signal,
            });
            clearTimeout(reqTimer);
            if (!resp.ok) throw new Error("Cloud TTS unavailable");
            const blob = await resp.blob();
            if (!isCurrent()) { finish(); return; }
            const objUrl = URL.createObjectURL(blob);
            activeObjectUrl = objUrl;
            const audio = createAudio(objUrl);
            activeAudio = audio;
            audio.onplaying = () => {
              if (settled || !isCurrent()) return;
              onSpeakingChange(true);
              setState("speaking");
            };
            audio.onended = finish;
            audio.onerror = () => {
              if (settled || !isCurrent()) return;
              onSpeakingChange(false);
              clearTimeout(ttsTimer);
              cloudRetryAfter = Date.now() + 60000;
              activeAudio = null;
              if (activeObjectUrl) { try { URL.revokeObjectURL(activeObjectUrl); } catch {} activeObjectUrl = null; }
              runLocal();
            };
            ttsTimer = setTimeout(finish, ttsWatchdogMs);
            setState("speaking");
            await audio.play();
          } catch {
            clearTimeout(reqTimer);
            ttsAbort = null;
            if (!isCurrent()) { finish(); return; }
            cloudRetryAfter = Date.now() + 60000;
            runLocal();
          }
        };

        if (cloudVoice && Date.now() > cloudRetryAfter) void runCloud();
        else runLocal();
      });
    }

    async function commitUtterance(text) {
      const utterance = String(text || "").trim();
      finalBuffer = "";
      interim = "";
      clearSilenceTimer();
      if (!utterance || !active || paused) return;
      if (isStopCommand(utterance)) {
        stop({ reason: "ended-by-voice" });
        return;
      }
      const currentTurn = ++turnSeq;
      stopRecognition();
      lastError = null;
      setState("thinking", { lastTranscript: utterance });

      let reply = null;
      try {
        const history = normalizeHistory(getHistory());
        reply = await onAsk(utterance, { fromVoice: true, voiceMode: true, history });
      } catch {
        reply = { text: "Sorry, I hit an error answering that. Try again." };
      }
      if (!active || currentTurn !== turnSeq) return;
      if (paused) { setState("paused"); return; }

      const replyText = typeof reply === "string" ? reply : reply?.text;
      if (replyText && !muted) {
        await speakText(replyText, currentTurn);
      }
      if (!active || currentTurn !== turnSeq) return;
      if (paused) { setState("paused"); return; }
      setState("listening");
      scheduleResume();
    }

    function beginListening() {
      if (!active || paused || !SpeechRecognitionCtor) return;
      stopRecognition();
      interim = "";
      finalBuffer = "";
      const rec = new SpeechRecognitionCtor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.lang = lang;
      recognition = rec;
      setState("listening");

      rec.onresult = (event) => {
        if (recognition !== rec || !active || paused) return;
        let interimText = "";
        let addedFinal = false;
        const results = event?.results || [];
        const startIdx = typeof event?.resultIndex === "number" ? event.resultIndex : 0;
        for (let i = startIdx; i < results.length; i++) {
          const item = results[i];
          const text = item?.[0]?.transcript || "";
          if (item?.isFinal) {
            finalBuffer = (finalBuffer + " " + text).trim();
            addedFinal = true;
          } else {
            interimText += text;
          }
        }
        interim = (finalBuffer + " " + interimText).trim();
        emit();
        if (addedFinal && finalBuffer) {
          clearSilenceTimer();
          silenceTimer = setTimeout(() => {
            if (recognition === rec && finalBuffer) void commitUtterance(finalBuffer);
          }, silenceMs);
        }
      };

      rec.onerror = (event) => {
        if (recognition !== rec) return;
        const code = event?.error || "error";
        if (code === "aborted") return;
        if (code === "no-speech") {
          lastError = null;
          return;
        }
        if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") {
          lastError = `Microphone unavailable (${code}). Check browser mic permissions or type your question.`;
          stop({ preserveError: true });
          return;
        }
        lastError = `Voice recognition issue (${code}).`;
        emit();
      };

      rec.onend = () => {
        if (recognition !== rec) return;
        recognition = null;
        if (!active || paused || state !== "listening") return;
        if (finalBuffer) {
          void commitUtterance(finalBuffer);
          return;
        }
        scheduleResume();
      };

      try {
        rec.start();
      } catch {
        recognition = null;
        lastError = "Could not start voice input. Try again or type your question.";
        stop({ preserveError: true });
      }
    }

    function start() {
      if (active) return true;
      if (!SpeechRecognitionCtor) {
        lastError = "Real-time voice conversation is unavailable in this browser. Type your question below instead.";
        setState("idle", { unsupported: true });
        return false;
      }
      lastError = null;
      paused = false;
      active = true;
      onBeforeStart();
      void startMicMeter();
      beginListening();
      return true;
    }

    function stop({ preserveError = false, reason = null } = {}) {
      turnSeq++;
      clearResumeTimer();
      stopRecognition();
      stopSpeech();
      stopMicMeter();
      active = false;
      paused = false;
      interim = "";
      finalBuffer = "";
      if (!preserveError) lastError = null;
      setState("idle", { reason });
    }

    function interrupt() {
      if (!active) return;
      turnSeq++;
      clearResumeTimer();
      stopSpeech();
      paused = false;
      lastError = null;
      beginListening();
    }

    function togglePause() {
      if (!active) return;
      paused = !paused;
      if (paused) {
        turnSeq++;
        clearResumeTimer();
        stopRecognition();
        stopSpeech();
        interim = "";
        finalBuffer = "";
        setState("paused");
      } else {
        beginListening();
      }
    }

    function toggleMute() {
      muted = !muted;
      if (muted && state === "speaking") {
        stopSpeech();
        if (active && !paused) beginListening();
        return;
      }
      emit();
    }

    function setCloudVoice(enabled) {
      cloudVoice = Boolean(enabled);
      emit();
    }

    return {
      start,
      stop,
      interrupt,
      togglePause,
      toggleMute,
      setCloudVoice,
      getState: () => ({ state, active, paused, muted, cloudVoice, interim, micLevel, error: lastError }),
    };
  }

  globalThis.PicoVoiceSession = Object.freeze({
    createVoiceSession,
    formatSpokenReply,
    isStopCommand,
    normalizeHistory,
  });
})();
