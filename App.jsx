import React, { useState } from 'react'
import Scanner from './components/Scanner.jsx'
import { recognizeImage } from './lib/ocr.js'
import { buildPdf } from './lib/pdf.js'

export default function App() {
  const [images, setImages] = useState([]) // {dataUrl, ocrText}
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  const addImage = (dataUrl) => {
    setImages(prev => [...prev, { dataUrl, ocrText: '' }])
  }

  const doOCR = async () => {
    setBusy(true)
    setStatus('Running OCR...')
    const updated = []
    for (let i = 0; i < images.length; i++) {
      setStatus(`OCR page ${i+1}/${images.length}...`)
      const text = await recognizeImage(images[i].dataUrl)
      updated.push({ ...images[i], ocrText: text })
    }
    setImages(updated)
    setBusy(false)
    setStatus('Done.')
  }

  const exportPDF = async () => {
    setBusy(true)
    setStatus('Building PDF...')
    const bytes = await buildPdf(images)
    const blob = new Blob([bytes], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'OpenScanLite.pdf'
    a.click()
    URL.revokeObjectURL(url)
    setBusy(false)
    setStatus('PDF downloaded.')
  }

  const clearAll = () => setImages([])

  return (
    <div className="container">
      <header>
        <h1>OpenScan Lite</h1>
        <p>No account. Offline OCR. Free.</p>
      </header>

      <Scanner onCapture={addImage} disabled={busy} />

      <section className="actions">
        <button onClick={doOCR} disabled={busy || images.length===0}>Run OCR</button>
        <button onClick={exportPDF} disabled={busy || images.length===0}>Export PDF</button>
        <button onClick={clearAll} disabled={busy || images.length===0} className="secondary">Clear</button>
      </section>

      <section className="pages">
        {images.map((img, idx) => (
          <div className="page" key={idx}>
            <img src={img.dataUrl} alt={`page-${idx+1}`} />
            <textarea placeholder="OCR text will appear here..." value={img.ocrText} readOnly />
          </div>
        ))}
      </section>

      <footer>
        <small>{busy ? status : 'Ready'}</small>
      </footer>
    </div>
  )
}