'use client';

import { useState } from 'react';
import QRCode from 'qrcode';

interface Step {
  step: number;
  inputSize: number; // Size of the data being encoded
  base64: string;    // The data being encoded (Base64 of previous image or initial text)
  qrUrl: string;     // The generated QR code image URL
}

export default function RecursiveQRGenerator() {
  const [inputText, setInputText] = useState('');
  const [iterations, setIterations] = useState(3);
  const [steps, setSteps] = useState<Step[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!inputText) return;
    setIsGenerating(true);
    setSteps([]);
    setError(null);

    try {
      // Initial Step: Encode text to Base64
      let currentData = Buffer.from(inputText).toString('base64');
      const newSteps: Step[] = [];

      for (let i = 0; i < iterations; i++) {
        try {
          // Generate QR Code from the current data (Base64 string)
          // We use errorCorrectionLevel: 'L' to maximize capacity
          const qrUrl = await QRCode.toDataURL(currentData, {
            width: 300,
            margin: 2,
            errorCorrectionLevel: 'L',
            color: {
              dark: '#000000',
              light: '#ffffff',
            },
          });

          newSteps.push({
            step: i + 1,
            inputSize: currentData.length,
            base64: currentData,
            qrUrl: qrUrl,
          });

          // Prepare data for the next iteration:
          // The 'qrUrl' IS the Base64 representation of the image (data:image/png;base64,...)
          // We will encode this ENTIRE string into the next QR code.
          currentData = qrUrl;

        } catch (err: any) {
          // Check for capacity error
          if (err.message && (err.message.includes('amount of data') || err.message.includes('too big'))) {
            setError(`Capacity exceeded at iteration ${i + 1}. The QR code became too complex to encode.`);
            break; // Stop recursion
          } else {
            throw err;
          }
        }
      }

      setSteps(newSteps);
    } catch (error) {
      console.error('Error generating QR codes:', error);
      setError('An unexpected error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-indigo-500/30">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
            Recursive QR Generator
          </h1>
          <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
            True Recursion: Text → Base64 → QR Image → Base64(Image) → QR Image...
          </p>
        </header>

        <div className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800 rounded-2xl p-8 shadow-xl mb-12">
          <div className="grid gap-6 md:grid-cols-[1fr_auto_auto]">
            <div className="space-y-2">
              <label htmlFor="input-text" className="block text-sm font-medium text-neutral-400">
                Input Text
              </label>
              <input
                id="input-text"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter text to encode..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2 w-full md:w-32">
              <label htmlFor="iterations" className="block text-sm font-medium text-neutral-400">
                Iterations
              </label>
              <input
                id="iterations"
                type="number"
                min="1"
                max="10"
                value={iterations}
                onChange={(e) => setIterations(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-3 text-neutral-100 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all text-center"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !inputText}
                className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed text-white font-semibold px-8 py-3 rounded-lg transition-all transform active:scale-95 shadow-lg shadow-indigo-900/20"
              >
                {isGenerating ? 'Processing...' : 'Generate'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}
        </div>

        <div className="space-y-12">
          {steps.map((step, index) => (
            <div
              key={step.step}
              className="relative group"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 -bottom-12 w-0.5 h-12 bg-gradient-to-b from-neutral-800 to-neutral-800 group-last:hidden z-0" />
              )}

              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative z-10">
                <div className="grid md:grid-cols-2 gap-0">
                  {/* Visual Side */}
                  <div className="p-8 flex flex-col items-center justify-center bg-neutral-950/50 border-b md:border-b-0 md:border-r border-neutral-800">
                    <div className="bg-white p-4 rounded-xl shadow-inner">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={step.qrUrl}
                        alt={`QR Code Step ${step.step}`}
                        className="w-64 h-64 object-contain"
                      />
                    </div>
                    <div className="mt-4 px-4 py-1 bg-neutral-800 rounded-full text-xs font-mono text-neutral-400">
                      Iteration {step.step}
                    </div>
                  </div>

                  {/* Data Side */}
                  <div className="p-8 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-neutral-300 mb-2 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs border border-indigo-500/30">
                        {step.step}
                      </span>
                      Encoded Data
                    </h3>
                    <div className="mb-4 text-xs text-neutral-500 font-mono">
                      Size: {step.inputSize.toLocaleString()} bytes
                    </div>
                    <div className="bg-neutral-950 rounded-lg border border-neutral-800 p-4 font-mono text-sm text-neutral-400 break-all max-h-64 overflow-y-auto custom-scrollbar">
                      {step.base64}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
