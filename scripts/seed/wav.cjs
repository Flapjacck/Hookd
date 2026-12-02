function writeHeader(buffer, dataBytes, sampleRate) {
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataBytes, 4)
  buffer.write('WAVEfmt ', 8)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(sampleRate * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataBytes, 40)
}

function makeToneWav({ notes, seconds, sampleRate }) {
  if (!Array.isArray(notes) || notes.length === 0 || notes.some((n) => n <= 0)) {
    throw new Error('WAV notes must be positive frequencies')
  }
  const sampleCount = Math.round(seconds * sampleRate)
  const dataBytes = sampleCount * 2
  const wav = Buffer.alloc(44 + dataBytes)
  writeHeader(wav, dataBytes, sampleRate)
  const fadeSamples = Math.max(1, Math.round(sampleRate * 0.04))
  const samplesPerNote = sampleCount / notes.length

  for (let i = 0; i < sampleCount; i++) {
    const frequency = notes[Math.min(notes.length - 1, Math.floor(i / samplesPerNote))]
    const fadeIn = Math.min(1, i / fadeSamples)
    const fadeOut = Math.min(1, (sampleCount - 1 - i) / fadeSamples)
    const envelope = Math.max(0, Math.min(fadeIn, fadeOut))
    const sample = Math.round(Math.sin((2 * Math.PI * frequency * i) / sampleRate) * 9000 * envelope)
    wav.writeInt16LE(sample, 44 + i * 2)
  }
  return wav
}

module.exports = { makeToneWav }
