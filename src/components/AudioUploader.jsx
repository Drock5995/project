import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Music, AlertCircle, CheckCircle } from 'lucide-react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8003/api'

const AudioUploader = ({ onUpload, isProcessing, setIsProcessing }) => {
  const [uploadStatus, setUploadStatus] = useState(null)
  const [error, setError] = useState(null)

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return

    setIsProcessing(true)
    setError(null)
    setUploadStatus('uploading')

    try {
      const formData = new FormData()
      formData.append('audio', file)

      const response = await axios.post(`${API_BASE_URL}/upload-audio`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          setUploadStatus(`uploading-${percentCompleted}`)
        }
      })

      if (response.data.success) {
        setUploadStatus('success')
        onUpload(file, response.data)
      } else {
        throw new Error(response.data.error || 'Upload failed')
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Upload failed')
      setUploadStatus('error')
    } finally {
      setIsProcessing(false)
    }
  }, [onUpload, setIsProcessing])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.flac', '.m4a', '.aac']
    },
    maxFiles: 1,
    disabled: isProcessing
  })

  const getStatusIcon = () => {
    if (uploadStatus === 'success') return <CheckCircle className="h-8 w-8 text-green-500" />
    if (uploadStatus === 'error') return <AlertCircle className="h-8 w-8 text-red-500" />
    if (uploadStatus?.startsWith('uploading')) return <Music className="h-8 w-8 text-blue-500 animate-pulse" />
    return <Upload className="h-8 w-8 text-gray-400" />
  }

  const getStatusText = () => {
    if (uploadStatus === 'success') return 'Audio uploaded successfully!'
    if (uploadStatus === 'error') return 'Upload failed'
    if (uploadStatus?.startsWith('uploading')) {
      const progress = uploadStatus.split('-')[1]
      return `Uploading... ${progress}%`
    }
    return isDragActive ? 'Drop your audio file here' : 'Drag & drop an audio file here, or click to select'
  }

  const getProgressWidth = () => {
    if (uploadStatus?.startsWith('uploading')) {
      const progress = uploadStatus.split('-')[1]
      return `${progress}%`
    }
    return '0%'
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Audio File</h2>
        <p className="text-gray-600">
          Support for MP3, WAV, FLAC, M4A, and AAC files
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer
          transition-all duration-300 upload-area
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${isProcessing ? 'cursor-not-allowed opacity-50' : ''}
          ${uploadStatus === 'success' ? 'border-green-500 bg-green-50' : ''}
          ${uploadStatus === 'error' ? 'border-red-500 bg-red-50' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-4">
          {getStatusIcon()}
          
          <div>
            <p className="text-lg font-medium text-gray-900">
              {getStatusText()}
            </p>
            {error && (
              <p className="text-sm text-red-600 mt-2">{error}</p>
            )}
          </div>

          {uploadStatus?.startsWith('uploading') && (
            <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
              <div 
                className="bg-blue-600 h-2 rounded-full progress-bar"
                style={{ width: getProgressWidth() }}
              />
            </div>
          )}

          <div className="text-sm text-gray-500">
            <p>Maximum file size: 100MB</p>
            <p>Supported formats: MP3, WAV, FLAC, M4A, AAC</p>
          </div>
        </div>
      </div>

      {uploadStatus === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <h3 className="text-sm font-medium text-green-800">Upload Successful</h3>
              <p className="text-sm text-green-600">
                Your audio file has been processed and is ready for lyric synchronization.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Tips for best results:</h3>
        <ul className="text-sm text-blue-600 space-y-1">
          <li>• Use high-quality audio files for better beat detection</li>
          <li>• Clear vocals help with automatic lyric synchronization</li>
          <li>• Avoid heavily compressed or low-bitrate files</li>
        </ul>
      </div>
    </div>
  )
}

export default AudioUploader