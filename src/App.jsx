import React, { useState } from 'react'
import AudioUploader from './components/AudioUploader'
import LyricEditor from './components/LyricEditor'
import VideoGenerator from './components/VideoGenerator'
import VideoPreview from './components/VideoPreview'
import { Music, FileText, Video, Download } from 'lucide-react'

function App() {
  const [currentStep, setCurrentStep] = useState(1)
  const [audioFile, setAudioFile] = useState(null)
  const [audioInfo, setAudioInfo] = useState(null)
  const [lyrics, setLyrics] = useState('')
  const [syncedLyrics, setSyncedLyrics] = useState(null)
  const [generatedVideo, setGeneratedVideo] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const steps = [
    { id: 1, title: 'Upload Audio', icon: Music, description: 'Upload your audio file' },
    { id: 2, title: 'Add Lyrics', icon: FileText, description: 'Input and sync lyrics' },
    { id: 3, title: 'Generate Video', icon: Video, description: 'Create lyric video' },
    { id: 4, title: 'Download', icon: Download, description: 'Preview and download' }
  ]

  const handleAudioUpload = (file, info) => {
    setAudioFile(file)
    setAudioInfo(info)
    setCurrentStep(2)
  }

  const handleLyricsSync = (synced) => {
    setSyncedLyrics(synced)
    setCurrentStep(3)
  }

  const handleVideoGenerated = (video) => {
    setGeneratedVideo(video)
    setCurrentStep(4)
  }

  const resetApp = () => {
    setCurrentStep(1)
    setAudioFile(null)
    setAudioInfo(null)
    setLyrics('')
    setSyncedLyrics(null)
    setGeneratedVideo(null)
    setIsProcessing(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Music className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Lyric Video Maker</h1>
            </div>
            <button
              onClick={resetApp}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Start Over
            </button>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => {
            const Icon = step.icon
            const isActive = currentStep === step.id
            const isCompleted = currentStep > step.id
            
            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`
                    flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all
                    ${isActive ? 'bg-blue-600 border-blue-600 text-white' : 
                      isCompleted ? 'bg-green-500 border-green-500 text-white' : 
                      'bg-white border-gray-300 text-gray-400'}
                  `}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-2 text-center">
                    <p className={`text-sm font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-400">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`
                    flex-1 h-0.5 mx-4 transition-all
                    ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}
                  `} />
                )}
              </div>
            )
          })}
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {currentStep === 1 && (
            <AudioUploader 
              onUpload={handleAudioUpload}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          )}
          
          {currentStep === 2 && (
            <LyricEditor
              audioFile={audioFile}
              audioInfo={audioInfo}
              lyrics={lyrics}
              setLyrics={setLyrics}
              onSync={handleLyricsSync}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          )}
          
          {currentStep === 3 && (
            <VideoGenerator
              audioFile={audioFile}
              syncedLyrics={syncedLyrics}
              onGenerated={handleVideoGenerated}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          )}
          
          {currentStep === 4 && (
            <VideoPreview
              generatedVideo={generatedVideo}
              audioFile={audioFile}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App