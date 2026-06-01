import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";

import { Flame, BookOpen, Languages, Sparkles } from "lucide-react";
import { getApiUrl } from "@/utils/api";

const AartiDetailPage = () => {
  const { slug } = useParams();

  const [aarti, setAarti] = useState(null);

  // true = hindi | false = english
  const [isHindi, setIsHindi] = useState(true);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAarti = async () => {
      try {
        const response = await fetch(getApiUrl(`/api/aarti/${slug}`), {
            method:"GET"
        });

        const result = await response.json();

        if(result.success){
            setAarti(result.data);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAarti();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!aarti) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Aarti not found
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title={isHindi ? aarti.title.hindi : aarti.title.english}
        description={isHindi ? aarti.deity.hindi : aarti.deity.english}
      />

      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        {/* Hero */}
        <section className="container mx-auto px-4 mb-12">
          <div className="relative rounded-[40px] overflow-hidden shadow-2xl">
            <img
              src={aarti.thumbnail}
              alt={aarti.title.english}
              className="w-full h-[500px] object-contain"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-14 text-white">
              <div className="inline-flex items-center gap-2 bg-orange-500/90 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.25em] mb-5">
                <Flame className="w-4 h-4" />

                {isHindi ? aarti.deity.hindi : aarti.deity.english}
              </div>

              <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight mb-4">
                {isHindi ? aarti.title.hindi : aarti.title.english}
              </h1>

              <p className="text-orange-100 text-lg max-w-2xl">
                {isHindi
                  ? "भक्ति, श्रद्धा और आध्यात्मिक ऊर्जा से भरपूर आरती"
                  : "A devotional aarti filled with faith, positivity and divine energy"}
              </p>
            </div>
          </div>
        </section>

        {/* Language Toggle */}
        <section className="container mx-auto px-4 mb-10">
          <div className="flex justify-center">
            <div className="bg-white p-2 rounded-full shadow-md border border-orange-100 inline-flex items-center gap-2">
              <button
                onClick={() => setIsHindi(true)}
                className={`px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${
                  isHindi
                    ? "bg-orange-500 text-white"
                    : "text-stone-600 hover:bg-orange-50"
                }`}
              >
                हिंदी
              </button>

              <button
                onClick={() => setIsHindi(false)}
                className={`px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${
                  !isHindi
                    ? "bg-orange-500 text-white"
                    : "text-stone-600 hover:bg-orange-50"
                }`}
              >
                English
              </button>
            </div>
          </div>
        </section>

        {/* Sections */}
        <section className="container mx-auto px-4">
          <div className="space-y-10">
            {aarti.sections.map((section, index) => (
              <div
                key={index}
                className="bg-white rounded-[32px] p-8 md:p-10 shadow-sm border border-orange-100"
              >
                {/* Heading */}
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                    {section.type === "lyrics" ? (
                      <BookOpen className="w-6 h-6 text-orange-600" />
                    ) : (
                      <Sparkles className="w-6 h-6 text-orange-600" />
                    )}
                  </div>

                  <div>
                    <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                      {isHindi
                        ? section.heading.hindi
                        : section.heading.english}
                    </h2>

                    <div className="flex items-center gap-2 mt-1 text-orange-600 text-sm font-semibold">
                      <Languages className="w-4 h-4" />

                      {isHindi ? "हिंदी" : "English"}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-5 text-center">
                  {(isHindi
                    ? section.content.hindi
                    : section.content.english
                  )?.map((line, i) => (
                    <p
                      key={i}
                      className={`leading-relaxed text-stone-700 ${
                        section.type === "lyrics"
                          ? "text-lg md:text-xl font-medium"
                          : "text-base"
                      }`}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tags */}
        <section className="container mx-auto px-4 mt-14">
          <div className="bg-white rounded-[32px] p-8 shadow-sm border border-orange-100">
            <h3 className="text-2xl font-black text-stone-900 mb-6">Tags</h3>

            <div className="flex flex-wrap gap-3">
              {aarti.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-bold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AartiDetailPage;
