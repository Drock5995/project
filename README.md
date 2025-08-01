# Lyric Video Maker

A comprehensive web application for creating automated lyric videos with synchronized text and audio.

## Features

- **Audio Upload**: Support for various audio formats (WAV, MP3, etc.)
- **Automatic Lyric Synchronization**: AI-powered beat detection and timing
- **Manual Timing Control**: Fine-tune lyric timing manually
- **Customizable Styling**: Colors, fonts, animations, and positioning
- **Real-time Preview**: Preview videos before download
- **Multiple Export Options**: Download or stream generated videos

## Architecture

### Frontend (React + Vite)
- **Port**: 3001
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Components**:
  - `AudioUploader`: Handle audio file uploads
  - `LyricEditor`: Input and edit lyrics
  - `VideoGenerator`: Configure video generation settings
  - `VideoPreview`: Preview generated videos

### Backend (Flask API)
- **Port**: 8003
- **Framework**: Flask with CORS support
- **Audio Processing**: librosa for beat detection and analysis
- **Video Generation**: MoviePy for video creation
- **File Storage**: Local filesystem with organized uploads/outputs

## API Endpoints

### Health Check
```
GET /api/health
```
Returns API status and health information.

### Audio Upload
```
POST /api/upload-audio
Content-Type: multipart/form-data
Body: audio file
```
Uploads audio file and returns analysis data (duration, sample rate, beats).

### Lyric Synchronization
```
POST /api/sync-lyrics
Content-Type: application/json
Body: {
  "filename": "audio.wav",
  "lyrics": ["Line 1", "Line 2", ...],
  "sync_method": "auto" | "manual",
  "timings": [...] // for manual sync
}
```
Synchronizes lyrics with audio timing.

### Video Generation
```
POST /api/generate-video
Content-Type: application/json
Body: {
  "filename": "audio.wav",
  "synced_lyrics": [...],
  "style_options": {
    "background_color": [0, 0, 0],
    "text_color": [255, 255, 255],
    "highlight_color": [255, 255, 0],
    "font_size": 48
  }
}
```
Generates lyric video with specified styling.

### Download Video
```
GET /api/download/{filename}
```
Downloads generated video file.

### Preview Video
```
GET /api/preview/{filename}
```
Streams video for in-browser preview.

## Installation & Setup

### Prerequisites
- Node.js 16+
- Python 3.8+
- ffmpeg (for video processing)

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend Setup
```bash
npm install
npm run dev
```

## Usage

1. **Start the Application**:
   - Backend: `python backend/app.py` (runs on port 8003)
   - Frontend: `npm run dev` (runs on port 3001)

2. **Create a Lyric Video**:
   - Upload an audio file
   - Input your lyrics (line by line)
   - Choose synchronization method (auto or manual)
   - Customize video styling
   - Generate and download your video

## File Structure

```
project/
├── backend/
│   ├── app.py                 # Flask API server
│   ├── audio_processor.py     # Audio analysis and processing
│   ├── lyric_synchronizer.py  # Lyric timing synchronization
│   ├── video_generator.py     # Video creation and rendering
│   ├── uploads/              # Uploaded audio files
│   └── outputs/              # Generated video files
├── src/
│   ├── components/           # React components
│   ├── App.jsx              # Main application component
│   └── main.jsx             # Application entry point
├── public/                  # Static assets
├── package.json            # Frontend dependencies
├── requirements.txt        # Backend dependencies
└── README.md              # This file
```

## Technical Details

### Audio Processing
- Uses librosa for audio analysis
- Beat detection for automatic synchronization
- Onset detection for precise timing
- Support for various audio formats

### Video Generation
- MoviePy for video composition
- Text rendering with custom fonts
- Animation effects (fade, slide)
- Customizable backgrounds and colors

### Synchronization Algorithm
- Automatic: Uses beat detection to distribute lyrics evenly
- Manual: Allows precise timing control
- Word-level synchronization for highlighting effects

## Testing

Run the complete workflow test:
```bash
python test_workflow.py
```

This tests all API endpoints and the complete video generation pipeline.

## Demo

A test video has been generated and is available at:
- Download: `http://localhost:8003/api/download/lyric_video_test_audio.mp4`
- Preview: `http://localhost:8003/api/preview/lyric_video_test_audio.mp4`

## Customization

### Styling Options
- Background colors and gradients
- Text colors and highlighting
- Font sizes and families
- Animation styles (fade, slide)
- Text positioning

### Advanced Features
- Multiple text layers
- Background images/videos
- Custom animations
- Export quality settings

## Troubleshooting

### Common Issues
1. **Font errors**: Ensure system fonts are available or use full font paths
2. **Video generation fails**: Check ffmpeg installation
3. **Audio upload issues**: Verify file format support
4. **CORS errors**: Ensure backend CORS is properly configured

### Logs
- Backend logs: Check console output or `backend.log`
- Frontend logs: Check browser developer console

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.