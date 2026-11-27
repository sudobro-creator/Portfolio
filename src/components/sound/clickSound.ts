/* ================================================================
   CLICK SOUND

   A handgun-style "click-clack" (like a slide being racked),
   generated with the Web Audio API and run through a
   compressor, so no audio file needs to be downloaded.
================================================================ */

let audioContext: AudioContext | null = null;

let noiseBuffer: AudioBuffer | null = null;

let output: AudioNode | null = null;


/*
 * Build the shared pieces once: a short burst of white
 * noise for the metal transient, and the output chain
 * (master volume → compressor → speakers).
 */

function setup(context: AudioContext) {
  const length =
    Math.floor(context.sampleRate * 0.05);

  noiseBuffer =
    context.createBuffer(1, length, context.sampleRate);

  const data =
    noiseBuffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }


  const compressor =
    context.createDynamicsCompressor();

  compressor.threshold.value = -26;
  compressor.knee.value = 4;
  compressor.ratio.value = 12;
  compressor.attack.value = 0.001;
  compressor.release.value = 0.06;


  const master =
    context.createGain();

  master.gain.value = 0.55;

  master
    .connect(compressor)
    .connect(context.destination);

  output = master;
}


/*
 * One metallic click: a filtered noise snap,
 * a short high "ping" of metal, and a low body thump.
 */

function metalClick(
  context: AudioContext,
  start: number,
  pitch: number,
  level: number
) {
  if (!noiseBuffer || !output) {
    return;
  }


  // Snap

  const noise =
    context.createBufferSource();

  noise.buffer = noiseBuffer;

  const bandpass =
    context.createBiquadFilter();

  bandpass.type = "bandpass";
  bandpass.frequency.value = pitch;
  bandpass.Q.value = 1.4;

  const snapGain =
    context.createGain();

  snapGain.gain.setValueAtTime(0.0001, start);
  snapGain.gain.exponentialRampToValueAtTime(level, start + 0.001);
  snapGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.03);

  noise
    .connect(bandpass)
    .connect(snapGain)
    .connect(output);

  noise.start(start);
  noise.stop(start + 0.05);


  // Metal ping

  const ping =
    context.createOscillator();

  ping.type = "triangle";
  ping.frequency.setValueAtTime(pitch * 1.6, start);

  const pingGain =
    context.createGain();

  pingGain.gain.setValueAtTime(0.0001, start);
  pingGain.gain.exponentialRampToValueAtTime(level * 0.35, start + 0.001);
  pingGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.02);

  ping
    .connect(pingGain)
    .connect(output);

  ping.start(start);
  ping.stop(start + 0.03);


  // Body thump

  const body =
    context.createOscillator();

  body.type = "sine";
  body.frequency.setValueAtTime(190, start);
  body.frequency.exponentialRampToValueAtTime(90, start + 0.03);

  const bodyGain =
    context.createGain();

  bodyGain.gain.setValueAtTime(0.0001, start);
  bodyGain.gain.exponentialRampToValueAtTime(level * 0.6, start + 0.002);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.04);

  body
    .connect(bodyGain)
    .connect(output);

  body.start(start);
  body.stop(start + 0.05);
}


export function playClickSound() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    audioContext ??= new AudioContext();

    /*
     * Browsers start the context suspended
     * until the visitor interacts with the page.
     */

    if (audioContext.state === "suspended") {
      void audioContext.resume();
    }

    if (!output) {
      setup(audioContext);
    }


    const now =
      audioContext.currentTime;

    // "Click" (slide back), then a sharper "clack" (slide forward).

    metalClick(audioContext, now, 2600, 0.9);
    metalClick(audioContext, now + 0.055, 3400, 1);
  } catch {
    /*
     * Sound is a nice-to-have.
     * Never let it break navigation.
     */
  }
}
