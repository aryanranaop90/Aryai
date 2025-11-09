
import React, { useState } from 'react';
import { generateImage } from './services/geminiService';

const Header: React.FC = () => (
  <header className="text-center">
    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-500 to-cyan-500 pb-2">
      AI Image Generator
    </h1>
    <p className="text-lg text-gray-400 mt-2">
      Powered by Gemini (Nano Banana)
    </p>
  </header>
);

const LoadingSpinner: React.FC = () => (
  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

interface PromptFormProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

const PromptForm: React.FC<PromptFormProps> = ({ prompt, setPrompt, onSubmit, isLoading }) => (
  <form onSubmit={onSubmit} className="w-full max-w-2xl mt-8 flex flex-col sm:flex-row items-stretch gap-2">
    <textarea
      value={prompt}
      onChange={(e) => setPrompt(e.target.value)}
      placeholder="A vibrant synthwave cityscape with a retro car..."
      className="w-full flex-grow bg-gray-800 border-2 border-gray-700 rounded-lg py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent resize-none transition"
      rows={2}
      disabled={isLoading}
    />
    <button
      type="submit"
      disabled={isLoading || !prompt}
      className="bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:from-fuchsia-700 hover:to-cyan-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform transition-all duration-200 ease-in-out hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center sm:w-auto w-full mt-2 sm:mt-0"
    >
      {isLoading ? <LoadingSpinner /> : 'Generate'}
    </button>
  </form>
);

interface ImageDisplayProps {
  imageData: string | null;
  prompt: string;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ imageData, prompt }) => {
  const downloadFilename = `ai-generated-${prompt.slice(0, 30).replace(/\s/g, '_') || 'image'}.png`;

  return (
    <div className="mt-8 w-full max-w-2xl flex flex-col items-center">
      <div className="relative group w-full aspect-square bg-gray-800/50 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center border-2 border-dashed border-gray-700 transition-all duration-300">
        {imageData ? (
          <>
            <img src={imageData} alt={prompt || 'Generated AI image'} className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <a
                href={imageData}
                download={downloadFilename}
                className="bg-white text-gray-900 font-bold py-2 px-4 rounded-lg flex items-center gap-2 transform hover:scale-105 transition-transform"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Download
              </a>
            </div>
          </>
        ) : (
          <div className="text-gray-500 text-center p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2">Your generated image will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};

interface ErrorMessageProps {
  message: string | null;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="mt-4 bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg w-full max-w-2xl animate-pulse">
      <p><strong>Error:</strong> {message}</p>
    </div>
  );
};

function App() {
  const [prompt, setPrompt] = useState<string>('');
  const [lastSubmittedPrompt, setLastSubmittedPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || isLoading) return;

    setIsLoading(true);
    setGeneratedImage(null);
    setError(null);
    setLastSubmittedPrompt(prompt);

    try {
      const base64Data = await generateImage(prompt);
      setGeneratedImage(`data:image/png;base64,${base64Data}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 font-sans">
      <main className="w-full flex flex-col items-center">
        <Header />
        <PromptForm
          prompt={prompt}
          setPrompt={setPrompt}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
        <ErrorMessage message={error} />
        <ImageDisplay imageData={generatedImage} prompt={lastSubmittedPrompt} />
      </main>
    </div>
  );
}

export default App;
