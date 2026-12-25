function createVoiceSimulator({ samples, delayMs = 1200 }) {
  let timer = null;
  let sampleIndex = 0;
  let active = false;

  function stop(notify) {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    const wasActive = active;
    active = false;
    if (wasActive && notify) notify(false);
  }

  function start(notify, onTranscript) {
    stop(notify);
    active = true;
    notify(true);
    timer = setTimeout(() => {
      timer = null;
      active = false;
      notify(false);
      const transcript = samples[sampleIndex % samples.length];
      sampleIndex += 1;
      onTranscript(transcript);
    }, delayMs);
  }

  return { start, stop };
}

module.exports = { createVoiceSimulator };
