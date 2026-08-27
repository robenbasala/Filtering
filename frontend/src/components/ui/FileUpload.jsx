import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { uploadApi } from '../../api/uploadApi';
import { getErrorMessage } from '../../api/client';
import { toast } from 'sonner';

export function FileUpload({ value, onChange, label, className }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await uploadApi.uploadImage(file);
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={cn('space-y-2', className)}>
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <div
        className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-gray-300 transition-colors cursor-pointer"
        onClick={() => !uploading && inputRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="mx-auto h-8 w-8 text-gray-400 animate-spin" />
        ) : (
          <Upload className="mx-auto h-8 w-8 text-gray-400" />
        )}
        <p className="mt-2 text-sm text-gray-500">
          {uploading ? 'Uploading...' : 'Click to upload image (PNG, JPG, GIF, WEBP)'}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {value && (
        <div className="relative inline-block">
          <img src={value} alt="Preview" className="h-32 rounded-lg object-cover border border-gray-200" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute -top-2 -right-2 p-1 bg-white rounded-full shadow border border-gray-200 hover:bg-gray-50"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
