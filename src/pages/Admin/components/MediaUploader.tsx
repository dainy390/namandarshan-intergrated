import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { getApiUrl } from '@/utils/api';
import { useToast } from '@/components/ui/use-toast';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';

interface MediaUploaderProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
    className?: string;
    placeholder?: string;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({ 
    value, 
    onChange, 
    label = "Upload Image", 
    className = "", 
    placeholder = "No image selected" 
}) => {
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation limits (20MB for 4K support)
        if (file.size > 20 * 1024 * 1024) {
            toast({ title: "File too large", description: "Image must be under 20MB", variant: "destructive" });
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(getApiUrl('/api/upload'), {
                method: 'POST',
                // Don't set Content-Type header manually when using FormData
                body: formData
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Upload failed");
            }

            const data = await res.json();
            
            // The backend returns { url: "/uploads/filename.jpg" }
            // We store the full absolute URL so it resolves correctly on the Hostinger frontend matching the AWS Backend
            const fullUrl = getApiUrl(data.url);
            
            onChange(fullUrl);
            toast({ title: "Upload successful", description: "Image has been stored directly on your server." });
            
            // Clear input
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (error: any) {
            console.error(error);
            toast({ title: "Upload Error", description: error.message, variant: "destructive" });
        } finally {
            setIsUploading(false);
        }
    };

    const triggerFileSelect = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const clearImage = () => {
        onChange("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <div className={`space-y-2 ${className}`}>
            <label className="block text-sm font-medium">{label}</label>
            <div className="flex items-center gap-3 w-full">
                
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/jpeg, image/png, image/webp" 
                    className="hidden" 
                />

                <Button 
                    type="button" 
                    variant="outline" 
                    onClick={triggerFileSelect} 
                    disabled={isUploading}
                    className="shrink-0 flex gap-2 items-center"
                >
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {isUploading ? "Uploading..." : "Upload (Max 20MB)"}
                </Button>

                <div className="flex-1 bg-slate-50 border rounded-md px-3 py-2 flex items-center min-w-0">
                    {value ? (
                        <>
                            <div className="flex items-center gap-2 truncate flex-1 text-sm text-green-700 font-medium">
                                <ImageIcon className="w-4 h-4 shrink-0 text-green-600" />
                                <span className="truncate">{value.split('/').pop()}</span>
                            </div>
                            <Button type="button" variant="ghost" size="icon" onClick={clearImage} className="h-6 w-6 ml-2 shrink-0 text-slate-500 hover:text-red-600">
                                <X className="w-4 h-4" />
                            </Button>
                        </>
                    ) : (
                        <span className="text-sm text-slate-400 truncate">{placeholder}</span>
                    )}
                </div>
            </div>
            
            {/* Image Preview */}
            {value && (
                <div className="mt-3 relative w-full h-40 bg-slate-100 rounded-md border flex items-center justify-center overflow-hidden">
                    <img src={value} alt="Preview" className="object-cover max-w-full max-h-full" />
                </div>
            )}
        </div>
    );
};
