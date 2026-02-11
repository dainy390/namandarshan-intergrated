import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/utils/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

const TempleForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    // Category state
    const [category, setCategory] = useState<"Domestic" | "International">("Domestic");

    const [formData, setFormData] = useState({
        name: "",
        location: "",
        description: "",
        image: "",
        // International Specific Fields
        subTitle: "",
        introHighlights: [] as string[], // Comma separated
        structureTitle: "",
        structureDesc: "",
        structurePoints: [] as string[],
        structureFooter: "",
        experienceTitle: "",
        experienceDesc: "",
        whyVisitTitle: "",
        whyVisitFooter: "",
        ctaTitle: "",
        ctaDescription: "",
        ctaText: "",
        ctaLink: "",
        visitorGuide: [] as { title: string; text: string }[],
        visitorGuideFooter: "",
        experienceSections: [] as { title: string; text: string }[],
        // Standard Fields (shared but mapped differently)
        historyArchitectureDesc: "",
        historyArchitectureImage: "",
        religiousSignificanceDesc: "",
        religiousSignificanceImage: "",
        festivalCelebrationsDesc: "",
        festivalCelebrationsImage: "",
        surroundingsDesc: "",
        faqs: [] as { question: string; answer: string }[],
        entryFee: "",
        darshanTimings: "",
        address: "",
        notableEvents: "",
        connectivity: "",
        darshanSchedule: [] as { label: string; time: string }[],
        seoTitle: "",
        seoDescription: "",
        seoKeywords: "",
        structuredData: "" as string | object
    });

    useEffect(() => {
        if (id) {
            fetchTemple();
        }
    }, [id]);

    const fetchTemple = async () => {
        try {
            const res = await fetch(getApiUrl(`/api/temples/${id}`));

            if (!res.ok) {
                toast({ title: "Temple not found", variant: "destructive" });
                navigate("/admin/temples");
                return;
            }

            const temple = await res.json();

            // Detect category based on keyword
            if (temple.seoKeywords?.toLowerCase().includes("international")) {
                setCategory("International");
            }

            // Handle introHighlights migration (string -> array)
            let highlightsArray: string[] = [];
            if (Array.isArray(temple.introHighlights)) {
                highlightsArray = temple.introHighlights;
            } else if (typeof temple.introHighlights === "string") {
                highlightsArray = temple.introHighlights.split(',').map((s: string) => s.trim()).filter(Boolean);
            }

            // Handle structurePoints
            let structurePointsArray: string[] = [];
            if (Array.isArray(temple.structurePoints)) {
                structurePointsArray = temple.structurePoints;
            }

            setFormData({
                ...temple,
                subTitle: temple.subTitle || "",
                introHighlights: highlightsArray,
                structureTitle: temple.structureTitle || "",
                structureDesc: temple.structureDesc || "",
                structurePoints: structurePointsArray,
                structureFooter: temple.structureFooter || "",
                experienceTitle: temple.experienceTitle || "",
                experienceDesc: temple.experienceDesc || "",
                whyVisitTitle: temple.whyVisitTitle || "",
                whyVisitFooter: temple.whyVisitFooter || "",
                ctaTitle: temple.ctaTitle || "",
                ctaDescription: temple.ctaDescription || "",
                ctaText: temple.ctaText || "",
                ctaLink: temple.ctaLink || "",
                experienceSections: temple.experienceSections || [],
                visitorGuide: temple.visitorGuide || [],
                visitorGuideFooter: temple.visitorGuideFooter || "",
                historyArchitectureDesc: temple.historyArchitectureDesc || "",
                historyArchitectureImage: temple.historyArchitectureImage || "",
                religiousSignificanceDesc: temple.religiousSignificanceDesc || "",
                religiousSignificanceImage: temple.religiousSignificanceImage || "",
                festivalCelebrationsDesc: temple.festivalCelebrationsDesc || "",
                festivalCelebrationsImage: temple.festivalCelebrationsImage || "",
                surroundingsDesc: temple.surroundingsDesc || "",
                faqs: temple.faqs || [],
                entryFee: temple.entryFee || "",
                darshanTimings: temple.darshanTimings || "",
                address: temple.address || "",
                notableEvents: temple.notableEvents || "",
                connectivity: temple.connectivity || "",
                darshanSchedule: temple.darshanSchedule || [],
                seoTitle: temple.seoTitle || "",
                seoDescription: temple.seoDescription || "",
                seoKeywords: temple.seoKeywords || "",
                structuredData: temple.structuredData || ""
            });
        } catch (error) {
            console.error("Error fetching temple:", error);
            toast({ title: "Error loading temple data", variant: "destructive" });
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFaqChange = (index: number, field: "question" | "answer", value: string) => {
        const newFaqs = [...formData.faqs];
        newFaqs[index][field] = value;
        setFormData({ ...formData, faqs: newFaqs });
    };

    const addFaq = () => {
        setFormData({ ...formData, faqs: [...formData.faqs, { question: "", answer: "" }] });
    };

    const removeFaq = (index: number) => {
        const newFaqs = formData.faqs.filter((_, i) => i !== index);
        setFormData({ ...formData, faqs: newFaqs });
    };

    // Intro Highlights Handlers (String Array)
    const handleHighlightChange = (index: number, value: string) => {
        const newHighlights = [...(formData.introHighlights as string[])]; // Assert array
        newHighlights[index] = value;
        setFormData({ ...formData, introHighlights: newHighlights });
    };

    const addHighlight = () => {
        setFormData({ ...formData, introHighlights: [...(formData.introHighlights as string[]), ""] });
    };

    const removeHighlight = (index: number) => {
        const newHighlights = (formData.introHighlights as string[]).filter((_, i) => i !== index);
        setFormData({ ...formData, introHighlights: newHighlights });
    };

    // Structure Points Handlers (String Array)
    const handleStructurePointChange = (index: number, value: string) => {
        const newPoints = [...(formData.structurePoints as string[])];
        newPoints[index] = value;
        setFormData({ ...formData, structurePoints: newPoints });
    };

    const addStructurePoint = () => {
        setFormData({ ...formData, structurePoints: [...(formData.structurePoints as string[]), ""] });
    };

    const removeStructurePoint = (index: number) => {
        const newPoints = (formData.structurePoints as string[]).filter((_, i) => i !== index);
        setFormData({ ...formData, structurePoints: newPoints });
    };

    // Experience Sections (Dynamic List) Handlers
    const handleExperienceSectionChange = (index: number, field: "title" | "text", value: string) => {
        const newSections = [...formData.experienceSections];
        newSections[index][field] = value;
        setFormData({ ...formData, experienceSections: newSections });
    };

    const addExperienceSectionRow = () => {
        setFormData({ ...formData, experienceSections: [...formData.experienceSections, { title: "", text: "" }] });
    };

    const removeExperienceSectionRow = (index: number) => {
        const newSections = formData.experienceSections.filter((_, i) => i !== index);
        setFormData({ ...formData, experienceSections: newSections });
    };


    // Visitor Guide (Dynamic List) Handlers
    const handleVisitorGuideChange = (index: number, field: "title" | "text", value: string) => {
        const newGuide = [...formData.visitorGuide];
        newGuide[index][field] = value;
        setFormData({ ...formData, visitorGuide: newGuide });
    };

    const addVisitorGuideRow = () => {
        setFormData({ ...formData, visitorGuide: [...formData.visitorGuide, { title: "", text: "" }] });
    };

    const removeVisitorGuideRow = (index: number) => {
        const newGuide = formData.visitorGuide.filter((_, i) => i !== index);
        setFormData({ ...formData, visitorGuide: newGuide });
    };

    const handleScheduleChange = (index: number, field: "label" | "time", value: string) => {
        const newSchedule = [...formData.darshanSchedule];
        newSchedule[index][field] = value;
        setFormData({ ...formData, darshanSchedule: newSchedule });
    };

    const addScheduleRow = () => {
        setFormData({ ...formData, darshanSchedule: [...formData.darshanSchedule, { label: "", time: "" }] });
    };

    const removeScheduleRow = (index: number) => {
        const newSchedule = formData.darshanSchedule.filter((_, i) => i !== index);
        setFormData({ ...formData, darshanSchedule: newSchedule });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = id ? getApiUrl(`/api/temples/${id}`) : getApiUrl("/api/temples");
            const method = id ? "PUT" : "POST";

            // Handle International Tagging
            let updatedKeywords = formData.seoKeywords || "";
            if (category === "International") {
                if (!updatedKeywords.toLowerCase().includes("international")) {
                    updatedKeywords = updatedKeywords ? `${updatedKeywords}, international` : "international";
                }
            } else {
                updatedKeywords = updatedKeywords.replace(/,?\s*international\s*,?/gi, "").trim();
            }

            // Handle Structured Data Parsing
            let parsedStructuredData = formData.structuredData;
            const strData = typeof formData.structuredData === 'string' ? formData.structuredData.trim() : '';

            if (strData !== '') {
                if (strData.startsWith('<script')) {
                    // It's a raw script tag, save as string
                    parsedStructuredData = strData;
                } else {
                    // Try to parse as JSON
                    try {
                        parsedStructuredData = JSON.parse(strData);
                    } catch (e) {
                        // If it fails parsing and doesn't look like a script, we can either
                        // 1. Error out (safest)
                        // 2. Save as string (risky if invalid)
                        // Let's stick to erroring out on invalid JSON unless it's a script tag
                        toast({ title: "Invalid JSON. Paste valid JSON or a <script> tag.", variant: "destructive" });
                        setLoading(false);
                        return;
                    }
                }
            }

            const payload = { ...formData, seoKeywords: updatedKeywords, structuredData: parsedStructuredData };

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Failed to save");

            toast({ title: `Temple ${id ? "updated" : "created"} successfully` });
            navigate("/admin/temples");
        } catch (error) {
            toast({ title: "Error saving temple", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold font-display mb-8">
                {id ? "Edit Temple" : "Add New Temple"}
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Category Selection */}
                <div className="bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <label className="block text-sm font-bold mb-3 text-slate-700">Temple Category</label>
                    <div className="flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-white transition-colors">
                            <input
                                type="radio"
                                name="category"
                                value="Domestic"
                                checked={category === "Domestic"}
                                onChange={() => setCategory("Domestic")}
                                className="w-5 h-5 text-amber-600 focus:ring-amber-500"
                            />
                            <span className="font-medium">Domestic (Standard Layout)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-white transition-colors">
                            <input
                                type="radio"
                                name="category"
                                value="International"
                                checked={category === "International"}
                                onChange={() => setCategory("International")}
                                className="w-5 h-5 text-amber-600 focus:ring-amber-500"
                            />
                            <span className="font-medium">International (Special Layout)</span>
                        </label>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">
                        {category === "International" ? "Temple Name / Hero Title" : "Name"}
                    </label>
                    <Input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                {category === "International" && (
                    <div>
                        <label className="block text-sm font-medium mb-2">Hero Subtitle</label>
                        <Input
                            name="subTitle"
                            value={formData.subTitle}
                            onChange={handleChange}
                            placeholder="e.g. A Spiritual Home of Lord Krishna..."
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium mb-2">Location</label>
                    <Input
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">
                        {category === "International" ? "Intro Text / Description (Paragraphs)" : "Description"}
                    </label>
                    <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={4}
                    />
                </div>

                {category === "International" && (
                    <div>
                        <label className="block text-sm font-medium mb-2">Intro Highlights (List Items)</label>
                        <div className="space-y-2">
                            {(formData.introHighlights as string[]).map((highlight, index) => (
                                <div key={index} className="flex gap-2 items-center">
                                    <Input
                                        value={highlight}
                                        onChange={(e) => handleHighlightChange(index, e.target.value)}
                                        placeholder={`Highlight ${index + 1}`}
                                    />
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeHighlight(index)} className="text-red-500">
                                        <span className="text-lg">×</span>
                                    </Button>
                                </div>
                            ))}
                            <Button type="button" variant="outline" onClick={addHighlight} className="w-full text-sm">
                                + Add Highlight
                            </Button>
                        </div>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium mb-2">Image URL (local path or http)</label>
                    <Input
                        name="image"
                        value={formData.image}
                        onChange={handleChange}
                        required
                        placeholder="/assets/kedarnath.jpg"
                    />
                </div>

                <div className="border-t pt-4 mt-4">
                    <h2 className="text-xl font-bold mb-4">
                        {category === "International" ? "Spiritual Essence Section" : "Historical & Architectural Splendor"}
                    </h2>

                    {category === "International" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Section Title</label>
                                <Input
                                    name="structureTitle"
                                    value={formData.structureTitle}
                                    onChange={handleChange}
                                    placeholder="The Spiritual Essence..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Section Description</label>
                                <Input
                                    name="structureDesc"
                                    value={formData.structureDesc}
                                    onChange={handleChange}
                                    placeholder="Brief intro..."
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {category === "International" ? "Essence Points (List Items)" : "Description"}
                            </label>
                            {category === "International" ? (
                                <div className="space-y-2">
                                    {(formData.structurePoints as string[]).map((point, index) => (
                                        <div key={index} className="flex gap-2 items-center">
                                            <Input
                                                value={point}
                                                onChange={(e) => handleStructurePointChange(index, e.target.value)}
                                                placeholder={`Essence Point ${index + 1}`}
                                            />
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeStructurePoint(index)} className="text-red-500">
                                                <span className="text-lg">×</span>
                                            </Button>
                                        </div>
                                    ))}
                                    <Button type="button" variant="outline" onClick={addStructurePoint} className="w-full text-sm">
                                        + Add Essence Point
                                    </Button>
                                    <p className="text-xs text-slate-500 italic">These points cycle through 5 distinct icons (Heart, Users, Star, Pin, Music) in order.</p>
                                </div>
                            ) : (
                                <Textarea
                                    name="historyArchitectureDesc"
                                    value={formData.historyArchitectureDesc}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Enter details..."
                                />
                            )}
                        </div>
                        {category === "International" && (
                            <div className="mt-4">
                                <label className="block text-sm font-medium mb-2">Section Footer</label>
                                <Input
                                    name="structureFooter"
                                    value={formData.structureFooter}
                                    onChange={handleChange}
                                    placeholder="Devotees feel not like visitors..."
                                />
                            </div>
                        )}
                        {category !== "International" && (
                            <div>
                                <label className="block text-sm font-medium mb-2">Image URL</label>
                                <Input
                                    name="historyArchitectureImage"
                                    value={formData.historyArchitectureImage}
                                    onChange={handleChange}
                                    placeholder="/assets/history.jpg"
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="border-t pt-4 mt-4">
                    <h2 className="text-xl font-bold mb-4">
                        {category === "International" ? "Darshan Experience Section" : "Religious Significance"}
                    </h2>

                    {category === "International" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Section Title</label>
                                <Input
                                    name="experienceTitle"
                                    value={formData.experienceTitle}
                                    onChange={handleChange}
                                    placeholder="Darshan Experience at..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Section Description</label>
                                <Input
                                    name="experienceDesc"
                                    value={formData.experienceDesc}
                                    onChange={handleChange}
                                    placeholder="A personal and soulful..."
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {category === "International" ? "Experience Sections (Dynamic List)" : "Description"}
                            </label>
                            {category === "International" ? (
                                <div className="space-y-4">
                                    <p className="text-sm text-slate-500 italic mb-2">
                                        Add structured experience points (Title + Description) instead of a single paragraph.
                                    </p>
                                    {formData.experienceSections.map((section, index) => (
                                        <div key={index} className="flex gap-2 items-start bg-slate-50 p-3 rounded border border-slate-200">
                                            <div className="flex-1 space-y-2">
                                                <Input
                                                    placeholder="Title (e.g. Morning Aarti)"
                                                    value={section.title}
                                                    onChange={(e) => handleExperienceSectionChange(index, "title", e.target.value)}
                                                    className="font-bold"
                                                />
                                                <Textarea
                                                    placeholder="Description (e.g. A serene start to the day...)"
                                                    value={section.text}
                                                    onChange={(e) => handleExperienceSectionChange(index, "text", e.target.value)}
                                                    rows={2}
                                                />
                                            </div>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeExperienceSectionRow(index)} className="text-red-500 mt-1">
                                                <span className="text-lg">×</span>
                                            </Button>
                                        </div>
                                    ))}
                                    <Button type="button" variant="outline" onClick={addExperienceSectionRow} className="w-full text-sm">
                                        + Add Experience Section
                                    </Button>
                                </div>
                            ) : (
                                <Textarea
                                    name="religiousSignificanceDesc"
                                    value={formData.religiousSignificanceDesc}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Enter details..."
                                />
                            )}
                        </div>
                        {category !== "International" && (
                            <div>
                                <label className="block text-sm font-medium mb-2">Image URL</label>
                                <Input
                                    name="religiousSignificanceImage"
                                    value={formData.religiousSignificanceImage}
                                    onChange={handleChange}
                                    placeholder="/assets/religious.jpg"
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="border-t pt-4 mt-4">
                    <h2 className="text-xl font-bold mb-4">
                        {category === "International" ? "Why Visit Section" : "Surroundings Area & Attractions"}
                    </h2>

                    {category === "International" && (
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-2">Section Title</label>
                            <Input
                                name="whyVisitTitle"
                                value={formData.whyVisitTitle}
                                onChange={handleChange}
                                placeholder="Why Devotees Visit..."
                            />
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {category === "International" ? "Reason Points (One per line)" : "Description (Format: 'Attraction Name : Description')"}
                            </label>
                            <Textarea
                                name="surroundingsDesc"
                                value={formData.surroundingsDesc}
                                onChange={handleChange}
                                rows={6}
                                placeholder="Enter details..."
                            />
                        </div>
                    </div>

                    {category === "International" && (
                        <div className="mt-4">
                            <label className="block text-sm font-medium mb-2">Footer Quote</label>
                            <Input
                                name="whyVisitFooter"
                                value={formData.whyVisitFooter}
                                onChange={handleChange}
                                placeholder="...stands as a bridge between..."
                            />
                        </div>
                    )}
                </div>

                {/* Domestic Only Fields */}
                {category === "Domestic" && (
                    <div className="border-t pt-4 mt-4">
                        <h2 className="text-xl font-bold mb-4">Festivals & Celebrations</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Description</label>
                                <Textarea
                                    name="festivalCelebrationsDesc"
                                    value={formData.festivalCelebrationsDesc}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Enter details about festivals..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Image URL</label>
                                <Input
                                    name="festivalCelebrationsImage"
                                    value={formData.festivalCelebrationsImage}
                                    onChange={handleChange}
                                    placeholder="/assets/festivals.jpg"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {category === "International" && (
                    <div className="border-t pt-4 mt-4">
                        <h2 className="text-xl font-bold mb-4">Call to Action (Map Section)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Title</label>
                                <Input
                                    name="ctaTitle"
                                    value={formData.ctaTitle}
                                    onChange={handleChange}
                                    placeholder="Experience Divine Grace"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Button Text</label>
                                <Input
                                    name="ctaText"
                                    value={formData.ctaText}
                                    onChange={handleChange}
                                    placeholder="Plan Your Visit Now"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Description</label>
                                <Input
                                    name="ctaDescription"
                                    value={formData.ctaDescription}
                                    onChange={handleChange}
                                    placeholder="Let Divine Darshan..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Button Link / Action</label>
                                <Input
                                    name="ctaLink"
                                    value={formData.ctaLink}
                                    onChange={handleChange}
                                    placeholder="#visitor-info"
                                />
                            </div>
                        </div>
                    </div>
                )}
                {/* ... Rest of the form (FAQ, Visitor Info, SEO, Buttons) ... */}
                <div className="border-t pt-4 mt-4">
                    <h2 className="text-xl font-bold mb-4">FAQ Section</h2>
                    <div className="space-y-4">
                        {formData.faqs.map((faq, index) => (
                            <div key={index} className="bg-muted/50 p-4 rounded-lg relative">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeFaq(index)}
                                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                                >
                                    Remove
                                </Button>
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Question {index + 1}</label>
                                        <Input
                                            value={faq.question}
                                            onChange={(e) => handleFaqChange(index, "question", e.target.value)}
                                            placeholder="Enter question..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Answer</label>
                                        <Textarea
                                            value={faq.answer}
                                            onChange={(e) => handleFaqChange(index, "answer", e.target.value)}
                                            rows={2}
                                            placeholder="Enter answer..."
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                        <Button type="button" variant="outline" onClick={addFaq} className="w-full">
                            + Add FAQ Question
                        </Button>
                    </div>
                </div>

                <div className="border-t pt-4 mt-4">
                    <h2 className="text-xl font-bold mb-4">Visitor Information</h2>

                    {category === "International" ? (
                        <div className="space-y-4">
                            <p className="text-sm text-slate-500 italic mb-4">
                                For International Temples, add custom "What to Know" sections (e.g. Dress Code, Timings).
                            </p>

                            {formData.visitorGuide.map((item, index) => (
                                <div key={index} className="flex gap-2 items-start bg-slate-50 p-3 rounded">
                                    <div className="flex-1 space-y-2">
                                        <Input
                                            placeholder="Heading (e.g. Dress Code)"
                                            value={item.title}
                                            onChange={(e) => handleVisitorGuideChange(index, "title", e.target.value)}
                                            className="font-bold"
                                        />
                                        <Textarea
                                            placeholder="Description (e.g. Modest attire required...)"
                                            value={item.text}
                                            onChange={(e) => handleVisitorGuideChange(index, "text", e.target.value)}
                                            rows={2}
                                        />
                                    </div>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeVisitorGuideRow(index)} className="text-red-500 mt-1">
                                        <span className="text-lg">×</span>
                                    </Button>
                                </div>
                            ))}

                            <Button type="button" variant="outline" className="w-full" onClick={addVisitorGuideRow}>
                                + Add "What to Know" Section
                            </Button>

                            <div className="mt-4">
                                <label className="block text-sm font-medium mb-2">Bottom Note / Footer</label>
                                <Input
                                    name="visitorGuideFooter"
                                    value={formData.visitorGuideFooter}
                                    onChange={handleChange}
                                    placeholder="e.g. Timings and events may vary during festivals..."
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Standard Domestic Visitor Info */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Entry Fee</label>
                                <Input
                                    name="entryFee"
                                    value={formData.entryFee}
                                    onChange={handleChange}
                                    placeholder="Free / Rs. 50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Darshan Timings (Legacy Text)</label>
                                <Textarea
                                    name="darshanTimings"
                                    value={formData.darshanTimings}
                                    onChange={handleChange}
                                    rows={2}
                                    placeholder="06:00 AM - 12:00 PM&#10;04:00 PM - 09:00 PM"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Detailed Darshan Schedule (New)</label>
                                <div className="space-y-3">
                                    {formData.darshanSchedule.map((row, index) => (
                                        <div key={index} className="flex gap-2 items-center">
                                            <Input
                                                placeholder="Label (e.g. Morning)"
                                                value={row.label}
                                                onChange={(e) => handleScheduleChange(index, "label", e.target.value)}
                                                className="flex-1"
                                            />
                                            <Input
                                                placeholder="Time (e.g. 6AM - 12PM)"
                                                value={row.time}
                                                onChange={(e) => handleScheduleChange(index, "time", e.target.value)}
                                                className="flex-1"
                                            />
                                            <Button type="button" variant="destructive" size="icon" onClick={() => removeScheduleRow(index)}>
                                                <span className="text-lg">×</span>
                                            </Button>
                                        </div>
                                    ))}
                                    <Button type="button" variant="outline" className="w-full" onClick={addScheduleRow}>
                                        + Add Schedule Row
                                    </Button>
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Address</label>
                                <Input
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Full address..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Notable Events</label>
                                <Textarea
                                    name="notableEvents"
                                    value={formData.notableEvents}
                                    onChange={handleChange}
                                    rows={2}
                                    placeholder="Events..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Connectivity</label>
                                <Textarea
                                    name="connectivity"
                                    value={formData.connectivity}
                                    onChange={handleChange}
                                    rows={2}
                                    placeholder="How to reach..."
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="border-t pt-4 mt-4">
                    <h2 className="text-xl font-bold mb-4">SEO Settings</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">SEO Title</label>
                            <Input
                                name="seoTitle"
                                value={formData.seoTitle}
                                onChange={handleChange}
                                placeholder="Meta Title"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">SEO Description</label>
                            <Textarea
                                name="seoDescription"
                                value={formData.seoDescription}
                                onChange={handleChange}
                                rows={2}
                                placeholder="Meta Description"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">SEO Keywords</label>
                            <Input
                                name="seoKeywords"
                                value={formData.seoKeywords}
                                onChange={handleChange}
                                placeholder="Comma separated keywords"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Structured Data (JSON-LD)</label>
                            <p className="text-xs text-slate-500 mb-2">Paste valid JSON object OR the entire <code>&lt;script&gt;</code> tag.</p>
                            <Textarea
                                name="structuredData"
                                value={typeof formData.structuredData === 'object' ? JSON.stringify(formData.structuredData, null, 2) : formData.structuredData}
                                onChange={(e) => {
                                    try {
                                        // Try to parse to ensure it's valid JSON, but store string for editing
                                        setFormData({ ...formData, structuredData: e.target.value });
                                    } catch (err) {
                                        setFormData({ ...formData, structuredData: e.target.value });
                                    }
                                }}
                                rows={10}
                                placeholder='{ "@context": "https://schema.org", "@type": "Place", ... }'
                                className="font-mono text-xs"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 pt-4">
                    <Button type="button" variant="outline" onClick={() => navigate("/admin/temples")}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Temple"}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default TempleForm;
