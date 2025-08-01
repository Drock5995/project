import React, { useState } from 'react'
import { Video, Palette, Type, Settings, Sparkles } from 'lucide-react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8003/api'

const VideoGenerator = ({ audioFile, syncedLyrics, onGenerated, isProcessing, setIsProcessing }) => {
  const [styleOptions, setStyleOptions] = useState({
    width: 1920,
    height: 1080,
    fps: 30,
    background_type: 'gradient',
    background_color: [0, 0, 0],
    gradient_colors: [[25, 25, 50], [75, 75, 150]],
    text_color: [255, 255, 255],
    highlight_color: [255, 255, 0],
    font_size: 48,
    font_family: 'Arial',
    text_position: 'center',
    animation_style: 'fade'
  })
  
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(0)

  const handleStyleChange = (key, value) => {
    setStyleOptions(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleColorChange = (key, colorArray) => {
    setStyleOptions(prev => ({
      ...prev,
      [key]: colorArray
    }))
  }

  const generateVideo = async () => {
    setIsProcessing(true)
    setError(null)
    setProgress(0)

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90))
      }, 1000)

      const response = await axios.post(`${API_BASE_URL}/generate-video`, {
        filename: audioFile.name,
        synced_lyrics: syncedLyrics,
        style_options: styleOptions
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (response.data.success) {
        onGenerated(response.data)
      } else {
        throw new Error(response.data.error || 'Video generation failed')
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Video generation failed')
    } finally {
      setIsProcessing(false)
    }
  }

  const presets = [
    {
      name: 'Classic',
      style: {
        background_type: 'solid',
        background_color: [0, 0, 0],
        text_color: [255, 255, 255],
        highlight_color: [255, 255, 0],
        animation_style: 'fade'
      }
    },
    {
      name: 'Modern',
      style: {
        background_type: 'gradient',
        gradient_colors: [[25, 25, 50], [75, 75, 150]],
        text_color: [255, 255, 255],
        highlight_color: [100, 200, 255],
        animation_style: 'slide'
      }
    },
    {
      name: 'Vibrant',
      style: {
        background_type: 'gradient',
        gradient_colors: [[150, 50, 150], [255, 100, 100]],
        text_color: [255, 255, 255],
        highlight_color: [255, 255, 100],
        animation_style: 'fade'
      }
    }
  ]

  const applyPreset = (preset) => {
    setStyleOptions(prev => ({
      ...prev,
      ...preset.style
    }))
  }

  const rgbToHex = (rgb) => {
    return "#" + rgb.map(x => {
      const hex = x.toString(16)
      return hex.length === 1 ? "0" + hex : hex
    }).join("")
  }

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : [0, 0, 0]
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Generate Lyric Video</h2>
        <p className="text-gray-600">
          Customize the appearance and generate your lyric video
        </p>
      </div>

      {/* Lyrics Preview */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">Synchronized Lyrics Preview</h3>
        <div className="max-h-32 overflow-y-auto text-sm text-gray-600">
          {syncedLyrics?.slice(0, 5).map((line, index) => (
            <div key={index} className="mb-1">
              <span className="text-blue-600">[{Math.floor(line.start_time)}s]</span> {line.text}
            </div>
          ))}
          {syncedLyrics?.length > 5 && (
            <div className="text-gray-400">... and {syncedLyrics.length - 5} more lines</div>
          )}
        </div>
      </div>

      {/* Style Presets */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Sparkles className="h-5 w-5 mr-2" />
          Style Presets
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {presets.map((preset, index) => (
            <button
              key={index}
              onClick={() => applyPreset(preset)}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-all text-left"
            >
              <h4 className="font-medium text-gray-900">{preset.name}</h4>
              <div className="mt-2 h-8 rounded flex">
                {preset.style.background_type === 'gradient' ? (
                  <div 
                    className="flex-1 rounded"
                    style={{
                      background: `linear-gradient(135deg, rgb(${preset.style.gradient_colors[0].join(',')}), rgb(${preset.style.gradient_colors[1].join(',')}))`
                    }}
                  />
                ) : (
                  <div 
                    className="flex-1 rounded"
                    style={{ backgroundColor: `rgb(${preset.style.background_color.join(',')})` }}
                  />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Customization Options */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Video Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Video className="h-5 w-5 mr-2" />
            Video Settings
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resolution</label>
              <select
                value={`${styleOptions.width}x${styleOptions.height}`}
                onChange={(e) => {
                  const [width, height] = e.target.value.split('x').map(Number)
                  handleStyleChange('width', width)
                  handleStyleChange('height', height)
                }}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="1920x1080">1920x1080 (Full HD)</option>
                <option value="1280x720">1280x720 (HD)</option>
                <option value="3840x2160">3840x2160 (4K)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Frame Rate</label>
              <select
                value={styleOptions.fps}
                onChange={(e) => handleStyleChange('fps', Number(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value={24}>24 FPS</option>
                <option value={30}>30 FPS</option>
                <option value={60}>60 FPS</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Background Type</label>
              <select
                value={styleOptions.background_type}
                onChange={(e) => handleStyleChange('background_type', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="solid">Solid Color</option>
                <option value="gradient">Gradient</option>
              </select>
            </div>
          </div>
        </div>

        {/* Text Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Type className="h-5 w-5 mr-2" />
            Text Settings
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Font Size</label>
              <input
                type="range"
                min="24"
                max="72"
                value={styleOptions.font_size}
                onChange={(e) => handleStyleChange('font_size', Number(e.target.value))}
                className="w-full"
              />
              <div className="text-sm text-gray-500">{styleOptions.font_size}px</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Text Position</label>
              <select
                value={styleOptions.text_position}
                onChange={(e) => handleStyleChange('text_position', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="center">Center</option>
                <option value="bottom">Bottom</option>
                <option value="top">Top</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Animation Style</label>
              <select
                value={styleOptions.animation_style}
                onChange={(e) => handleStyleChange('animation_style', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="fade">Fade In/Out</option>
                <option value="slide">Slide</option>
                <option value="word_by_word">Word by Word</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Color Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Palette className="h-5 w-5 mr-2" />
          Colors
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Text Color</label>
            <input
              type="color"
              value={rgbToHex(styleOptions.text_color)}
              onChange={(e) => handleColorChange('text_color', hexToRgb(e.target.value))}
              className="w-full h-10 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Highlight Color</label>
            <input
              type="color"
              value={rgbToHex(styleOptions.highlight_color)}
              onChange={(e) => handleColorChange('highlight_color', hexToRgb(e.target.value))}
              className="w-full h-10 border border-gray-300 rounded-lg"
            />
          </div>

          {styleOptions.background_type === 'solid' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
              <input
                type="color"
                value={rgbToHex(styleOptions.background_color)}
                onChange={(e) => handleColorChange('background_color', hexToRgb(e.target.value))}
                className="w-full h-10 border border-gray-300 rounded-lg"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gradient Colors</label>
              <div className="flex space-x-2">
                <input
                  type="color"
                  value={rgbToHex(styleOptions.gradient_colors[0])}
                  onChange={(e) => {
                    const newColors = [...styleOptions.gradient_colors]
                    newColors[0] = hexToRgb(e.target.value)
                    handleColorChange('gradient_colors', newColors)
                  }}
                  className="flex-1 h-10 border border-gray-300 rounded-lg"
                />
                <input
                  type="color"
                  value={rgbToHex(styleOptions.gradient_colors[1])}
                  onChange={(e) => {
                    const newColors = [...styleOptions.gradient_colors]
                    newColors[1] = hexToRgb(e.target.value)
                    handleColorChange('gradient_colors', newColors)
                  }}
                  className="flex-1 h-10 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Progress */}
      {isProcessing && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Generating video...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Generate Button */}
      <div className="flex justify-center">
        <button
          onClick={generateVideo}
          disabled={isProcessing}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
        >
          <Video className="h-5 w-5" />
          <span>{isProcessing ? 'Generating Video...' : 'Generate Video'}</span>
        </button>
      </div>
    </div>
  )
}

export default VideoGenerator