import { useEffect, useRef, useState } from 'react';
import { LuImage, LuRefreshCw } from 'react-icons/lu';
import { getImageBlob, storeImageBlob } from '../utils/videoStorage';

export default function ProjectImageUploader({ project, onImageChange, className = '' }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imageSrc, setImageSrc] = useState(
    project.image && !project.image.startsWith('idb:') ? project.image : ''
  );
  const [hasError, setHasError] = useState(false);
  const fileInputRef = useRef(null);
  const activeBlobUrlRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;
    if (!project.image?.startsWith('idb:')) return undefined;

    async function resolveImage() {
      try {
        const blob = await getImageBlob(project.image.slice(4));
        if (blob && !isCancelled) {
          const blobUrl = URL.createObjectURL(blob);
          activeBlobUrlRef.current = blobUrl;
          setImageSrc(blobUrl);
        } else if (!blob && !isCancelled) {
          setHasError(true);
        }
      } catch (error) {
        console.error('Error loading project image:', error);
        if (!isCancelled) setHasError(true);
      }
    }

    resolveImage();
    return () => {
      isCancelled = true;
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };
  }, [project.image]);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.alert('Please upload an image file such as PNG, JPG, WebP, or GIF.');
      return;
    }

    try {
      setIsUploading(true);
      const key = `img_${project.id || Date.now()}_${Date.now()}`;
      await storeImageBlob(key, file);
      onImageChange?.(`idb:${key}`);
    } catch (error) {
      console.error('Failed to save project image:', error);
      window.alert('The browser could not save this image. Please try a smaller image.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`group/image relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-950 border border-white/10 transition-all duration-300 ${className}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
        className="hidden"
      />

      {imageSrc && !hasError ? (
        <>
          <img
            src={imageSrc}
            alt={project.alt || `${project.title} web application interface`}
            width={1200}
            height={580}
            loading="lazy"
            decoding="async"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover/image:scale-105"
          />
        </>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center p-6 text-center transition-colors hover:bg-white/[0.04]"
        >
          <LuImage className="mb-3 h-10 w-10 text-sky-400" />
          <span className="text-sm font-bold text-white">
            {hasError ? 'Image failed to load' : 'Add project image'}
          </span>
          <span className="mt-1 text-xs text-gray-400">
            Choose an image or drag and drop it here
          </span>
        </button>
      )}

      {isDragging && (
        <div className="absolute inset-0 z-10 flex items-center justify-center border-2 border-dashed border-sky-400 bg-blue-950/90 text-sm font-bold text-white">
          Drop image to upload
        </div>
      )}
      {isUploading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/80 text-sm font-semibold text-white">
          <LuRefreshCw className="h-6 w-6 animate-spin text-sky-400" />
          Saving image...
        </div>
      )}
    </div>
  );
}