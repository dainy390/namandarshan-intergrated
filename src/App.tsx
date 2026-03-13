import React, { Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
const Index = React.lazy(() => import('./pages/Index'));
const ExclusivePackages = React.lazy(() => import('./pages/ExclusivePackages'));
const Yatra = React.lazy(() => import('./pages/Yatra'));
const Temples = React.lazy(() => import('./pages/Temples'));
const Darshan = React.lazy(() => import('./pages/Darshan'));
const Puja = React.lazy(() => import('./pages/Puja'));
const PujaDetails = React.lazy(() => import('./pages/Puja/PujaDetails'));
const PujaBooking = React.lazy(() => import('./pages/Puja/PujaBooking'));
const Prasadam = React.lazy(() => import('./pages/Prasadam'));
const PrasadamDetails = React.lazy(() => import('./pages/Prasadam/PrasadamDetails'));
const Chadhava = React.lazy(() => import('./pages/Chadhava'));
const ChadhavaDetails = React.lazy(() => import('./pages/Chadhava/ChadhavaDetails'));
const Mahashivratri = React.lazy(() => import('./pages/Mahashivratari'));
const InternationalTemple = React.lazy(() => import('./pages/InternationalTemple'));
const Astro = React.lazy(() => import('./pages/Astro'));
const VedicConsultants = React.lazy(() => import('./pages/Astro/VedicConsultants'));
const LiveDarshan = React.lazy(() => import('./pages/LiveDarshan'));
const LiveDarshanDetail = React.lazy(() => import('./pages/LiveDarshan/LiveDarshanDetail'));
import ScrollToTop from "./components/ScrollToTop";
import FloatingActionButtons from "./components/layout/FloatingActionButtons";
import MyTrips from "./pages/MyTrips";
import Referral from "./pages/Referral";
import AiYatraPlanner from "./pages/AiYatraPlanner";
import Login from "./pages/Login";
import AdminLogin from "./pages/Admin/AdminLogin";
import NotFound from "./pages/NotFound";
import TempleList from "./pages/Admin/TempleList";
import TempleForm from "./pages/Admin/TempleForm";
import TempleDetails from "./pages/Temples/TempleDetails";
import DarshanList from "./pages/Admin/DarshanList";
import DarshanForm from "./pages/Admin/DarshanForm";
import PrasadamList from "./pages/Admin/PrasadamList";
import PrasadamForm from "./pages/Admin/PrasadamForm";
import ChadhavaList from "./pages/Admin/ChadhavaList";
import ChadhavaForm from "./pages/Admin/ChadhavaForm";
import Game from "./pages/Game";

import DarshanBookingPage from "./pages/Darshan/DarshanBookingPage";

import AboutUs from "./pages/AboutUs";
import NewsEvents from "./pages/NewsEvents";
import NewsDetail from "./pages/NewsEvents/NewsDetail";
import Gallery from "./pages/Gallery";
import TermsConditions from "./pages/TermsConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";

import KedarnathBlog from "./pages/Blogs/KedarnathBlog";
import RamMandirBlog from "./pages/Blogs/RamMandirBlog";
import TirupatiBlog from "./pages/Blogs/TirupatiBlog";
import ShirdiYatra from "./pages/Yatra/ShirdiYatra";
import CharDhamYatra from "./pages/Yatra/CharDhamYatra";
import KedarnathYatra from "./pages/Yatra/KedarnathYatra";
import AyodhyaYatra from "./pages/Yatra/AyodhyaYatra";
import VrindavanYatra from "./pages/Yatra/VrindavanYatra";
import JagannathYatra from "./pages/Yatra/JagannathYatra";
import KedarnathLegend from "./pages/Blogs/KedarnathLegend";
import JagannathMystery from "./pages/Blogs/JagannathMystery";
import GoldenTempleBlog from "./pages/Blogs/GoldenTempleBlog";
import ChardhamBlog from "./pages/Blogs/ChardhamBlog";
import KashiBlog from "./pages/Blogs/KashiBlog";
import MahakaleshwarBlog from "./pages/Blogs/MahakaleshwarBlog";
import VedicAstrologyBlog from "./pages/Blogs/VedicAstrologyBlog";
import ShirdiPromisesBlog from "./pages/Blogs/ShirdiPromisesBlog";
import Holi2026Blog from "./pages/Blogs/Holi2026Blog";
import MathuraJanmabhoomiHuranga from "./pages/Blogs/MathuraHurangaBlog";
import GokulHoliBlog from "./pages/Blogs/GokulHoliBlog";
import PhalenHoliBlog from "./pages/Blogs/PhalenHoliBlog";
import DaujiHurangaBlog from "./pages/Blogs/DaujiHurangaBlog";
import PhagNimantranBlog from "./pages/Blogs/PhagNimantranBlog";
import LadduMarHoliBlog from "./pages/Blogs/LadduMarHoliBlog";
import LathmarHoliBlog from "./pages/Blogs/LathmarHoliBlog";
import NandgaonLathmarHoliBlog from "./pages/Blogs/NandgaonLathmarHoliBlog";
import RangbharniEkadashiBlog from "./pages/Blogs/RangbharniEkadashiBlog";
import AstrologyComparisonBlog from "./pages/Blogs/AstrologyComparisonBlog";
const MyTrips = React.lazy(() => import('./pages/MyTrips'));
const Referral = React.lazy(() => import('./pages/Referral'));
const AiYatraPlanner = React.lazy(() => import('./pages/AiYatraPlanner'));
const DailyAarti = React.lazy(() => import('./pages/DailyAarti'));
const AiKundali = React.lazy(() => import('./pages/AiKundali'));
const KundaliReport = React.lazy(() => import('./pages/AiKundali/KundaliReport'));
const Login = React.lazy(() => import('./pages/Login'));
const AdminLogin = React.lazy(() => import('./pages/Admin/AdminLogin'));
const ThankYou = React.lazy(() => import('./pages/ThankYou'));
const NotFound = React.lazy(() => import('./pages/NotFound'));
const TempleList = React.lazy(() => import('./pages/Admin/TempleList'));
const TempleForm = React.lazy(() => import('./pages/Admin/TempleForm'));
const TempleDetails = React.lazy(() => import('./pages/Temples/TempleDetails'));
const DarshanList = React.lazy(() => import('./pages/Admin/DarshanList'));
const DarshanForm = React.lazy(() => import('./pages/Admin/DarshanForm'));
const PrasadamList = React.lazy(() => import('./pages/Admin/PrasadamList'));
const PrasadamForm = React.lazy(() => import('./pages/Admin/PrasadamForm'));
const ChadhavaList = React.lazy(() => import('./pages/Admin/ChadhavaList'));
const ChadhavaForm = React.lazy(() => import('./pages/Admin/ChadhavaForm'));
const PujaList = React.lazy(() => import('./pages/Admin/PujaList'));
const PujaForm = React.lazy(() => import('./pages/Admin/PujaForm'));
const Game = React.lazy(() => import('./pages/Game'));

const DarshanBookingPage = React.lazy(() => import('./pages/Darshan/DarshanBookingPage'));
const DarshanNestedLayout = React.lazy(() => import('./pages/Darshan/NestedDarshan/DarshanNestedLayout'));
const TempleSection = React.lazy(() => import('./pages/Darshan/NestedDarshan/sections/TempleSection'));
const DarshanSection = React.lazy(() => import('./pages/Darshan/NestedDarshan/sections/DarshanSection'));
const PujaSection = React.lazy(() => import('./pages/Darshan/NestedDarshan/sections/PujaSection'));
const ChadhavaSection = React.lazy(() => import('./pages/Darshan/NestedDarshan/sections/ChadhavaSection'));
const PrasadamSection = React.lazy(() => import('./pages/Darshan/NestedDarshan/sections/PrasadamSection'));

const AboutUs = React.lazy(() => import('./pages/AboutUs'));
const NewsEvents = React.lazy(() => import('./pages/NewsEvents'));
const NewsDetail = React.lazy(() => import('./pages/NewsEvents/NewsDetail'));
const Gallery = React.lazy(() => import('./pages/Gallery'));
const TermsConditions = React.lazy(() => import('./pages/TermsConditions'));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));

const KedarnathBlog = React.lazy(() => import('./pages/Blogs/KedarnathBlog'));
const RamMandirBlog = React.lazy(() => import('./pages/Blogs/RamMandirBlog'));
const TirupatiBlog = React.lazy(() => import('./pages/Blogs/TirupatiBlog'));
const ShirdiYatra = React.lazy(() => import('./pages/Yatra/ShirdiYatra'));
const CharDhamYatra = React.lazy(() => import('./pages/Yatra/CharDhamYatra'));
const KedarnathYatra = React.lazy(() => import('./pages/Yatra/KedarnathYatra'));
const AyodhyaYatra = React.lazy(() => import('./pages/Yatra/AyodhyaYatra'));
const VrindavanYatra = React.lazy(() => import('./pages/Yatra/VrindavanYatra'));
const JagannathYatra = React.lazy(() => import('./pages/Yatra/JagannathYatra'));
const KedarnathLegend = React.lazy(() => import('./pages/Blogs/KedarnathLegend'));
const JagannathMystery = React.lazy(() => import('./pages/Blogs/JagannathMystery'));
const GoldenTempleBlog = React.lazy(() => import('./pages/Blogs/GoldenTempleBlog'));
const ChardhamBlog = React.lazy(() => import('./pages/Blogs/ChardhamBlog'));
const KashiBlog = React.lazy(() => import('./pages/Blogs/KashiBlog'));
const MahakaleshwarBlog = React.lazy(() => import('./pages/Blogs/MahakaleshwarBlog'));
const VedicAstrologyBlog = React.lazy(() => import('./pages/Blogs/VedicAstrologyBlog'));
const ShirdiPromisesBlog = React.lazy(() => import('./pages/Blogs/ShirdiPromisesBlog'));
const Holi2026Blog = React.lazy(() => import('./pages/Blogs/Holi2026Blog'));
const PhagNimantranBlog = React.lazy(() => import('./pages/Blogs/PhagNimantranBlog'));
const LadduMarHoliBlog = React.lazy(() => import('./pages/Blogs/LadduMarHoliBlog'));
const LathmarHoliBlog = React.lazy(() => import('@/pages/Blogs/LathmarHoliBlog'));
const NandgaonLathmarHoliBlog = React.lazy(() => import('@/pages/Blogs/NandgaonLathmarHoliBlog'));
const RangbharniEkadashiBlog = React.lazy(() => import('@/pages/Blogs/RangbharniEkadashiBlog'));
const MathuraJanmabhoomiBlog = React.lazy(() => import('@/pages/Blogs/MathuraJanmabhoomiBlog'));
const GokulChhadimarHoliBlog = React.lazy(() => import('@/pages/Blogs/GokulChhadimarHoliBlog'));
const PhalenGaonHoliBlog = React.lazy(() => import('@/pages/Blogs/PhalenGaonHoliBlog'));
const DaujiHurangaBlog = React.lazy(() => import('@/pages/Blogs/DaujiHurangaBlog'));
const SunMoonSignBlog = React.lazy(() => import('@/pages/Blogs/SunMoonSignBlog'));
const AstrologyComparisonBlog = React.lazy(() => import('./pages/Blogs/AstrologyComparisonBlog'));
// ... existing imports ...


const Blogs = React.lazy(() => import('./pages/Blogs'));
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import ResetPassword from "./pages/Login/ResetPassword";
import { GoogleOAuthProvider } from "@react-oauth/google";

// CRM Pages
const CRMLogin = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.CRMLogin })));
const CRMDashboard = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.CRMDashboard })));
const AdminPanel = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.AdminPanel })));
const TeamStats = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.TeamStats })));
const BlastMail = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.BlastMail })));
const DarshanCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.DarshanCRM })));
const AstroCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.AstroCRM })));
const YatraCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.YatraCRM })));
const InquiryCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.InquiryCRM })));
const OpsCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.OpsCRM })));
const OpsLogin = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.OpsLogin })));
const ChadhawaCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.ChadhawaCRM })));
const PujaCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.PujaCRM })));
const PrasadamCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.PrasadamCRM })));
const FormDumpsCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.FormDumpsCRM })));
const AllLeadsCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.AllLeadsCRM })));
const DevoteeTrackingCRM = React.lazy(() => import('./pages/CRM').then(module => ({ default: module.DevoteeTrackingCRM })));

const queryClient = new QueryClient();

import { ThemeProvider } from "./components/theme-provider";

import BackButtonListener from "./components/BackButtonListener";
import UserActivityTracker from "./components/common/UserActivityTracker";

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <ThemeProvider defaultTheme="smart" storageKey="vite-ui-theme">
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <ScrollToTop />
                <FloatingActionButtons />
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/exclusive-temple-darshan-packeges" element={<ExclusivePackages />} />
                  <Route path="/referral" element={<Referral />} />
                  <Route path="/ai-yatra-planner" element={<AiYatraPlanner />} />
                  <Route path="/yatra" element={<Yatra />} />
                  <Route path="/shirdi-yatra" element={<ShirdiYatra />} />
                  <Route path="/char-dham-yatra" element={<CharDhamYatra />} />
                  <Route path="/kedarnath-yatra" element={<KedarnathYatra />} />
                  <Route path="/ayodhya-yatra" element={<AyodhyaYatra />} />
                  <Route path="/vrindavan-yatra" element={<VrindavanYatra />} />
                  <Route path="/jagannath-yatra" element={<JagannathYatra />} />
                  <Route path="/temples" element={<Temples />} />
                  <Route path="/temples/:slug" element={<TempleDetails />} />
                  <Route path="/darshan" element={<Darshan />} />
                  <Route path="/darshan/:slug" element={<DarshanBookingPage />} />
                  <Route path="/puja" element={<Puja />} />
                  <Route path="/puja/:slug" element={<PujaDetails />} />

                  <Route path="/puja/booking" element={<PujaBooking />} />
                  <Route path="/prasadam" element={<Prasadam />} />
                  <Route path="/prasadam/:slug" element={<PrasadamDetails />} />
                  <Route path="/chadhava" element={<Chadhava />} />
                  <Route path="/chadhava/:slug" element={<ChadhavaDetails />} />

                  <Route path="/astro-naman" element={<Astro />} />
                  <Route path="/live-darshan" element={<LiveDarshan />} />
                  <Route path="/live-darshan/:slug" element={<LiveDarshanDetail />} />
                  <Route path="/my-trips" element={<MyTrips />} />
                  <Route path="/login" element={<Login />} />
                  {/* Blog Routes */}
                  <Route path="/blogs" element={<Blogs />} />
                  <Route path="/blog" element={<Blogs />} />
                  <Route path="/blog/shirdi-yatra" element={<ShirdiYatra />} />
                  <Route path="/blogs/legend-of-kedarnath" element={<KedarnathLegend />} />
                  <Route path="/blogs/mysteries-of-jagannath-puri" element={<JagannathMystery />} />
                  <Route path="/blog/kedarnath-temple-yatra-history-legend" element={<KedarnathBlog />} />
                  <Route path="/blog/ram-mandir-ayodhya-history-darshan-guide" element={<RamMandirBlog />} />
                  <Route path="/blog/tirupati-balaji-darshan-booking-laddu-mystery" element={<TirupatiBlog />} />
                  {/* New Blogs */}
                  <Route path="/blog/golden-temple-amritsar-history-langar-guide" element={<GoldenTempleBlog />} />
                  <Route path="/blog/chardham-yatra-medical-tips-packing-guide" element={<ChardhamBlog />} />
                  <Route path="/blog/kashi-vishwanath-moksha-ganga-aarti-guide" element={<KashiBlog />} />
                  <Route path="/blog/mahakaleshwar-ujjain-jyotirlinga-bhasma-aarti" element={<MahakaleshwarBlog />} />
                  <Route path="/blog/shirdi-sai-baba-11-vachan-promises-meaning" element={<ShirdiPromisesBlog />} />
                  <Route path="/blog/vedic-astrology-temple-remedies" element={<VedicAstrologyBlog />} />
                  <Route path="/blog/holi-2026-history-significance-rituals" element={<Holi2026Blog />} />
                  <Route path="/blog/mathura-janmabhoomi-huranga-2026-darshan-guide" element={<MathuraJanmabhoomiHuranga />} />
                  <Route path="/blog/gokul-chhadimar-holi-2026-darshan-guide" element={<GokulHoliBlog />} />
                  <Route path="/blog/phalen-gaon-holi-2026-fire-ritual-travel-guide" element={<PhalenHoliBlog />} />
                  <Route path="/blog/dauji-huranga-baldeo-2026-darshan-guide" element={<DaujiHurangaBlog />} />
                  <Route path="/blog/phag-nimantran-barsana-holi-guide" element={<PhagNimantranBlog />} />
                  <Route path="/blog/laddu-mar-holi-barsana-guide" element={<LadduMarHoliBlog />} />
                  <Route path="/blog/lathmar-holi-barsana-2026-darshan-guide" element={<LathmarHoliBlog />} />
                  <Route path="/blog/nandgaon-lathmar-holi-2026-darshan-guide" element={<NandgaonLathmarHoliBlog />} />
                  <Route path="/blog/rangbharni-ekadashi-vrindavan-2026-darshan-guide" element={<RangbharniEkadashiBlog />} />
                  <Route path="/blog/vedic-vs-western-astrology-difference" element={<AstrologyComparisonBlog />} />
                  {/* CRM Routes */}
                  <Route path="/crm" element={<CRMLogin />} />
                  <Route path="/crm/dashboard" element={<CRMDashboard />} />
                  <Route path="/crm/admin" element={<AdminPanel />} />
                  <Route path="/crm/team-stats" element={<TeamStats />} />
                  <Route path="/crm/blast-mail" element={<BlastMail />} />
                  <Route path="/crm/darshan" element={<DarshanCRM />} />
                  <Route path="/crm/astro" element={<AstroCRM />} />
                  <Route path="/crm/package" element={<PackageCRM />} />
                  <Route path="/crm/inquiry" element={<InquiryCRM />} />
                  {/* Ops Routes */}
                  <Route path="/ops" element={<Navigate to="/ops/login" replace />} />
                  <Route path="/ops/login" element={<OpsLogin />} />
                  <Route path="/ops/dashboard" element={<OpsCRM />} />
                  <Route path="/crm/chadhawa" element={<ChadhawaCRM />} />
                  <Route path="/crm/puja" element={<PujaCRM />} />
                  <Route path="/crm/prasadam" element={<PrasadamCRM />} />

                  <Route path="/admin/prasadam/edit/:id" element={<PrasadamForm />} />

                  <Route path="/admin/chadhava" element={<ChadhavaList />} />
                  <Route path="/admin/chadhava/new" element={<ChadhavaForm />} />
                  <Route path="/admin/chadhava/edit/:id" element={<ChadhavaForm />} />


                  <Route path="/admin/login" element={<AdminLogin />} />

                  {/* Admin Routes - Protected */}
                  <Route path="/game" element={<Game />} />
                  <Route element={<ProtectedRoute authType="admin" redirectPath="/admin/login" />}>
                    <Route path="/admin" element={<TempleList />} />
                    <Route path="/admin/temples" element={<TempleList />} />
                    <Route path="/admin/temples/new" element={<TempleForm />} />
                    <Route path="/admin/temples/edit/:id" element={<TempleForm />} />

                    <Route path="/admin/darshan" element={<DarshanList />} />
                    <Route path="/admin/darshan/new" element={<DarshanForm />} />
                    <Route path="/admin/darshan/edit/:id" element={<DarshanForm />} />

                    <Route path="/admin/prasadam" element={<PrasadamList />} />
                    <Route path="/admin/prasadam/new" element={<PrasadamForm />} />
                    <Route path="/admin/prasadam/edit/:id" element={<PrasadamForm />} />

                    <Route path="/admin/chadhava" element={<ChadhavaList />} />
                    <Route path="/admin/chadhava/new" element={<ChadhavaForm />} />
                    <Route path="/admin/chadhava/edit/:id" element={<ChadhavaForm />} />
                  </Route>
                  <Route path="/mahashivratari" element={<Mahashivratri />} />
                  <Route path="/international-temples" element={<InternationalTemple />} />
                  <Route path="/international-temples/:slug" element={<InternationalTemple />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="/about-us" element={<AboutUs />} />
                  <Route path="/news-events" element={<NewsEvents />} />
                  <Route path="/news-events/:slug" element={<NewsDetail />} />
                  <Route path="/gallery" element={<Gallery />} />
                  <Route path="/terms-conditions" element={<TermsConditions />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="*" element={<NotFound />} />
                </Routes >
              </TooltipProvider >
            </ThemeProvider >
          </BrowserRouter >
        </SocketProvider >
      </AuthProvider >
    </QueryClientProvider >
  </HelmetProvider >
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy_client_id_please_configure'}>
        <AuthProvider>
          <SocketProvider>
            <BrowserRouter>
              <UserActivityTracker />
              <ThemeProvider defaultTheme="smart" storageKey="vite-ui-theme">
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <ScrollToTop />
                  <BackButtonListener />
                  <FloatingActionButtons />
                  <Suspense fallback={<div className="flex h-screen w-screen items-center justify-center">Loading...</div>}>
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/exclusive-temple-darshan-packeges" element={<ExclusivePackages />} />
                      <Route path="/referral" element={<Referral />} />
                      <Route path="/ai-yatra-planner" element={<AiYatraPlanner />} />
                      <Route path="/daily-aarti" element={<DailyAarti />} />
                      <Route path="/ai-kundali" element={<AiKundali />} />
                      <Route path="/ai-kundli" element={<AiKundali />} />
                      <Route path="/AIkundali" element={<AiKundali />} />
                      <Route path="/ai-kundali/report" element={<KundaliReport />} />
                      <Route path="/yatra" element={<Yatra />} />
                      <Route path="/shirdi-yatra" element={<ShirdiYatra />} />
                      <Route path="/char-dham-yatra" element={<CharDhamYatra />} />
                      <Route path="/kedarnath-yatra" element={<KedarnathYatra />} />
                      <Route path="/ayodhya-yatra" element={<AyodhyaYatra />} />
                      <Route path="/vrindavan-yatra" element={<VrindavanYatra />} />
                      <Route path="/jagannath-yatra" element={<JagannathYatra />} />
                      <Route path="/temples" element={<Temples />} />
                      <Route path="/temples/:slug" element={<TempleDetails />} />
                      <Route path="/darshan" element={<Darshan />} />
                      <Route path="/darshan/:slug" element={<DarshanBookingPage />} />
                      <Route path="/nested" element={<DarshanNestedLayout />}>
                        <Route index element={<Navigate to="temple" replace />} />
                        <Route path="temple" element={<TempleSection />} />
                        <Route path="darshan" element={<DarshanSection />} />
                        <Route path="puja" element={<PujaSection />} />
                        <Route path="chadwa" element={<ChadhavaSection />} />
                        <Route path="prasadam" element={<PrasadamSection />} />
                      </Route>
                      <Route path="/puja" element={<Puja />} />
                      <Route path="/puja/:slug" element={<PujaDetails />} />

                      <Route path="/puja/booking" element={<PujaBooking />} />
                      <Route path="/prasadam" element={<Prasadam />} />
                      <Route path="/prasadam/:slug" element={<PrasadamDetails />} />
                      <Route path="/chadhava" element={<Chadhava />} />
                      <Route path="/chadhava/:slug" element={<ChadhavaDetails />} />

                      <Route path="/astro-naman" element={<Astro />} />
                      <Route path="/astro/:tab?" element={<VedicConsultants />} />
                      <Route path="/vedic-consultants" element={<VedicConsultants />} />
                      <Route path="/thank-you" element={<ThankYou />} />
                      <Route path="/live-darshan" element={<LiveDarshan />} />
                      <Route path="/live-darshan/:slug" element={<LiveDarshanDetail />} />
                      <Route path="/my-trips" element={<MyTrips />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/reset-password/:token" element={<ResetPassword />} />
                      {/* Blog Routes */}
                      <Route path="/blogs" element={<Blogs />} />
                      <Route path="/blog" element={<Blogs />} />
                      <Route path="/blog/shirdi-yatra" element={<ShirdiYatra />} />
                      <Route path="/blogs/legend-of-kedarnath" element={<KedarnathLegend />} />
                      <Route path="/blogs/mysteries-of-jagannath-puri" element={<JagannathMystery />} />
                      <Route path="/blog/kedarnath-temple-yatra-history-legend" element={<KedarnathBlog />} />
                      <Route path="/blog/ram-mandir-ayodhya-history-darshan-guide" element={<RamMandirBlog />} />
                      <Route path="/blog/tirupati-balaji-darshan-booking-laddu-mystery" element={<TirupatiBlog />} />
                      {/* New Blogs */}
                      <Route path="/blog/golden-temple-amritsar-history-langar-guide" element={<GoldenTempleBlog />} />
                      <Route path="/blog/chardham-yatra-medical-tips-packing-guide" element={<ChardhamBlog />} />
                      <Route path="/blog/kashi-vishwanath-moksha-ganga-aarti-guide" element={<KashiBlog />} />
                      <Route path="/blog/mahakaleshwar-ujjain-jyotirlinga-bhasma-aarti" element={<MahakaleshwarBlog />} />
                      <Route path="/blog/shirdi-sai-baba-11-vachan-promises-meaning" element={<ShirdiPromisesBlog />} />
                      <Route path="/blog/vedic-astrology-temple-remedies" element={<VedicAstrologyBlog />} />
                      <Route path="/blog/holi-2026-history-significance-rituals" element={<Holi2026Blog />} />
                      <Route path="/blog/phag-nimantran-barsana-holi-guide" element={<PhagNimantranBlog />} />
                      <Route path="/blog/laddu-mar-holi-barsana-guide" element={<LadduMarHoliBlog />} />
                      <Route path="/blog/lathmar-holi-barsana-2026-darshan-guide" element={<LathmarHoliBlog />} />
                      <Route path="/blog/nandgaon-lathmar-holi-2026-darshan-guide" element={<NandgaonLathmarHoliBlog />} />
                      <Route path="/blog/rangbharni-ekadashi-vrindavan-2026-darshan-guide" element={<RangbharniEkadashiBlog />} />
                      <Route path="/blog/mathura-janmabhoomi-huranga-2026-darshan-guide" element={<MathuraJanmabhoomiBlog />} />
                      <Route path="/blog/chhadimar-holi-gokul-2026-darshan-guide-tips" element={<GokulChhadimarHoliBlog />} />
                      <Route path="/blog/phalen-gaon-ki-holi-2026-fire-ritual-travel-guide-tips" element={<PhalenGaonHoliBlog />} />
                      <Route path="/blog/dauji-huranga-2026-baldeo-darshan-guide-tips" element={<DaujiHurangaBlog />} />
                      <Route path="/blog/sun-sign-vs-moon-sign-difference" element={<SunMoonSignBlog />} />
                      <Route path="/blog/vedic-vs-western-astrology-difference" element={<AstrologyComparisonBlog />} />
                      {/* CRM Routes */}
                      <Route path="/crm" element={<CRMLogin />} />
                      <Route path="/crm/dashboard" element={<CRMDashboard />} />
                      <Route path="/crm/admin" element={<AdminPanel />} />
                      <Route path="/crm/team-stats" element={<TeamStats />} />
                      <Route path="/crm/blast-mail" element={<BlastMail />} />
                      <Route path="/crm/darshan" element={<DarshanCRM />} />
                      <Route path="/crm/astro" element={<AstroCRM />} />
                      <Route path="/crm/yatra" element={<YatraCRM />} />
                      <Route path="/crm/package" element={<YatraCRM />} />
                      <Route path="/crm/inquiry" element={<InquiryCRM />} />
                      <Route path="/crm/all-leads" element={<AllLeadsCRM />} />
                      <Route path="/crm/tracking" element={<DevoteeTrackingCRM />} />
                      {/* Ops Routes */}
                      <Route path="/ops" element={<Navigate to="/ops/login" replace />} />
                      <Route path="/ops/login" element={<OpsLogin />} />
                      <Route path="/ops/dashboard" element={<OpsCRM />} />
                      <Route path="/crm/chadhawa" element={<ChadhawaCRM />} />
                      <Route path="/crm/puja" element={<PujaCRM />} />
                      <Route path="/crm/prasadam" element={<PrasadamCRM />} />
                      <Route path="/crm/form-dumps" element={<FormDumpsCRM />} />

                      <Route path="/admin/login" element={<AdminLogin />} />

                      {/* Admin Routes - Protected */}
                      <Route path="/game" element={<Game />} />
                      <Route element={<ProtectedRoute authType="admin" redirectPath="/admin/login" />}>
                        <Route path="/admin" element={<TempleList />} />
                        <Route path="/admin/temples" element={<TempleList />} />
                        <Route path="/admin/temples/new" element={<TempleForm />} />
                        <Route path="/admin/temples/edit/:id" element={<TempleForm />} />

                        <Route path="/admin/darshan" element={<DarshanList />} />
                        <Route path="/admin/darshan/new" element={<DarshanForm />} />
                        <Route path="/admin/darshan/edit/:id" element={<DarshanForm />} />

                        <Route path="/admin/prasadam" element={<PrasadamList />} />
                        <Route path="/admin/prasadam/new" element={<PrasadamForm />} />
                        <Route path="/admin/prasadam/edit/:id" element={<PrasadamForm />} />

                        <Route path="/admin/chadhava" element={<ChadhavaList />} />
                        <Route path="/admin/chadhava/new" element={<ChadhavaForm />} />
                        <Route path="/admin/chadhava/edit/:id" element={<ChadhavaForm />} />

                        <Route path="/admin/puja" element={<PujaList />} />
                        <Route path="/admin/puja/new" element={<PujaForm />} />
                        <Route path="/admin/puja/edit/:id" element={<PujaForm />} />
                      </Route>
                      <Route path="/mahashivratari" element={<Mahashivratri />} />
                      <Route path="/international-temples" element={<InternationalTemple />} />
                      <Route path="/international-temples/:slug" element={<InternationalTemple />} />
                      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                      <Route path="/about-us" element={<AboutUs />} />
                      <Route path="/news-events" element={<NewsEvents />} />
                      <Route path="/news-events/:slug" element={<NewsDetail />} />
                      <Route path="/gallery" element={<Gallery />} />
                      <Route path="/terms-conditions" element={<TermsConditions />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Suspense>
                </TooltipProvider>
              </ThemeProvider>
            </BrowserRouter>
          </SocketProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);
export default App;
