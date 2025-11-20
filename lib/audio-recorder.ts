export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private audioChunks: Blob[] = []
  private stream: MediaStream | null = null
  private audioContext: AudioContext | null = null
  private processor: ScriptProcessorNode | null = null

  async start(onDataAvailable?: (data: Blob) => void) {
    try {
      // Request microphone access with 16kHz sample rate for Eleven Labs
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true, // Added automatic gain control to prevent clipping
          sampleRate: 16000,
        },
      })

      // Create AudioContext for processing real-time PCM audio
      this.audioContext = new AudioContext({ sampleRate: 16000 })
      const source = this.audioContext.createMediaStreamSource(this.stream)

      // Create processor for real-time audio chunks (for streaming to Eleven Labs)
      this.processor = this.audioContext.createScriptProcessor(8192, 1, 1) // Increased buffer size to 8192 for ~0.5 second chunks (more efficient per docs)

      this.processor.onaudioprocess = (e) => {
        if (onDataAvailable) {
          const inputData = e.inputBuffer.getChannelData(0)
          // Convert Float32Array to Int16Array (PCM format)
          const pcmData = new Int16Array(inputData.length)
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]))
            pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7fff
          }
          // Send PCM data as blob
          const blob = new Blob([pcmData.buffer], { type: "audio/pcm" })
          onDataAvailable(blob)
        }
      }

      source.connect(this.processor)
      this.processor.connect(this.audioContext.destination)

      // Also record full audio using MediaRecorder for final saving
      const options = { mimeType: "audio/webm" }
      this.mediaRecorder = new MediaRecorder(this.stream, options)

      this.audioChunks = []

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data)
        }
      }

      this.mediaRecorder.start(1000) // Collect data every second
      console.log("[v0] Recording started")
    } catch (error) {
      console.error("[v0] Error starting recording:", error)
      throw error
    }
  }

  stop(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error("No active recording"))
        return
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: "audio/webm" })
        console.log("[v0] Recording stopped, blob size:", audioBlob.size)

        // Clean up
        this.cleanup()
        resolve(audioBlob)
      }

      this.mediaRecorder.stop()
    })
  }

  private cleanup() {
    if (this.processor) {
      this.processor.disconnect()
      this.processor = null
    }
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop())
      this.stream = null
    }
  }

  getAudioChunks(): Blob[] {
    return this.audioChunks
  }
}
