import React, { useRef, useState } from 'react'

export default function Scanner({ onCapture, disabled }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState('')

  const startCamera = async () => {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      setStreaming(true)
    } catch (e) {
      setError('Camera not available. Use file upload instead.')
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(t => t.stop())
      videoRef.current.srcObject = null
    }
    setStreaming(false)
  }

  const snap = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const w = video.videoWidth
    const h = video.videoHeight
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, w, h)
    // Basic enhancement: grayscale + contrast
    const img = ctx.getImageData(0, 0, w, h)
    for (let i = 0; i < img.data.length; i += 4) {
      const r = img.data[i], g = img.data[i+1], b = img.data[i+2]
      const gray = 0.299*r + 0.587*g + 0.114*b
      const enhanced = Math.max(0, Math.min(255, (gray - 128) * 1.2 + 128))
      img.data[i] = img.data[i+1] = img.data[i+2] = enhanced
    }
    ctx.putImageData(img, 0, 0)
    onCapture(canvas.toDataURL('image/jpeg', 0.92))
  }

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      onCapture(canvas.toDataURL('image/jpeg', 0.92))
    }
    img.src = URL.createObjectURL(file)
  }

  return (
    <div className="scanner">
      <div className="controls">
        {!streaming ? (
          <button onClick={startCamera} disabled={disabled}>Start Camera</button>
        ) : (
          <button onClick={stopCamera} className="secondary" disabled={disabled}>Stop Camera</button>
        )}
        <button onClick={snap} disabled={!streaming || disabled}>Capture</button>
        <label className="upload">
          <input type="file" accept="image/*" onChange={onFile} disabled={disabled} />
          Upload Image
        </label>
      </div>
      <video ref={videoRef} playsInline muted className="preview" />
      <canvas ref={canvasRef} style={{display:'none'}} />
      {error && <small className="error">{error}</small>}
    </div>
  )
}