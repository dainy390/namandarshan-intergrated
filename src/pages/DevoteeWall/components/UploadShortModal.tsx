import React, { useState, useRef } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, X, Film, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { getApiUrl } from "@/utils/api";

interface UploadShortModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

const UploadShortModal: React.FC<UploadShortModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const { isUserAuthenticated, user } = useAuth();
    const [file, setFile] = useState<File | string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [description, setDescription] = useState("");
    const [templeName, setTempleName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isUserAuthenticated) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            validateAndSetFile(selectedFile);
        }
    };
    const handleFileChangeClose = () => {
        setFile(null);
        setPreviewUrl(null);
        setError(null);
        setIsUploading(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }
    const validateAndSetFile = (selectedFile: File) => {
        setError(null);

        // 1. Check file type
        const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Please upload a valid video file (MP4, MOV, AVI, or WEBM).");
            return;
        }


        // 3. Check duration
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.muted = true;
        video.playsInline = true;

        const cleanup = () => {
            if (video.src) {
                window.URL.revokeObjectURL(video.src);
                video.src = "";
            }
        };

        video.onloadedmetadata = () => {
            const duration = video.duration;
            cleanup();

            // Removed strict 20s limit as per user request to allow "any short"
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
            setError(null);
        };

        

        video.src = URL.createObjectURL(selectedFile);
        video.load(); // Explicitly trigger load
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            validateAndSetFile(droppedFile);
        }
    };

    const handleUpload = async () => {
        if (!file || !description) {
            toast.error("Please provide both a video and a description.");
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('video', file);
            formData.append('description', description);
            formData.append('templeName', templeName);
            formData.append('mediaType', 'video');

            // Add user identity (matches PostCreationBox logic)
            const userName = user?.name || localStorage.getItem("devotee_name") || "Blessed Devotee";
            const userAvatar = user?.avatar || localStorage.getItem("user.profileImage") || "";
            const optimizedAvatar = (userAvatar?.startsWith('data:') && userAvatar.length > 2000000)
                ? ""
                : userAvatar;

            formData.append("userId", user?._id || "");
            formData.append("userName", userName);
            formData.append("userAvatar", optimizedAvatar);
            formData.append("userEmail", user?.email || "");

            const response = await fetch(getApiUrl('/api/posts/shorts'), {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('userToken')}`
                },
                body: formData
            });

            if (response.ok) {
                toast.success("🙏 Your sacred short has been uploaded to the wall!");
                onSuccess?.();
                handleClose();
            } else {
                const data = await response.json();
                toast.error(data.message || "Failed to upload short. Please try again.");
            }
        } catch (err) {
            console.error("Upload error:", err);
            toast.error("An unexpected error occurred during upload.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleClose = () => {
        if (isUploading) return;

        // Clear all states to prevent lagging or stale data on next open
        setFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        setDescription("");
        setTempleName("");
        setError(null);
        setIsUploading(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px] rounded-[32px] border-none shadow-2xl p-0 overflow-hidden bg-white z-[100]">
                <DialogHeader className="p-8 pb-0">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-2xl bg-orange-100 flex items-center justify-center text-sacred-orange">
                            <Film className="w-6 h-6" />
                        </div>
                        <DialogTitle className="text-2xl font-black text-gray-900 tracking-tight">
                            Share a Sanatan Short
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-gray-500 font-medium">
                        Upload a 20-second divine moment to inspire millions of devotees.
                    </DialogDescription>
                </DialogHeader>

                <div className="p-8 space-y-6">
                    {!file ? (
                        <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`relative border-2 border-dashed rounded-[28px] p-12 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer group ${error ? 'border-red-200 bg-red-50/30' : 'border-orange-100 bg-orange-50/20 hover:bg-orange-50/40 hover:border-sacred-orange/30'}`}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="video/*"
                                onChange={handleFileChange}
                            />
                            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-sacred-orange group-hover:scale-110 transition-transform duration-300">
                                <Upload className="w-8 h-8" />
                            </div>
                            <div className="text-center">
                                <p className="font-bold text-gray-900">Click to upload or drag and drop</p>
                                <p className="text-xs text-gray-400 mt-1 font-medium tracking-wide">MP4, MOV up to 25MB (Max 20s)</p>
                            </div>

                            {error && (
                                <div className="absolute bottom-4 left-4 right-4 bg-red-500 text-white p-2 rounded-xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-bottom-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    {error}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="relative rounded-[24px] overflow-hidden bg-black aspect-[9/16] max-h-[300px] mx-auto shadow-xl group">
                                <video
                                    src={previewUrl || ""}
                                    className="w-full h-full object-cover"
                                    controls
                                />
                                <button
                                    onClick={() => { handleFileChangeClose(); console.log("file is : ", file); setPreviewUrl(null); }}
                                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded-lg flex items-center gap-1 text-[10px] font-black uppercase tracking-widest shadow-lg">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Validated
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between items-end ml-1">
                                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Spiritual Caption</label>
                                        <span className={`text-[10px] font-bold ${description.length > 200 ? 'text-red-500' : 'text-gray-400'}`}>
                                            {description.length}/280
                                        </span>
                                    </div>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value.slice(0, 280))}
                                        placeholder="Describe your divine experience (e.g., 'Mesmerizing evening aarti at...')"
                                        className="w-full h-28 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-orange-100 focus:bg-white p-4 text-sm font-medium focus:ring-4 focus:ring-sacred-orange/10 transition-all resize-none shadow-sm"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Sacred Location</label>
                                    <input
                                        type="text"
                                        value={templeName}
                                        onChange={(e) => setTempleName(e.target.value)}
                                        placeholder="Temple name or Sacred City..."
                                        className="w-full h-12 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-orange-100 focus:bg-white px-4 text-sm font-medium focus:ring-4 focus:ring-sacred-orange/10 transition-all shadow-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="p-8 pt-0 flex flex-col sm:flex-row gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleClose}
                        className="h-12 rounded-2xl font-bold text-gray-500 hover:bg-gray-50"
                    >
                        Cancel
                    </Button>
                    <Button
                        disabled={!file || !description || isUploading}
                        onClick={handleUpload}
                        className="h-12 flex-grow rounded-2xl bg-sacred-orange text-white font-bold hover:bg-orange-600 shadow-lg shadow-orange-500/20 disabled:opacity-50 transition-all gap-2"
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Uploading to Sacred Wall...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                Post Short Now
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default UploadShortModal;
