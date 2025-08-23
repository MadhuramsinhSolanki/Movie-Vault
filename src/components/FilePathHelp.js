'use client'

import { useState } from 'react'
import { HelpCircle, X, Monitor, FolderOpen } from 'lucide-react'

export default function FilePathHelp() {
  const [isOpen, setIsOpen] = useState(false)

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-yellow-500 hover:bg-yellow-600 text-gray-900 p-3 rounded-full shadow-lg transition-all duration-200 z-50"
        title="File Path Help"
      >
        <HelpCircle className="h-6 w-6" />
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white flex items-center">
            <FolderOpen className="h-6 w-6 mr-2 text-yellow-400" />
            File Path Guide
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-white"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-6 text-gray-300">
          {/* Browser Limitation */}
          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
            <h3 className="text-yellow-400 font-semibold mb-2 flex items-center">
              <Monitor className="h-5 w-5 mr-2" />
              Browser Security Limitation
            </h3>
            <p className="text-sm">
              Web browsers prevent websites from accessing full file paths for security reasons. 
              When you browse for a file, we can only get the filename, not the complete path.
            </p>
          </div>

          {/* Solutions */}
          <div>
            <h3 className="text-white font-semibold mb-3">Solutions:</h3>
            
            <div className="space-y-4">
              <div className="bg-gray-700/50 rounded-lg p-4">
                <h4 className="text-yellow-400 font-medium mb-2">1. Manual Entry (Recommended)</h4>
                <p className="text-sm mb-2">Type the complete file path directly:</p>
                <div className="bg-gray-900 rounded p-2 text-sm font-mono">
                  <div className="text-green-400">Windows:</div>
                  <div className="text-gray-300">C:\Movies,Series\filename.mkv</div>
                  <div className="text-green-400 mt-2">Mac:</div>
                  <div className="text-gray-300">/Users/username/Movies/filename.mkv</div>
                  <div className="text-green-400 mt-2">Linux:</div>
                  <div className="text-gray-300">/home/username/Movies/filename.mkv</div>
                </div>
              </div>

              <div className="bg-gray-700/50 rounded-lg p-4">
                <h4 className="text-yellow-400 font-medium mb-2">2. Browse + Manual Correction</h4>
                <p className="text-sm">
                  Use the Browse button to select your file, then manually complete the path when prompted.
                </p>
              </div>

              <div className="bg-gray-700/50 rounded-lg p-4">
                <h4 className="text-yellow-400 font-medium mb-2">3. Copy Path from File Explorer</h4>
                <div className="text-sm space-y-1">
                  <div><strong>Windows:</strong> Hold Shift, right-click file → "Copy as path"</div>
                  <div><strong>Mac:</strong> Right-click file → "Copy [filename] as Pathname"</div>
                  <div><strong>Linux:</strong> Right-click file → "Copy Path" (varies by file manager)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Playing Movies */}
          <div>
            <h3 className="text-white font-semibold mb-3">Playing Movies:</h3>
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
              <p className="text-sm">
                The "Play" button will attempt to open your movie file with your system's default video player. 
                This requires the correct complete file path to work properly.
              </p>
            </div>
          </div>

          {/* Supported Formats */}
          <div>
            <h3 className="text-white font-semibold mb-3">Supported Formats:</h3>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div>• MP4, AVI, MKV</div>
                  <div>• MOV, WMV, FLV</div>
                  <div>• WEBM, M4V</div>
                  <div>• MP3, WAV, FLAC</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-700">
          <button
            onClick={() => setIsOpen(false)}
            className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 py-2 px-4 rounded-md hover:from-yellow-500 hover:to-orange-600 font-medium"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  )
}