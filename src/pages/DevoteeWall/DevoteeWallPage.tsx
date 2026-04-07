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
    MapPin,
    Calendar,
    BadgeCheck,
    Trash2,
    Edit3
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
import { toast } from "sonner";

const ExpandableText: React.FC<{ text: string }> = ({ text }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const words = text.split(/\s+/);

    if (words.length <= 30) {
        return <p className="text-gray-600 text-[15px] leading-relaxed mb-6">{text}</p>;
    }

    const displayedText = isExpanded ? text : words.slice(0, 30).join(" ") + "...";

    return (
        <div className="mb-6">
            <p className="text-gray-600 text-[15px] leading-relaxed inline">
                {displayedText}
            </p>
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-sacred-orange font-bold text-sm ml-2 hover:underline transition-all"
            >
                {isExpanded ? "Show Less" : "See More"}
            </button>
        </div>
    );
};

const PostSkeleton: React.FC = () => (
    <Card className="border-none bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.02)] rounded-[32px] animate-pulse">
        <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 rounded-full bg-gray-100" />
            <div className="flex flex-col gap-2">
                <div className="w-24 h-4 bg-gray-100 rounded-lg" />
                <div className="w-32 h-3 bg-gray-50 rounded-lg" />
            </div>
        </div>
        <div className="space-y-3 mb-6">
            <div className="w-full h-4 bg-gray-100 rounded-lg" />
            <div className="w-5/6 h-4 bg-gray-100 rounded-lg" />
        </div>
        <div className="w-full h-64 bg-gray-50 rounded-[28px]" />
        <div className="flex items-center gap-8 mt-6 pt-6 border-t border-gray-50">
            <div className="w-12 h-8 bg-gray-50 rounded-full" />
            <div className="w-12 h-8 bg-gray-50 rounded-full" />
            <div className="w-12 h-8 bg-gray-50 rounded-full" />
        </div>
    </Card>
);

const DevoteeWallPage: React.FC = () => {
    const { isUserAuthenticated, user, isLoading: authLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [visibleItems, setVisibleItems] = useState(6);
    
    const [isLoading, setIsLoading] = useState(false);
    
    // Stale-While-Revalidate: Initialize from cache if possible
    const [posts, setPosts] = useState<any[]>(() => {
        try {
            const cached = localStorage.getItem('naman_wall_cache');
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (e) { console.error("Cache init failed", e); }
        return []; // Start empty if no cache
    });
    const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
    const [activeShareId, setActiveShareId] = useState<string | null>(null);
    const [postToDelete, setPostToDelete] = useState<string | null>(null);

    // Function to load all posts (DB + Mock + LocalStorage)
    const loadAllPosts = async (silent = false) => {
        if (!silent) setIsLoading(true);
        try {
            // 1. Fetch from New Dedicated Dedicated Posts API
            const response = await fetch(getApiUrl('/api/posts'));

            let dbPosts = [];
            if (response.ok) {
                dbPosts = await response.json();
            } else {
                console.warn(`[API] Posts fetch failed with status ${response.status}`);
            }

            // Helper to get consistent User ID for storage
            const currentUserId = user?._id || localStorage.getItem('temp_user_id');
            const storageKey = `liked_posts_${currentUserId || 'guest'}`;

            const getLikedPosts = () => {
                const stored = localStorage.getItem(storageKey);
                return stored ? JSON.parse(stored) : [];
            };
            const localLikes = getLikedPosts();

            const mappedDbPosts = Array.isArray(dbPosts) ? dbPosts.map((p: any) => {
                const pid = p._id || p.id;
                return {
                    ...p,
                    id: pid,
                    userName: p.userName || "Blessed Devotee",
                    userAvatar: (p.userAvatar && typeof p.userAvatar === 'string' && p.userAvatar !== "DELETED")
                        ? (p.userAvatar.startsWith('http') ? p.userAvatar : getApiUrl(p.userAvatar))
                        : "",
                    comment: p.description || "",
                    image: (p.image && typeof p.image === 'string')
                        ? (p.image.startsWith('http') ? p.image : getApiUrl(p.image))
                        : null,
                    location: p.placeName ? `${p.placeName}${p.stateName ? ', ' + p.stateName : ''}` : (p.location || "Sacred Space"),
                    templeName: p.templeName || "Sacred Temple",
                    date: p.createdAt ? (new Date(p.createdAt).toLocaleDateString() === new Date().toLocaleDateString() ? 'Today' : new Date(p.createdAt).toLocaleDateString()) : 'Recently',
                    likes: p.likes || 0,
                    // Check server-side likedBy OR local persistent storage
                    isLiked: (Array.isArray(p.likedBy) && currentUserId && p.likedBy.includes(currentUserId)) || localLikes.includes(pid),
                    targetLikes: p.targetLikes || 500,
                    comments: (p.comments || []).map((c: any) => ({
                        ...c,
                        userName: c.userName || c.user || "Devotee",
                        userAvatar: (c.userAvatar && typeof c.userAvatar === 'string' && c.userAvatar !== "DELETED")
                            ? (c.userAvatar.startsWith('http') ? c.userAvatar : getApiUrl(c.userAvatar))
                            : ""
                    }))
                };
            }) : [];

            // 3. Use real DB posts ONLY
            const allPosts = mappedDbPosts;
            setPosts(allPosts);

            // 4. Update cache with top 30 posts for next visit
            try {
                localStorage.setItem('naman_wall_cache', JSON.stringify(allPosts.slice(0, 30)));
            } catch (e) {
                console.warn("Failed to update wall cache", e);
            }
        } catch (err) {
            console.error("Failed to load spiritual wall:", err);
            // Fallback to mock data on network error
            setPosts(initialMockPosts);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // High Speed Background Sync:
        // We already have mock data in our initial state.
        // This call will silently fetch DB posts and update the feed.
        loadAllPosts(true); 

        const apiBaseUrl = getApiBaseUrl();
        const socket = io(apiBaseUrl);

        socket.on('wall_post_global', (newPost: any) => {
            setPosts(prev => [newPost, ...prev]);
        });

        socket.on('wall_post_deleted', (postId: string) => {
            setPosts(prev => prev.filter(p => p.id !== postId));
        });

        socket.on('wall_comment_global', ({ postId, comment }: any) => {
            setPosts(prev => prev.map(p => {
                if (p.id !== postId) return p;

                const alreadyExists = p.comments?.some((existing: any) => {
                    const eid = String(existing._id || existing.id || '');
                    const cid = String(comment._id || comment.id || '');
                    const isSameId = eid !== '' && cid !== '' && eid === cid;
                    const isSameContent = existing.text === comment.text && 
                                        existing.userId === comment.userId &&
                                        Math.abs(new Date(existing.createdAt).getTime() - new Date(comment.createdAt).getTime()) < 5000;
                    return isSameId || isSameContent;
                });
                if (alreadyExists) {
                    console.log("[Socket] Duplicate comment detected, skipping", comment.text);
                    return p;
                }

                const optimisticMatchIndex = (p.comments || []).findIndex((c: any) =>
                    c.isOptimistic &&
                    c.userId === comment.userId &&
                    c.text === comment.text
                );

                if (optimisticMatchIndex !== -1) {
                    const updatedComments = [...(p.comments || [])];
                    updatedComments[optimisticMatchIndex] = { ...comment, isOptimistic: false };
                    return { ...p, comments: updatedComments };
                }

                return { ...p, comments: [comment, ...(p.comments || [])] };
            }));
        });

        socket.on('wall_comment_deleted', ({ postId, commentId }: any) => {
            setPosts(prev => prev.map(p =>
                p.id === postId ? { ...p, comments: (p.comments || []).filter((c: any) => (c._id || c.id) !== commentId) } : p
            ));
        });

        socket.on('wall_like_global', ({ postId, likes }: any) => {
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes } : p));
        });

        const handleNewPost = () => loadAllPosts();

        window.addEventListener("naman_post_created", handleNewPost);
        window.addEventListener("naman_post_deleted", handleNewPost);

        return () => {
            window.removeEventListener("naman_post_created", handleNewPost);
            window.removeEventListener("naman_post_deleted", handleNewPost);
            socket.disconnect();
        };
    }, [user, authLoading]);

    const handleLike = async (postId: string) => {
        if (!user) {
            toast.error("Please login to share your blessings 🙏");
            navigate("/login", { state: { from: location.pathname } });
            return;
        }

        const currentId = user?._id || localStorage.getItem('temp_user_id');
        const storageKey = `liked_posts_${currentId || 'guest'}`;
        const storedLikes = JSON.parse(localStorage.getItem(storageKey) || "[]");
        const alreadyLiked = storedLikes.includes(postId);

        // Optimistic UI update and toggle logic
        setPosts(prev => prev.map(p => {
            if (p.id !== postId) return p;

            if (alreadyLiked) {
                return { ...p, likes: Math.max(0, p.likes - 1), isLiked: false };
            } else {
                return { ...p, likes: p.likes + 1, isLiked: true };
            }
        }));

        // Persist locally
        let nextLikes;
        if (alreadyLiked) {
            nextLikes = storedLikes.filter((id: string) => id !== postId);
        } else {
            nextLikes = [...storedLikes, postId];
        }
        localStorage.setItem(storageKey, JSON.stringify(nextLikes));

        try {
            await fetch(getApiUrl(`/api/posts/${postId}/like`), {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('userToken')}`
                }
            });
        } catch (err) {
            console.error("Failed to sync like globally:", err);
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
        setPosts(prev => prev.map(p => {
            if (p.id !== postId) return p;

            // Check if already added by socket to prevent double-posting
            const alreadyExists = p.comments?.some((existing: any) => {
                const eid = String(existing._id || existing.id || '');
                const cid = String(newComment._id || newComment.id || '');
                const isSameId = eid !== '' && cid !== '' && eid === cid;
                const isSameContent = existing.text === newComment.text && 
                                    existing.userId === newComment.userId &&
                                    Math.abs(new Date(existing.createdAt).getTime() - new Date(newComment.createdAt).getTime()) < 5000;
                return isSameId || isSameContent;
            });

            if (alreadyExists) {
                console.log("[API] Duplicate comment detected, skipping", newComment.text);
                return p;
            }
            return { ...p, comments: [newComment, ...(p.comments || [])] };
        }));
    };

    const handleDelete = async () => {
        if (!user) return;
        if (!postToDelete) return;

        const id = postToDelete;
        setPosts(prev => prev.filter(p => p.id !== id));
        setPostToDelete(null);

        try {
            const response = await fetch(getApiUrl(`/api/posts/${id}`), {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('userToken')}`
                }
            });
            if (response.ok) {
                toast.success("🙏 Post removed from the sacred wall.");
            }
        } catch (err) {
            console.error("Failed to sync delete globally:", err);
        }
    };

    const loadMore = () => {
        setIsLoading(true);
        setTimeout(() => {
            setVisibleItems(prev => prev + 4);
            setIsLoading(false);
        }, 800);
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
            <SEO
                title="Sanatan Wall | Connect with Spiritual Community"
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
                            Welcome to <span className="text-gradient-sacred">Sanatan Wall</span>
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

                            <div className={`transition-all duration-500 ease-in-out ${isUserAuthenticated ? 'min-h-[160px] opacity-100 mb-8' : 'min-h-0 h-0 opacity-0 mb-0 overflow-hidden'}`}>
                                {isUserAuthenticated && <PostCreationBox />}
                            </div>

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
                            </div>

                            <div className="space-y-8 min-h-[500px]">
                                {isLoading && posts.length === 0 ? (
                                    <>
                                        <PostSkeleton />
                                        <PostSkeleton />
                                        <PostSkeleton />
                                    </>
                                ) : (
                                    posts.slice(0, visibleItems).map((post) => (
                                        <Card key={post._id || post.id} className="card-light-sacred border-none bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all card-sacred-hover group animate-in fade-in duration-500">
                                            <div className="flex items-center justify-between mb-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-orange-50 shadow-sm flex items-center justify-center bg-sacred-orange">
                                                        {(user?._id === post.userId || post.isLocal) && (localStorage.getItem("user.profileImage") === "DELETED") ? (
                                                            <span className="text-white text-lg font-bold uppercase" id={`avatar-initial-${post.id}`}>
                                                                {post.userName ? post.userName.charAt(0) : "ॐ"}
                                                            </span>
                                                        ) : (user?._id === post.userId || post.isLocal) && (user?.avatar && user.avatar.trim() !== "") ? (
                                                            <img
                                                                src={getApiUrl(user.avatar)}
                                                                alt={post.userName}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (user?._id === post.userId || post.isLocal) && (localStorage.getItem("user.profileImage") && localStorage.getItem("user.profileImage") !== "" && localStorage.getItem("user.profileImage") !== "DELETED") ? (
                                                            <img
                                                                src={getApiUrl(localStorage.getItem("user.profileImage") || "")}
                                                                alt={post.userName}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (post.userAvatar && post.userAvatar.trim() !== "" && post.userAvatar !== "DELETED") ? (
                                                            <img src={post.userAvatar} alt={post.userName} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span className="text-white text-lg font-bold uppercase" id={`avatar-initial-${post.id}`}>
                                                                {post.userName ? post.userName.charAt(0) : "ॐ"}
                                                            </span>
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

                                            <ExpandableText text={post.comment} />

                                            {post.image && (
                                                <div className="relative rounded-[28px] overflow-hidden mb-6 border border-orange-50/50 group/image bg-orange-50/20 aspect-video md:aspect-auto">
                                                    <img
                                                        src={post.image}
                                                        alt={post.templeName}
                                                        loading={posts.indexOf(post) < 2 ? "eager" : "lazy"}
                                                        className="w-full h-auto max-h-[500px] object-cover transition-transform duration-700 group-hover/image:scale-[1.02]"
                                                    />
                                                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover/image:opacity-100 transition-opacity" />
                                                </div>
                                            )}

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
                                                        <button
                                                            onClick={() => setActiveShareId(post.id)}
                                                            className="flex items-center gap-2 text-gray-500 hover:text-green-500 transition-colors group/btn-s"
                                                        >
                                                            <div className="p-2 rounded-full group-hover/btn-s:bg-green-50 transition-all">
                                                                <Share2 className="w-6 h-6" />
                                                            </div>
                                                            <span className="text-[11px] font-black uppercase tracking-widest">Share</span>
                                                        </button>
                                                    </div>
                                                </div>

                                                {expandedComments.has(post.id) && (
                                                    <CommentSection
                                                        postId={post.id}
                                                        postOwnerId={post.userId}
                                                        currentUserId={(user as any)?._id || (user as any)?.id || localStorage.getItem("temp_user_id") || null}
                                                        initialComments={Array.isArray(post.comments) ? post.comments : []}
                                                        onCommentAdded={(newComment) => handleCommentAdded(post.id, newComment)}
                                                        onCommentDeleted={(commentId) => {
                                                            setPosts(prev => prev.map(p => {
                                                                if (p.id !== post.id) return p;
                                                                return { ...p, comments: (p.comments || []).filter((c: any) => (c._id || c.id) !== commentId) };
                                                            }));
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        </Card>
                                    ))
                                )}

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

                        <div className="lg:hidden flex flex-col gap-8 order-3">
                            <RealDevoteeSidebar journeys={devoteeJourneys} reviews={devoteeReviews} posts={posts} showCommunityOnly />
                        </div>

                        <div className="hidden lg:block lg:col-span-4">
                            <RealDevoteeSidebar journeys={devoteeJourneys} reviews={devoteeReviews} posts={posts} />
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            <AlertDialog open={!!postToDelete} onOpenChange={() => setPostToDelete(null)}>
                <AlertDialogContent className="rounded-[32px] border-none shadow-2xl p-8 max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-2xl font-black text-gray-900 tracking-tight mb-2">
                            Delete Spiritual Story?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-600 text-base leading-relaxed">
                            Are you sure you want to remove this experience from the sacred wall? This action cannot be undone.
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

            {activeShareId && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="w-full max-w-md bg-white rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <ShareWaveMenu
                            postId={activeShareId}
                            postTitle={posts.find(p => p.id === activeShareId)?.templeName || "Sacred Story"}
                            onClose={() => setActiveShareId(null)}
                        />
                    </div>
                </div>
            )}        </div>
    );
};

export default DevoteeWallPage;
