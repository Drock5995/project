import React from 'react'

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          Lyric Video Maker
        </h1>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-lg text-gray-600 text-center">
            Welcome to the Lyric Video Maker! This app will help you create synchronized lyric videos.
          </p>
          <div className="mt-6 text-center">
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg">
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App