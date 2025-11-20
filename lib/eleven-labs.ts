export class ElevenLabsTranscriber {
  private ws: WebSocket | null = null
  private onTranscriptCallback?: (text: string) => void
  private onPartialCallback?: (text: string) => void

  async startStreaming(
    token: string,
    onCommitted: (text: string) => void,
    onPartial?: (text: string) => void
  ) {
    this.onTranscriptCallback = onCommitted
    this.onPartialCallback = onPartial

    const wsUrl = `wss://api.elevenlabs.io/v1/speech-to-text/realtime?model_id=scribe_v2_realtime&token=${token}&commit_strategy=manual&audio_format=pcm_16000&include_timestamps=true&vad_threshold=0.5`

    this.ws = new WebSocket(wsUrl)

    this.ws.onopen = () => {
      console.log("[v0] WebSocket connection established with Eleven Labs Scribe v2")
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        console.log("[v0] WebSocket message received:", data)

        if (data.message_type === "session_started") {
          console.log("[v0] Scribe v2 session started:", data)
        } else if (data.message_type === "committed_transcript") {
          // Committed transcription - final text
          if (data.text) {
            this.onTranscriptCallback?.(data.text)
          }
        } else if (data.message_type === "partial_transcript") {
          // Partial transcription - live preview
          if (data.text && this.onPartialCallback) {
            this.onPartialCallback(data.text)
          }
        } else if (data.message_type === "error" || data.message_type === "auth_error" || data.message_type === "quota_exceeded" || data.message_type === "input_error") {
          console.error("[v0] Scribe v2 error:", data)
        }
      } catch (error) {
        console.error("[v0] Error parsing WebSocket message:", error)
      }
    }

    this.ws.onerror = (error) => {
      console.error("[v0] WebSocket error:", error)
    }

    this.ws.onclose = (event) => {
      console.log("[v0] WebSocket connection closed:", event.code, event.reason)
    }

    // Wait for connection to open
    return new Promise<void>((resolve, reject) => {
      if (!this.ws) {
        reject(new Error("WebSocket not initialized"))
        return
      }

      const ws = this.ws
      const timeout = setTimeout(() => {
        reject(new Error("WebSocket connection timeout"))
      }, 10000)

      ws.addEventListener("open", () => {
        clearTimeout(timeout)
        resolve()
      })

      ws.addEventListener("error", () => {
        clearTimeout(timeout)
        reject(new Error("WebSocket connection failed"))
      })
    })
  }

  sendAudio(audioData: ArrayBuffer) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const uint8Array = new Uint8Array(audioData)
      const base64Audio = btoa(String.fromCharCode(...uint8Array))

      // Send in the correct Scribe v2 message format with message_type
      this.ws.send(
        JSON.stringify({
          message_type: "input_audio_chunk",
          audio_base_64: base64Audio,
          sample_rate: 16000,
        })
      )
    }
  }

  commit() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      // According to Eleven Labs Scribe v2 API, commit is sent as an empty JSON object
      this.ws.send(JSON.stringify({}))
    }
  }

  stop() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }
}
