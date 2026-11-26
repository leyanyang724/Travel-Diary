import { useState, useRef, useEffect } from 'react'

function Camera({ photo, onPhotoChange }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const activeRef = useRef(true)

  const [cameraOpen, setCameraOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    activeRef.current = true

    return () => {
      activeRef.current = false
      streamRef.current?.getTracks().forEach(track => {
        track.stop()
      })
    }
  }, [])

  useEffect(() => {
    if (cameraOpen && videoRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [cameraOpen])

  // Open device camera
  async function openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('Camera is not supported.')
      return
    }

    setLoading(true)
    setStatus('')
    setReady(false)

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment'
          },
          audio: false
        })

      if (!activeRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }

      streamRef.current = stream
      setCameraOpen(true)
      setStatus('Camera is ready to start.')

    } catch (error) {
      setStatus('Unable to open camera: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Close device camera
  function closeCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop()
      })

      streamRef.current = null
    }

    setCameraOpen(false)
    setReady(false)
  }

  // Take a photo
  function takePhoto() {
    const video = videoRef.current

    if (!video || !video.videoWidth) {
      setStatus('Please wait for the camera.')
      return
    }

    const canvas = document.createElement('canvas')

    const scale = Math.min(1, 1200 / video.videoWidth)

    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)

    const context = canvas.getContext('2d')

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    )

    const image = canvas.toDataURL('image/jpeg', 0.8)

    onPhotoChange(image)

    closeCamera()

    setStatus('Photo captured successfully!')
  }

  // Upload a local photo
  function uploadPhoto(event) {
    const file = event.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setStatus('Please select an image file.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatus('Please select an image smaller than 10 MB.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      onPhotoChange(reader.result)
      closeCamera()
      setStatus('Photo uploaded successfully!')
    }

    reader.onerror = () => {
      setStatus('Unable to read this image.')
    }

    reader.readAsDataURL(file)

    event.target.value = ''
  }

  // Remove the selected photo
  function removePhoto() {
    onPhotoChange(null)
    setStatus('Photo removed.')
  }

  return (
    <div className="photo-section">

      <label>Travel Photo (Optional)</label>

      {!cameraOpen && (
        <button
          type="button"
          className="camera-button"
          onClick={openCamera}
          disabled={loading}
        >
          {loading ? 'Opening Camera...' : '📷 Open Camera'}
        </button>
      )}

      {cameraOpen && (
        <div className="camera-preview">

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            onCanPlay={() => setReady(true)}
          />

          <div className="camera-actions">

            <button
              type="button"
              className="capture-button"
              onClick={takePhoto}
              disabled={!ready}
            >
              Take Photo
            </button>

            <button
              type="button"
              className="close-camera-button"
              onClick={closeCamera}
            >
              Close Camera
            </button>

          </div>

        </div>
      )}

      <label className="upload-label">

        Upload Photo

        <input
          type="file"
          accept="image/*"
          onChange={uploadPhoto}
          disabled={loading}
        />

      </label>

      {photo && (
        <div className="photo-preview">

          <img
            src={photo}
            alt="Travel photo preview"
          />

          <button
            type="button"
            className="remove-photo-button"
            onClick={removePhoto}
          >
            Remove Photo
          </button>

        </div>
      )}

      {status && (
        <p className="camera-status" role="status">
          {status}
        </p>
      )}

    </div>
  )
}

export default Camera