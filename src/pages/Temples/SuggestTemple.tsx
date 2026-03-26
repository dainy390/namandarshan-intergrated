import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { getApiUrl } from "@/utils/api";
import { toast } from "sonner";
import { Camera, Send, MapPin, Info, User, Heart } from "lucide-react";
import DevoteeWall from "@/components/temples/DevoteeWall";
import LiveCommentsWidget from "@/components/common/LiveCommentsWidget";

const SuggestTemple = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const initialName = searchParams.get("name") || "";

    const [formData, setFormData] = useState({
        templeName: initialName,
        location: "",
        description: "",
        userName: "",
        experience: "",
    });

    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (initialName) {
            setFormData(prev => ({ ...prev, templeName: initialName }));
        }
    }, [initialName]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            setImages(prev => [...prev, ...newFiles]);

            const newPreviews = newFiles.map(file => URL.createObjectURL(file));
            setPreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => {
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.templeName.trim()) {
            toast.error("Temple name is required");
            return;
        }

        setIsSubmitting(true);
        try {
            // In a real app, you'd upload images to Cloudinary/S3 first
            // For now, we'll send the form data. If backend expects URLs, we'd handle that.
            const response = await fetch(getApiUrl("/api/suggest-temple"), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...formData,
                    pageUrl: window.location.href,
                    // images: previews, // Mocking image URLs for now
                }),
            });

            if (response.ok) {
                toast.success("🙏 Thank you! Your contribution will help other devotees.");
                setTimeout(() => navigate("/temples"), 3000);
            } else {
                throw new Error("Failed to submit");
            }
        } catch (error) {
            console.error("Submission error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-stone-50">
            <LiveCommentsWidget />
            <SEO
                title="Add a New Temple | Namandarshan"
                description="Help us grow the spiritual community by suggesting a new temple and sharing your experience."
            />
            <Header />

            <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                <div className="container mx-auto px-4 max-w-3xl">
                    <div className="text-center mb-10 animate-fade-in">
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-orange-600 mb-4">
                            🛕 Add a New Temple
                        </h1>
                        <p className="text-muted-foreground text-lg py-2">
                            Join our mission to document every sacred space. Your contribution guides fellow devotees on their divine paths. 🙏
                        </p>
                    </div>
                </div>

                <DevoteeWall />

                <div className="container mx-auto px-4 max-w-3xl">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section 1: Temple Information */}
                        <Card className="p-6 shadow-md border-orange-100 bg-white rounded-2xl overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-2 h-full bg-orange-500"></div>
                            <div className="flex items-center gap-2 mb-6">
                                <Info className="w-5 h-5 text-orange-500" />
                                <h2 className="text-xl font-bold text-gray-800">Temple Information</h2>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="templeName">Temple Name*</Label>
                                    <Input
                                        id="templeName"
                                        name="templeName"
                                        value={formData.templeName}
                                        onChange={handleInputChange}
                                        placeholder="Enter temple name..."
                                        className="focus-visible:ring-orange-500"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="location">Location (City, State)*</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="location"
                                            name="location"
                                            value={formData.location}
                                            onChange={handleInputChange}
                                            placeholder="e.g. Varanasi, Uttar Pradesh"
                                            className="pl-10 focus-visible:ring-orange-500"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Short Description (Optional)</Label>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Tell us a bit about this temple..."
                                        className="focus-visible:ring-orange-500 min-h-[100px]"
                                    />
                                </div>
                            </div>
                        </Card>

                        {/* Section 2: Devotee Contribution */}
                        <Card className="p-6 shadow-md border-orange-100 bg-white rounded-2xl overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-2 h-full bg-orange-500"></div>
                            <div className="flex items-center gap-2 mb-6">
                                <Camera className="w-5 h-5 text-orange-500" />
                                <h2 className="text-xl font-bold text-gray-800">Devotee Wall Contribution</h2>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <Label>Upload Photos</Label>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                        {previews.map((preview, index) => (
                                            <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-orange-100 bg-orange-50 group">
                                                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(index)}
                                                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <span className="sr-only">Remove</span>
                                                    &times;
                                                </button>
                                            </div>
                                        ))}
                                        <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-orange-200 rounded-lg bg-orange-50/30 hover:bg-orange-50 hover:border-orange-400 transition-colors cursor-pointer group">
                                            <Camera className="w-8 h-8 text-orange-300 group-hover:text-orange-500 mb-2" />
                                            <span className="text-xs text-orange-600 font-medium">Add Photo</span>
                                            <input
                                                type="file"
                                                multiple
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="experience">Your Experience (Optional)</Label>
                                    <Textarea
                                        id="experience"
                                        name="experience"
                                        value={formData.experience}
                                        onChange={handleInputChange}
                                        placeholder="Share your spiritual moment at this temple..."
                                        className="focus-visible:ring-orange-500 min-h-[120px]"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="userName">Your Name (Optional)</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            id="userName"
                                            name="userName"
                                            value={formData.userName}
                                            onChange={handleInputChange}
                                            placeholder="Enter your name"
                                            className="pl-10 focus-visible:ring-orange-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </Card>



                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-8 text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 shadow-xl shadow-orange-200 rounded-2xl transition-all hover:scale-[1.02] flex items-center justify-center gap-3 group"
                        >
                            {isSubmitting ? "Submitting..." : (
                                <>
                                    <span>Submit Temple & Experience</span>
                                    <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </>
                            )}
                        </Button>
                    </form>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default SuggestTemple;
