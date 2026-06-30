import { useState, useRef, useCallback } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';

export default function ImageUploader({ onAnalyze, maxImages = 4, loading = false, label = 'Upload Images' }) {
  const [images, setImages] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const processFiles = useCallback((files) => {
    const remaining = maxImages - images.length;
    const newFiles = Array.from(files).slice(0, remaining);

    newFiles.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages((prev) => {
          if (prev.length >= maxImages) return prev;
          return [...prev, { file, preview: e.target.result, base64: e.target.result }];
        });
      };
      reader.readAsDataURL(file);
    });
  }, [images.length, maxImages]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    processFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => setDragActive(false);

  const handleFileSelect = (e) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = () => {
    if (images.length === 0) return;
    onAnalyze(images.map((img) => img.base64));
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onClick={() => images.length < maxImages && fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
          dragActive
            ? 'border-primary-500 bg-primary-50 scale-[1.02]'
            : images.length >= maxImages
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
            : 'border-gray-200 hover:border-primary-400 hover:bg-primary-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-3">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
            dragActive ? 'bg-primary-100' : 'bg-gray-100'
          }`}>
            <Upload className={`w-7 h-7 ${dragActive ? 'text-primary-600' : 'text-gray-400'}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700">
              {images.length >= maxImages ? `Maximum ${maxImages} images reached` : 'Drop images here or click to browse'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {images.length}/{maxImages} images · JPG, PNG, WebP
            </p>
          </div>
        </div>
      </div>

      {/* Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-square animate-scale-in">
              <img src={img.preview} alt={`Upload ${i + 1}`} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all" />
              <button
                onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                className="absolute top-2 right-2 w-7 h-7 bg-white/90 hover:bg-red-500 hover:text-white rounded-full flex items-center justify-center text-gray-600 opacity-0 group-hover:opacity-100 transition-all shadow-md"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/50 text-white text-xs rounded-md">
                {i + 1}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analyze button */}
      {images.length > 0 && (
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing with AI...
            </>
          ) : (
            <>
              <ImageIcon className="w-5 h-5" />
              {label} ({images.length} image{images.length > 1 ? 's' : ''})
            </>
          )}
        </button>
      )}
    </div>
  );
}
