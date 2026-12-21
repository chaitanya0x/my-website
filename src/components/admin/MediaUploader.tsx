import { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';

interface MediaUploaderProps {
  token: string;
  accept: 'image' | 'video' | 'image/*';
  label: string;
  multiple?: boolean;
  onUploaded: (urls: string[]) => void;
  className?: string;
}

export function MediaUploader({
  token,
  accept,
  label,
  multiple = false,
  onUploaded,
  className = '',
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const acceptAttr =
    accept === 'video'
      ? 'video/mp4,video/webm,video/quicktime'
      : 'image/jpeg,image/png,image/webp,image/gif';

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError('');
    setUploading(true);
    try {
      const files = Array.from(fileList);
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': file.type || 'application/octet-stream',
          },
          body: file,
        });
        const json = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !json.url) {
          throw new Error(json.error || `Failed to upload ${file.name}.`);
        }
        uploadedUrls.push(json.url);
      }
      onUploaded(uploadedUrls);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => void handleFiles(e.target.files)}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-blue-500/60 hover:bg-blue-600/15 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" aria-hidden="true" />
        ) : (
          <Upload className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
        )}
        <span>{uploading ? 'Uploading...' : label}</span>
      </button>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}
