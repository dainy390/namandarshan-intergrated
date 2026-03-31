import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getApiUrl } from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { MediaUploader } from "./components/MediaUploader";

const PujaForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: "",
        slug: "",
        image: "",
        description: "",
        about: "",
        benefits: "",
        samagri: "",
        timing: "",
        duration: "",
        location: "",
        imageFit: "cover",
        gloryTitle: "",
        process: [] as { title: string; description: string }[],
        faqs: [] as { question: string; answer: string }[],
        importance: [] as { title: string; description: string }[],
        seoTitle: "",
        seoDescription: "",
        seoKeywords: "",
        structuredData: ""
    });

    useEffect(() => {
        if (id) {
            fetchPuja();
        }
    }, [id]);

    const fetchPuja = async () => {
        try {
            const res = await fetch(getApiUrl(`/api/pujas/${id}`));
            if (!res.ok) {
                toast({ title: "Puja not found", variant: "destructive" });
                navigate("/admin/puja");
                return;
            }

            const data = await res.json();
            setFormData({
                ...data,
                process: data.process || [],
                faqs: data.faqs || [],
                importance: data.importance || [],
                imageFit: data.imageFit || "cover",
                slug: data.slug || "",
                gloryTitle: data.gloryTitle || "",
                seoTitle: data.seoTitle || "",
                seoDescription: data.seoDescription || "",
                seoKeywords: data.seoKeywords || "",
                structuredData: data.structuredData || ""
            });
        } catch (error) {
            console.error("Error fetching puja:", error);
            toast({ title: "Failed to fetch data", variant: "destructive" });
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Arrays Management
    const handleArrayChange = (arrayName: 'process' | 'faqs' | 'importance', index: number, field: string, value: string) => {
        const newArray = [...formData[arrayName]];
        // @ts-ignore
        newArray[index][field] = value;
        setFormData({ ...formData, [arrayName]: newArray });
    };

    const addArrayItem = (arrayName: 'process' | 'faqs' | 'importance') => {
        let newItem = {};
        if (arrayName === 'faqs') {
            newItem = { question: "", answer: "" };
        } else {
            newItem = { title: "", description: "" };
        }
        setFormData({ ...formData, [arrayName]: [...formData[arrayName], newItem] });
    };

    const removeArrayItem = (arrayName: 'process' | 'faqs' | 'importance', index: number) => {
        const newArray = formData[arrayName].filter((_, i) => i !== index);
        setFormData({ ...formData, [arrayName]: newArray });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = id ? getApiUrl(`/api/pujas/${id}`) : getApiUrl("/api/pujas");
            const method = id ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error("Failed to save");

            toast({ title: `Puja ${id ? "updated" : "added"} successfully` });
            navigate("/admin/puja");
        } catch (error) {
            console.error("Save error:", error);
            toast({ title: "Error saving puja details", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto bg-white min-h-screen">
            <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" onClick={() => navigate("/admin/puja")}>
                    <ArrowLeft className="w-4 h-4" />
                </Button>
                <h1 className="text-3xl font-bold font-display">{id ? "Edit Puja" : "Add New Puja"}</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Details */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Basic Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold mb-2">Title *</label>
                            <Input name="title" value={formData.title} onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Slug (URL endpoint)</label>
                            <Input name="slug" value={formData.slug} onChange={handleChange} placeholder="e.g., sunderkand-path-puja" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold mb-2">Short Description *</label>
                            <Textarea name="description" value={formData.description} onChange={handleChange} required />
                        </div>
                        <MediaUploader 
                            label="Main Image" 
                            value={formData.image} 
                            onChange={(url) => setFormData({ ...formData, image: url })} 
                        />
                        <div>
                            <label className="block text-sm font-semibold mb-2">Image Fit</label>
                            <select
                                name="imageFit"
                                value={formData.imageFit}
                                onChange={handleChange}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                            >
                                <option value="cover">Cover (Fills area)</option>
                                <option value="contain">Contain (Shows whole image)</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold mb-2">About (Full Detail) *</label>
                            <Textarea name="about" value={formData.about} onChange={handleChange} rows={4} required />
                        </div>
                    </div>
                </div>

                {/* Logistics */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Logistics & Samagri</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold mb-2">Timing *</label>
                            <Input name="timing" value={formData.timing} onChange={handleChange} placeholder="e.g., Tuesday or Saturday" required />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Duration *</label>
                            <Input name="duration" value={formData.duration} onChange={handleChange} placeholder="e.g., 2 to 3 hours" required />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Location *</label>
                            <Input name="location" value={formData.location} onChange={handleChange} placeholder="e.g., Online / Temple" required />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold mb-2">Samagri Included *</label>
                            <Textarea name="samagri" value={formData.samagri} onChange={handleChange} placeholder="List items" required />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-semibold mb-2">Benefits *</label>
                            <Textarea name="benefits" value={formData.benefits} onChange={handleChange} required />
                        </div>
                    </div>
                </div>

                {/* Significance / Importance */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Glory & Significance</h2>
                    <div className="mb-4">
                        <label className="block text-sm font-semibold mb-2">Glory Section Custom Title</label>
                        <Input name="gloryTitle" value={formData.gloryTitle} onChange={handleChange} placeholder="e.g., Sunderkand in Ayodhya" />
                    </div>
                    {formData.importance.map((item, index) => (
                        <div key={index} className="flex gap-4 items-start border p-4 bg-white rounded-md mb-2">
                            <div className="flex-1 space-y-2">
                                <Input placeholder="Point Title" value={item.title} onChange={(e) => handleArrayChange('importance', index, 'title', e.target.value)} />
                                <Textarea placeholder="Description" value={item.description} onChange={(e) => handleArrayChange('importance', index, 'description', e.target.value)} />
                            </div>
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeArrayItem('importance', index)}>
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => addArrayItem('importance')}>
                        <Plus className="w-4 h-4 mr-2" /> Add Importance Point
                    </Button>
                </div>

                {/* Process Steps */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 border-b pb-2">Ritual Process Steps</h2>
                    {formData.process.map((item, index) => (
                        <div key={index} className="flex gap-4 items-start border p-4 bg-white rounded-md mb-2">
                            <div className="flex-1 space-y-2">
                                <Input placeholder="Step Title" value={item.title} onChange={(e) => handleArrayChange('process', index, 'title', e.target.value)} />
                                <Textarea placeholder="Step Description" value={item.description} onChange={(e) => handleArrayChange('process', index, 'description', e.target.value)} />
                            </div>
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeArrayItem('process', index)}>
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => addArrayItem('process')}>
                        <Plus className="w-4 h-4 mr-2" /> Add Process Step
                    </Button>
                </div>

                {/* FAQs */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 border-b pb-2">FAQs</h2>
                    {formData.faqs.map((faq, index) => (
                        <div key={index} className="flex gap-4 items-start border p-4 bg-white rounded-md mb-2">
                            <div className="flex-1 space-y-2">
                                <Input placeholder="Question" value={faq.question} onChange={(e) => handleArrayChange('faqs', index, 'question', e.target.value)} />
                                <Textarea placeholder="Answer" value={faq.answer} onChange={(e) => handleArrayChange('faqs', index, 'answer', e.target.value)} />
                            </div>
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeArrayItem('faqs', index)}>
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => addArrayItem('faqs')}>
                        <Plus className="w-4 h-4 mr-2" /> Add FAQ
                    </Button>
                </div>

                {/* SEO */}
                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 border-b pb-2">SEO Settings</h2>
                    <div className="grid grid-cols-1 gap-4">
                        <Input name="seoTitle" placeholder="SEO Title" value={formData.seoTitle} onChange={handleChange} />
                        <Textarea name="seoDescription" placeholder="SEO Description" value={formData.seoDescription} onChange={handleChange} />
                        <Input name="seoKeywords" placeholder="SEO Keywords (comma separated)" value={formData.seoKeywords} onChange={handleChange} />
                        <div>
                            <label className="block text-sm font-medium mb-2">Structured Data (JSON-LD)</label>
                            <p className="text-xs text-slate-500 mb-2">Paste valid JSON object OR the entire <code>&lt;script&gt;</code> tag.</p>
                            <Textarea
                                name="structuredData"
                                value={typeof formData.structuredData === 'object' ? JSON.stringify(formData.structuredData, null, 2) : formData.structuredData}
                                onChange={(e) => {
                                    setFormData({ ...formData, structuredData: e.target.value });
                                }}
                                rows={10}
                                placeholder='{ "@context": "https://schema.org", "@type": "Service", ... }'
                                className="font-mono text-xs"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4 pt-6">
                    <Button type="button" variant="outline" onClick={() => navigate("/admin/puja")}>Cancel</Button>
                    <Button type="submit" disabled={loading} className="bg-orange-600 hover:bg-orange-700">
                        {loading ? "Saving..." : "Save Puja"}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default PujaForm;
