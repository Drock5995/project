import React, { useState } from 'react'
import { Download, Play, Share, RotateCcw, CheckCircle } from 'lucide-react'

const API_BASE_URL = 'http://localhost:8003/api'

const VideoPreview = ({ generatedVideo, audioFile }) => {
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadComplete, setDownloadComplete] = useState(false)

  const downloadVideo = async () => {
    setIsDownloading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/download/${generatedVideo.video_filename}`)
      const blob = await response.blob()
      
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = generatedVideo.video_filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      setDownloadComplete(true)
      setTimeout(() => setDownloadComplete(false), 3000)
    } catch (error) {
      console.error('Download failed:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  const shareVideo = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Lyric Video',
          text: 'Check out this lyric video I created!',
          url: `${API_BASE_URL}/preview/${generatedVideo.video_filename}`
        })
      } catch (error) {
        console.error('Share failed:', error)
      }
    } else {
      // Fallback: copy link to clipboard
      navigator.clipboard.writeText(`${API_BASE_URL}/preview/${generatedVideo.video_filename}`)
      alert('Video link copied to clipboard!')
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Lyric Video is Ready!</h2>
        <p className="text-gray-600">
          Preview your video and download it when you're satisfied
        </p>
      </div>

      {/* Success Message */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-center space-x-3">
          <CheckCircle className="h-8 w-8 text-green-500" />
          <div>
            <h3 className="text-lg font-medium text-green-800">Video Generated Successfully!</h3>
            <p className="text-green-600">
              Your lyric video has been created and is ready for preview and download.
            </p>
          </div>
        </div>
      </div>

      {/* Video Preview */}
      <div className="bg-black rounded-lg overflow-hidden">
        <video
          controls
          className="w-full h-auto"
          poster="/api/static/video-placeholder.jpg"
        >
          <source 
            src={`${API_BASE_URL}/preview/${generatedVideo.video_filename}`} 
            type="video/mp4" 
          />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Video Info */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-3">Video Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Original Audio:</span>
            <p className="font-medium">{audioFile?.name}</p>
          </div>
          <div>
            <span className="text-gray-500">Video File:</span>
            <p className="font-medium">{generatedVideo.video_filename}</p>
          </div>
          <div>
            <span className="text-gray-500">Format:</span>
            <p className="font-medium">MP4 (H.264)</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={downloadVideo}
          disabled={isDownloading}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {downloadComplete ? (
            <>
              <CheckCircle className="h-5 w-5" />
              <span>Downloaded!</span>
            </>
          ) : (
            <>
              <Download className="h-5 w-5" />
              <span>{isDownloading ? 'Downloading...' : 'Download Video'}</span>
            </>
          )}
        </button>

        <button
          onClick={shareVideo}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          <Share className="h-5 w-5" />
          <span>Share Video</span>
        </button>

        <button
          onClick={() => window.location.reload()}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          <RotateCcw className="h-5 w-5" />
          <span>Create Another</span>
        </button>
      </div>

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Tips for sharing your video:</h3>
        <ul className="text-sm text-blue-600 space-y-1">
          <li>• Upload to YouTube, TikTok, or Instagram for maximum reach</li>
          <li>• Add relevant hashtags and descriptions</li>
          <li>• Consider creating multiple versions with different styles</li>
          <li>• Share the original audio credit if it's not your own music</li>
        </ul>
      </div>

      {/* Technical Details */}
      <details className="bg-gray-50 rounded-lg p-4">
        <summary className="cursor-pointer font-medium text-gray-900 mb-2">
          Technical Details
        </summary>
        <div className="text-sm text-gray-600 space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <strong>Video Codec:</strong> H.264
            </div>
            <div>
              <strong>Audio Codec:</strong> AAC
            </div>
            <div>
              <strong>Container:</strong> MP4
            </div>
            <div>
              <strong>Compatibility:</strong> All major platforms
            </div>
          </div>
          <p className="mt-2">
            This video format is optimized for web sharing and is compatible with all major 
            social media platforms, video players, and mobile devices.
          </p>
        </div>
      </details>
    </div>
  )
}

export default VideoPreview