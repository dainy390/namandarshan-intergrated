import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { getApiUrl, getApiBaseUrl } from "@/utils/api";
import PostCreationBox from "./components/PostCreationBox";
import RealDevoteeSidebar from "./components/RealDevoteeSidebar";
import {
    devoteeContributions as initialMockPosts,
    devoteeJourneys,
    devoteeReviews
} from "@/data/devoteeWallData";
import {
    Heart,
    MessageCircle,
    Share2,
    MoreHorizontal,
    ChevronDown,
    Search,
    MapPin,
    Calendar,
    BadgeCheck,
    ArrowLeft
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CommentSection from "./components/CommentSection";
import ShareWaveMenu from "./components/ShareWaveMenu";
import { io } from "socket.io-client";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Trash2, Edit3 } from "lucide-react";
import { toast } from "sonner";

const DevoteeWallPage: React.FC = () => {
    const { isUserAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [visibleItems, setVisibleItems] = useState(6);
    const [isLoading, setIsLoading] = useState(false);
    const [posts, setPosts] = useState<any[]>([]);
    const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
    const [activeShareId, setActiveShareId] = useState<string | null>(null);
    const [postToDelete, setPostToDelete] = useState<string | null>(null);

    // Function to load all posts (DB + Mock + LocalStorage)
    const loadAllPosts = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch from New Dedicated Dedicated Posts API
            const response = await fetch(getApiUrl('/api/posts'));

            let dbPosts = [];
            if (response.ok) {
                dbPosts = await response.json();
            } else {
                console.warn(`[API] Posts fetch failed with status ${response.status}`);
            }

            // 2. Map DB posts to our UI structure
            const mappedDbPosts = Array.isArray(dbPosts) ? dbPosts.map((p: any) => ({
                ...p,
                id: p._id || p.id,
                userName: p.userName || "Blessed Devotee",
                userAvatar: p.userAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p._id || 'spiritual'}`,
                comment: p.description || "",
                image: (p.image && typeof p.image === 'string')
                    ? (p.image.startsWith('http') ? p.image : getApiUrl(p.image))
                    : null,
                location: p.placeName ? `${p.placeName}${p.stateName ? ', ' + p.stateName : ''}` : (p.location || "Sacred Space"),
                templeName: p.templeName || "Sacred Temple",
                date: p.createdAt ? (new Date(p.createdAt).toLocaleDateString() === new Date().toLocaleDateString() ? 'Today' : new Date(p.createdAt).toLocaleDateString()) : 'Recently',
                likes: p.likes || 0, // No more randomness - show real DB value
                targetLikes: p.targetLikes || 500,
                comments: (p.comments || []).map((c: any) => ({
                    ...c,
                    userName: c.userName || c.user || "Devotee",
                    userAvatar: c.userAvatar || ""
                }))
            })) : [];

            // 3. Merge with Mocks (DB posts at the top)
            const allPosts = [...mappedDbPosts, ...initialMockPosts];
            setPosts(allPosts);
        } catch (err) {
            console.error("Failed to load spiritual wall:", err);
            // Fallback to mock data on network error
            setPosts(initialMockPosts);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadAllPosts();

        // Socket.io for Real-time Global Updates
        const apiBaseUrl = getApiBaseUrl();
        const socket = io(apiBaseUrl);

        socket.on('wall_post_global', (newPost) => {
            setPosts(prev => [newPost, ...prev]);
        });

        socket.on('wall_post_deleted', (postId) => {
            setPosts(prev => prev.filter(p => p.id !== postId));
        });

        socket.on('wall_comment_global', ({ postId, comment }) => {
            setPosts(prev => prev.map(p => {
                if (p.id !== postId) return p;
                
                // 1. Check if the comment already exists by real ID (standard check)
                const alreadyExists = p.comments?.some((existing: any) => 
                    (existing._id && existing._id === comment._id) || 
                    (existing.id && existing.id === comment.id)
                );
                if (alreadyExists) return p;

                // 2. Optimistic Sync: Check for a matching temporary comment from the same user
                const optimisticMatchIndex = (p.comments || []).findIndex((c: any) => 
                    c.isOptimistic && 
                    c.userId === comment.userId && 
                    c.text === comment.text
                );

                if (optimisticMatchIndex !== -1) {
                    // Replace the optimistic comment with the real one from the server
                    const updatedComments = [...(p.comments || [])];
                    updatedComments[optimisticMatchIndex] = { ...comment, isOptimistic: false };
                    return { ...p, comments: updatedComments };
                }

                // 3. New comment from another user (or non-optimistic local)
                return { ...p, comments: [comment, ...(p.comments || [])] };
            }));
        });

        socket.on('wall_comment_deleted', ({ postId, commentId }) => {
            setPosts(prev => prev.map(p =>
                p.id === postId ? { ...p, comments: (p.comments || []).filter((c: any) => c._id !== commentId) } : p
            ));
        });

        socket.on('wall_like_global', ({ postId, likes }) => {
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes } : p));
        });

        socket.on('wall_post_deleted', (postId) => {
            setPosts(prev => prev.filter(p => p.id !== postId));
        });

        // Listen for new posts from PostCreationBox
        const handleNewPost = () => loadAllPosts();

        window.addEventListener("naman_post_created", handleNewPost);
        window.addEventListener("naman_post_deleted", handleNewPost);

        // Auto-like Simulation Interval (Every 3 seconds)
        const autoLikeInterval = setInterval(() => {
            setPosts(currentPosts => {
                let hasChanges = false;
                const nextPosts = currentPosts.map(post => {
                    // Only simulate visual growth for mock posts (real posts are handled by server cron)
                    const isMockPost = !post._id;

                    if (isMockPost && post.likes < (post.targetLikes || 500)) {
                        hasChanges = true;
                        const increment = Math.floor(Math.random() * 4) + 1;
                        return {
                            ...post,
                            likes: Math.min(post.likes + increment, post.targetLikes || 500)
                        };
                    }
                    return post;
                });
                return hasChanges ? nextPosts : currentPosts;
            });
        }, 3000);

        return () => {
            window.removeEventListener("naman_post_created", handleNewPost);
            window.removeEventListener("naman_post_deleted", handleNewPost);
            clearInterval(autoLikeInterval);
            socket.disconnect();
        };
    }, []);

    const handleLike = async (postId: string) => {
        if (!user) {
            alert("Please login first");
            navigate("/login", { state: { from: location.pathname } });
            return;
        }

        // Optimistic UI update
        setPosts(prev => prev.map(p =>
            p.id === postId ? { ...p, likes: p.likes + 1, isLiked: true } : p
        ));

        try {
            await fetch(getApiUrl(`/api/posts/${postId}/like`), { method: 'PATCH' });
        } catch (err) {
            console.error("Failed to sync like globally");
        }
    };

    const toggleComments = (postId: string) => {
        setExpandedComments(prev => {
            const next = new Set(prev);
            if (next.has(postId)) next.delete(postId);
            else next.add(postId);
            return next;
        });
    };

    const handleCommentAdded = (postId: string, newComment: any) => {
        setPosts(prev => prev.map(p =>
            p.id === postId ? { ...p, comments: [newComment, ...(p.comments || [])] } : p
        ));
    };

    const handleDelete = async () => {
        if (!user) {
            alert("Please login first");
            navigate("/login", { state: { from: location.pathname } });
            return;
        }

        if (!postToDelete) return;

        const id = postToDelete;

        // Optimistic UI update
        setPosts(prev => prev.filter(p => p.id !== id));
        setPostToDelete(null);

        // Update localStorage
        const storedPostsRaw = localStorage.getItem("devotee_posts");
        if (storedPostsRaw) {
            const storedPosts = JSON.parse(storedPostsRaw);
            const filteredPosts = storedPosts.filter((p: any) => p.id !== id);
            localStorage.setItem("devotee_posts", JSON.stringify(filteredPosts));
        }

        try {
            const response = await fetch(getApiUrl(`/api/posts/${id}`), { method: 'DELETE' });
            if (response.ok) {
                toast.success("🙏 Post removed from the sacred wall.");
            } else {
                console.error("Failed to sync delete globally");
            }
        } catch (err) {
            console.error("Failed to sync delete globally");
        }
    };

    const loadMore = () => {
        setIsLoading(true);
        setTimeout(() => {
            setVisibleItems(prev => prev + 4);
            setIsLoading(false);
        }, 800);
    };

    const handleBack = () => {
        if (location.state && (location.state as any).from) {
            navigate((location.state as any).from);
        } else if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate("/", { replace: true });
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
            <SEO
                title="Devotee Wall | Connect with Spiritual Community"
                description="Share your darshan experiences, photos, and connect with millions of devotees on NamanDarshan."
            />
            <Header />

            <main className="flex-grow pt-48 md:pt-[240px] pb-20">
                <div className="container max-w-[1400px] mx-auto px-4 md:px-6">

                    {/* Welcome Header */}
                    <div className="mb-8 space-y-4 animate-in fade-in slide-in-from-top-4 duration-700 text-center flex flex-col items-center">
                        <div className="flex items-center gap-3 justify-center">
                            <div className="h-px w-8 bg-gradient-to-r from-transparent to-sacred-orange" />
                            <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-sacred-orange">Community Gateway</span>
                            <div className="h-px w-8 bg-gradient-to-r from-sacred-orange to-transparent" />
                        </div>
                        <h1 className="text-4xl md:text-7xl font-black text-gray-900 tracking-tighter leading-tight max-w-4xl">
                            Welcome to <span className="text-gradient-sacred">Devotee Wall</span>
                        </h1>
                        <p className="text-base md:text-lg text-muted-foreground font-medium max-w-2xl leading-relaxed mx-auto">
                            A sacred space for the Naman Parivaar to share their divine experiences, DARSHAN journeys, and spiritual breakthroughs with 4 million+ devotees across the globe.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-10">

                        {/* Mobile Profile & Photos (Top) */}
                        <div className="lg:hidden flex flex-col gap-8 order-1">
                            <RealDevoteeSidebar journeys={devoteeJourneys} reviews={devoteeReviews} posts={posts} showProfileOnly />
                        </div>

                        {/* Left Feed Section (col-span-8) */}
                        <div className="lg:col-span-8 space-y-8 order-2">

                            {/* Layout-stable container for PostCreationBox */}
                            <div className={`transition-all duration-500 ease-in-out ${isUserAuthenticated ? 'min-h-[160px] opacity-100 mb-8' : 'min-h-0 h-0 opacity-0 mb-0 overflow-hidden'}`}>
                                {isUserAuthenticated && <PostCreationBox />}
                            </div>

                            {/* Spiritual Feed Header */}
                            <div className="flex items-center justify-between pt-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-sacred-orange animate-pulse" />
                                        <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                                            Spiritual Feed
                                        </h2>
                                    </div>
                                    <p className="text-sm text-muted-foreground font-medium">Recently updated stories from the community</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="hidden md:flex items-center bg-white border border-orange-50 rounded-full px-4 py-2 shadow-sm">
                                        <Search className="w-4 h-4 text-gray-400 mr-2" />
                                        <input type="text" placeholder="Search experiences..." className="bg-transparent border-none text-xs focus:ring-0 w-40" />
                                    </div>
                                    <Button variant="ghost" className="rounded-full w-10 h-10 p-0 hover:bg-orange-50">
                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                    </Button>
                                </div>
                            </div>

                            {/* Posts List */}
                            <div className="space-y-8">
                                {posts.slice(0, visibleItems).map((post) => (
                                    <Card key={post._id || post.id} className="card-light-sacred border-none bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all card-sacred-hover group">
                                        {/* Post Header */}
                                        <div className="flex items-center justify-between mb-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-orange-50 shadow-sm flex items-center justify-center bg-sacred-orange">
                                                    {/* Live Identity Override: Always show current user's latest avatar on their own posts */}
                                                    {((user?._id === post.userId || post.isLocal) && (user?.avatar || localStorage.getItem("user.profileImage"))) ? (
                                                        <img 
                                                            src={user?.avatar || localStorage.getItem("user.profileImage") || ""} 
                                                            alt={post.userName} 
                                                            className="w-full h-full object-cover" 
                                                        />
                                                    ) : post.userAvatar ? (
                                                        <img src={post.userAvatar} alt={post.userName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-white text-lg font-bold">ॐ</span>
                                                    )}
                                                </div>
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-bold text-gray-900 text-base">{post.userName}</span>
                                                        <BadgeCheck className="w-4 h-4 text-[#3897f0] fill-current border-2 border-white" />
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center text-[11px] text-muted-foreground font-black uppercase tracking-widest gap-1">
                                                            <MapPin className="w-3 h-3 text-sacred-orange" />
                                                            {post.location}
                                                        </div>
                                                        <span className="text-[10px] text-gray-300">•</span>
                                                        <div className="flex items-center text-[10px] text-gray-400 font-bold gap-1">
                                                            <Calendar className="w-3 h-3" />
                                                            {post.date}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Post Options Menu (Only for owner or local posts) */}
                                            {(user?._id === post.userId || post.isLocal) && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="text-gray-400 rounded-full hover:bg-orange-50 outline-none">
                                                            <MoreHorizontal className="w-5 h-5" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48 p-2 rounded-2xl border-orange-50 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
                                                        <DropdownMenuItem className="flex items-center gap-2 p-3 text-sm font-bold text-gray-700 hover:text-sacred-orange rounded-xl focus:bg-orange-50 cursor-pointer">
                                                            <Edit3 className="w-4 h-4" />
                                                            Edit Post
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => setPostToDelete(post.id)}
                                                            className="flex items-center gap-2 p-3 text-sm font-bold text-red-500 hover:text-red-600 rounded-xl focus:bg-red-50 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            Delete Forever
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </div>

                                        {/* Post Title/Temple */}
                                        <div className="mb-4">
                                            <h3 className="text-lg font-black text-gray-900 tracking-tight leading-snug group-hover:text-sacred-orange transition-colors">
                                                {post.templeName ? `My Divine visit to ${post.templeName}` : "My Sacred Experience"}
                                            </h3>
                                        </div>

                                        {/* Post Content */}
                                        <p className="text-gray-600 text-[15px] leading-relaxed mb-6">
                                            {post.comment}
                                        </p>

                                        {/* Post Image */}
                                        {post.image && (
                                            <div className="relative rounded-[28px] overflow-hidden mb-6 border border-orange-50/50 group/image">
                                                <img
                                                    src={post.image}
                                                    alt={post.templeName}
                                                    className="w-full h-auto max-h-[500px] object-cover transition-transform duration-700 group-hover/image:scale-[1.02]"
                                                />
                                                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover/image:opacity-100 transition-opacity" />
                                            </div>
                                        )}

                                        {/* Interaction Bar */}
                                        <div className="flex flex-col pt-4 border-t border-orange-50">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-6">
                                                    <button
                                                        onClick={() => handleLike(post.id)}
                                                        className="flex items-center gap-2 text-gray-500 hover:text-sacred-orange transition-colors group/btn"
                                                    >
                                                        <div className="p-2 rounded-full group-hover/btn:bg-orange-50 transition-all">
                                                            <Heart className={`w-6 h-6 ${post.isLiked ? 'fill-sacred-orange text-sacred-orange' : ''}`} />
                                                        </div>
                                                        <span className="text-sm font-black tracking-tight">{post.likes}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => toggleComments(post.id)}
                                                        className={`flex items-center gap-2 transition-colors group/btn-c ${expandedComments.has(post.id) ? 'text-blue-500' : 'text-gray-500 hover:text-blue-500'}`}
                                                    >
                                                        <div className="p-2 rounded-full group-hover/btn-c:bg-blue-50 transition-all">
                                                            <MessageCircle className={`w-6 h-6 ${expandedComments.has(post.id) ? 'fill-blue-50' : ''}`} />
                                                        </div>
                                                        <span className="text-sm font-black tracking-tight">{post.commentsCount || (post.comments ? post.comments.length : 0)}</span>
                                                    </button>

                                                    {activeShareId === post.id ? (
                                                        <div className="relative animate-in slide-in-from-left-4 duration-300">
                                                            <ShareWaveMenu
                                                                postId={post.id}
                                                                postTitle={post.templeName}
                                                                onClose={() => setActiveShareId(null)}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => setActiveShareId(post.id)}
                                                            className="flex items-center gap-2 text-gray-500 hover:text-green-500 transition-colors group/btn-s"
                                                        >
                                                            <div className="p-2 rounded-full group-hover/btn-s:bg-green-50 transition-all">
                                                                <Share2 className="w-6 h-6" />
                                                            </div>
                                                            <span className="text-[11px] font-black uppercase tracking-widest">Share</span>
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="hidden sm:flex -space-x-2">
                                                    {[1, 2, 3].map(i => (
                                                        <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-orange-100 p-0.5">
                                                            <div className="w-full h-full rounded-full bg-orange-200" />
                                                        </div>
                                                    ))}
                                                    <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-50 flex items-center justify-center text-[8px] font-black text-gray-400">
                                                        +2
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Comment Section (Expanding) */}
                                            {expandedComments.has(post.id) && (
                                                <CommentSection
                                                    postId={post.id}
                                                    postOwnerId={post.userId}
                                                    currentUserId={(user as any)?._id || (user as any)?.id || null}
                                                    initialComments={post.comments || []}
                                                    onCommentAdded={(newComment) => handleCommentAdded(post.id, newComment)}
                                                    onCommentDeleted={(commentId) => {
                                                        const isIndex = !isNaN(Number(commentId));
                                                        setPosts(prev => prev.map(p => {
                                                            if (p.id !== post.id) return p;

                                                            const currentComments = [...(p.comments || [])];
                                                            if (isIndex) {
                                                                // Remove by index for mock comments
                                                                currentComments.splice(Number(commentId), 1);
                                                            } else {
                                                                // Remove by real MongoDB ID
                                                                return { ...p, comments: currentComments.filter((c: any) => (c._id || c.id) !== commentId) };
                                                            }
                                                            return { ...p, comments: currentComments };
                                                        }));
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </Card>
                                ))}

                                {/* Load More Button */}
                                {visibleItems < posts.length && (
                                    <div className="flex justify-center pt-8">
                                        <Button
                                            onClick={loadMore}
                                            disabled={isLoading}
                                            className="h-14 px-10 rounded-[20px] bg-white border border-orange-100 text-sacred-orange font-black uppercase tracking-widest hover:bg-orange-50 hover:scale-105 transition-all shadow-sm"
                                        >
                                            {isLoading ? "Loading Sacred Stories..." : "View More Experiences"}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mobile Community Stats (Bottom) */}
                        <div className="lg:hidden flex flex-col gap-8 order-3">
                            <RealDevoteeSidebar journeys={devoteeJourneys} reviews={devoteeReviews} posts={posts} showCommunityOnly />
                        </div>

                        {/* Desktop Sidebar Section (col-span-4) */}
                        <div className="hidden lg:block lg:col-span-4">
                            <RealDevoteeSidebar journeys={devoteeJourneys} reviews={devoteeReviews} posts={posts} />
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            {/* Deletion Confirmation Dialog */}
            <AlertDialog open={!!postToDelete} onOpenChange={() => setPostToDelete(null)}>
                <AlertDialogContent className="rounded-[32px] border-none shadow-2xl p-8 max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-2xl font-black text-gray-900 tracking-tight mb-2">
                            Delete Spiritual Story?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-600 text-base leading-relaxed">
                            Are you sure you want to remove this experience from the sacred wall? This action cannot be undone and the story will be removed for all devotees.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-8 gap-3">
                        <AlertDialogCancel className="h-12 px-6 rounded-2xl border-orange-100 text-gray-500 font-bold hover:bg-orange-50 transition-all outline-none">
                            Keep Story
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="h-12 px-8 rounded-2xl bg-red-500 text-white font-bold hover:bg-red-600 transition-all border-none outline-none"
                        >
                            Confirm Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default DevoteeWallPage;
