import React, { useState, useEffect } from 'react'
import { Play, Pause, RotateCcw, Zap, Clock, Music } from 'lucide-react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8003/api'

const LyricEditor = ({ audioFile, audioInfo, lyrics, setLyrics, onSync, isProcessing, setIsProcessing }) => {
  const [syncMethod, setSyncMethod] = useState('auto')
  const [manualTimings, setManualTimings] = useState([])
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioElement, setAudioElement] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (audioFile) {
      const audio = new Audio(URL.createObjectURL(audioFile))
      setAudioElement(audio)
      
      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime)
      })
      
      audio.addEventListener('ended', () => {
        setIsPlaying(false)
      })

      return () => {
        audio.pause()
        URL.revokeObjectURL(audio.src)
      }
    }
  }, [audioFile])

  const togglePlayback = () => {
    if (audioElement) {
      if (isPlaying) {
        audioElement.pause()
      } else {
        audioElement.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const seekTo = (time) => {
    if (audioElement) {
      audioElement.currentTime = time
      setCurrentTime(time)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const addManualTiming = () => {
    const lines = lyrics.split('\n').filter(line => line.trim())
    if (manualTimings.length < lines.length) {
      setManualTimings([...manualTimings, {
        line_index: manualTimings.length,
        start_time: currentTime,
        end_time: currentTime + 3
      }])
    }
  }

  const syncLyrics = async () => {
    if (!lyrics.trim()) {
      setError('Please enter lyrics first')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const response = await axios.post(`${API_BASE_URL}/sync-lyrics`, {
        filename: audioInfo.filename,
        lyrics: lyrics,
        sync_method: syncMethod,
        timings: syncMethod === 'manual' ? manualTimings : undefined
      })

      if (response.data.success) {
        onSync(response.data.synced_lyrics)
      } else {
        throw new Error(response.data.error || 'Sync failed')
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Sync failed')
    } finally {
      setIsProcessing(false)
    }
  }

  const sampleLyrics = `Verse 1:
Walking down the street tonight
City lights are burning bright
Every step I take feels right
Everything's gonna be alright

Chorus:
This is our moment, this is our time
Everything's falling into line
We're gonna shine, we're gonna fly
Reach for the stars up in the sky

Verse 2:
Dreams are calling out my name
Nothing's ever gonna be the same
Playing life like it's a game
Setting hearts and souls aflame`

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Add & Sync Lyrics</h2>
        <p className="text-gray-600">
          Enter your lyrics and choose how to synchronize them with the audio
        </p>
      </div>

      {/* Audio Info */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Music className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-gray-900">{audioFile?.name}</p>
              <p className="text-sm text-gray-500">
                Duration: {formatTime(audioInfo?.duration || 0)} | 
                Beats detected: {audioInfo?.beats?.length || 0}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={togglePlayback}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            
            <span className="text-sm text-gray-600">
              {formatTime(currentTime)}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-100"
            style={{ width: `${(currentTime / (audioInfo?.duration || 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* Sync Method Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Synchronization Method</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              syncMethod === 'auto' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSyncMethod('auto')}
          >
            <div className="flex items-center space-x-3">
              <Zap className="h-6 w-6 text-blue-600" />
              <div>
                <h4 className="font-medium text-gray-900">Automatic Sync</h4>
                <p className="text-sm text-gray-600">
                  AI-powered synchronization using beat detection
                </p>
              </div>
            </div>
          </div>

          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              syncMethod === 'manual' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSyncMethod('manual')}
          >
            <div className="flex items-center space-x-3">
              <Clock className="h-6 w-6 text-blue-600" />
              <div>
                <h4 className="font-medium text-gray-900">Manual Timing</h4>
                <p className="text-sm text-gray-600">
                  Set precise timing for each line manually
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lyrics Input */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Lyrics</h3>
          <button
            onClick={() => setLyrics(sampleLyrics)}
            className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
          >
            Use Sample Lyrics
          </button>
        </div>
        
        <textarea
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          placeholder="Enter your lyrics here... Each line should be on a separate line."
          className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
        
        <div className="text-sm text-gray-500">
          <p>Tips:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Put each lyric line on a separate line</li>
            <li>Use empty lines to create pauses</li>
            <li>Keep lines reasonably short for better display</li>
          </ul>
        </div>
      </div>

      {/* Manual Timing Controls */}
      {syncMethod === 'manual' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Manual Timing</h3>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              Play the audio and click "Add Timing" at the start of each lyric line.
              Current time: <strong>{formatTime(currentTime)}</strong>
            </p>
            <button
              onClick={addManualTiming}
              className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors"
            >
              Add Timing for Line {manualTimings.length + 1}
            </button>
          </div>

          {manualTimings.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Recorded Timings:</h4>
              {manualTimings.map((timing, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm">Line {index + 1}</span>
                  <span className="text-sm text-gray-600">
                    {formatTime(timing.start_time)} - {formatTime(timing.end_time)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Sync Button */}
      <div className="flex justify-center">
        <button
          onClick={syncLyrics}
          disabled={isProcessing || !lyrics.trim()}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isProcessing ? 'Synchronizing...' : 'Sync Lyrics'}
        </button>
      </div>
    </div>
  )
}

export default LyricEditor