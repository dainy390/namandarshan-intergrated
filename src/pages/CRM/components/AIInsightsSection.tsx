import React, { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Bot, Sparkles, BarChart2, CheckCircle2, TrendingUp, AlertCircle } from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { motion, AnimatePresence } from "framer-motion";

interface AIInsightsSectionProps {
  analytics: any;
  isLoading: boolean;
  filters?: any;
}

const AIInsightsSection = ({ analytics, isLoading, filters }: AIInsightsSectionProps) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (analytics && !isLoading) {
      setInsight(null); // Reset insight to force regeneration when data/filters change
      generateInsight();
    }
  }, [analytics, isLoading, JSON.stringify(filters)]);

  const generateInsight = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(getApiUrl('/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: `Analyze these Namandarshan CRM performance metrics for the current filtered view and provide a professional, premium-formatted report.
          
          FILTER CONTEXT:
          - Date Range: ${filters?.dateRange || '30'} days
          - CRM Type: ${filters?.crmType || 'all'}
          ${filters?.dateRange === 'month' ? `- Month/Year: ${filters?.selectedMonth}/${filters?.selectedYear}` : ''}

          DATA CONTEXT:
          - Metrics: ${JSON.stringify(analytics.metrics)}
          - Service Distribution: ${JSON.stringify(analytics.crmStats)}
          - Key Insights: ${JSON.stringify(analytics.insights)}
          
          FORMATTING RULES:
          1. Use Markdown headers (###) for sections.
          2. Use **bold** for key numbers and business terms.
          3. Use bullet points (-) for actionable items.
          4. Include an 'Executive Summary' and a 'Strategic Action Plan'.
          5. Tone: Senior Business Consultant, encouraging yet data-driven.
          
          GOALS:
          1. Identify strongest service and winning factors for this period and category.
          2. Address the '#1 Bottleneck' in the context of ${filters?.crmType || 'all'} leads.
          3. Provide specific, data-driven suggestions to improve Health Score and Conversion Rate for the ${filters?.dateRange || '30'}-day window.`,
          filters: filters
        })
      });

      const data = await response.json();
      if (data.success && data.data) {
        setInsight(data.data.text);
      }
    } catch (error) {
      console.error("AI Insight Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const formatMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return <br key={i} />;

      // Handle Headers
      if (trimmedLine.startsWith('###')) {
        return <h3 key={i} className="text-lg font-bold text-orange-800 dark:text-orange-300 mt-4 mb-2 flex items-center gap-2">
          {trimmedLine.replace('###', '').trim()}
        </h3>;
      }

      // Handle Bullet Points
      if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
        return (
          <div key={i} className="flex items-start gap-2 ml-2 mb-1">
            <CheckCircle2 className="h-4 w-4 text-orange-500 mt-1 shrink-0" />
            <span dangerouslySetInnerHTML={{ 
              __html: trimmedLine.substring(1).trim().replace(/\*\*(.*?)\*\*/g, '<strong class="text-orange-700 dark:text-orange-400">$1</strong>') 
            }} />
          </div>
        );
      }

      // Regular paragraphs with bold support
      return (
        <p key={i} className="mb-2" dangerouslySetInnerHTML={{ 
          __html: trimmedLine.replace(/\*\*(.*?)\*\*/g, '<strong class="text-orange-700 dark:text-orange-400">$1</strong>') 
        }} />
      );
    });
  };

  if (!analytics && !isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <Card className="p-6 mb-6 bg-gradient-to-br from-orange-50 via-white to-red-50 border-orange-200 dark:from-gray-800 dark:to-gray-900 border shadow-md overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Sparkles className="h-24 w-24 text-orange-600" />
        </div>
        
        <div className="flex items-start gap-4">
          <motion.div 
            className="bg-gradient-to-br from-orange-600 to-red-600 p-3 rounded-xl shadow-lg"
            whileHover={{ scale: 1.05, rotate: 5 }}
          >
            <Bot className="h-6 w-6 text-white" />
          </motion.div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4 border-b border-orange-100 dark:border-orange-900/30 pb-2">
              <h3 className="text-xl font-black text-orange-900 dark:text-orange-100 tracking-tight flex items-center gap-2">
                AI PERFORMANCE INSIGHTS
                <Sparkles className="h-5 w-5 text-orange-500 animate-pulse" />
              </h3>
              {isGenerating && (
                <div className="flex gap-1">
                  <motion.span 
                    animate={{ scale: [1, 1.5, 1] }} 
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="h-2 w-2 bg-orange-400 rounded-full"
                  />
                  <motion.span 
                    animate={{ scale: [1, 1.5, 1] }} 
                    transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                    className="h-2 w-2 bg-orange-500 rounded-full"
                  />
                  <motion.span 
                    animate={{ scale: [1, 1.5, 1] }} 
                    transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                    className="h-2 w-2 bg-orange-600 rounded-full"
                  />
                </div>
              )}
            </div>
            
            <div className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed prose prose-orange dark:prose-invert max-w-none">
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 mt-2"
                  >
                    <div className="h-4 bg-orange-100 dark:bg-orange-900/20 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-orange-100 dark:bg-orange-900/20 rounded w-5/6 animate-pulse"></div>
                    <div className="h-4 bg-orange-100 dark:bg-orange-900/20 rounded w-4/6 animate-pulse"></div>
                    <div className="h-4 bg-orange-100 dark:bg-orange-900/20 rounded w-full animate-pulse"></div>
                  </motion.div>
                ) : insight ? (
                  <motion.div 
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="font-medium"
                  >
                    {formatMarkdown(insight)}
                    
                    <div className="mt-6 pt-4 border-t border-orange-100 dark:border-orange-900/30 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-orange-600 dark:text-orange-400 font-bold uppercase tracking-widest bg-orange-100/50 dark:bg-orange-900/20 px-3 py-1.5 rounded-full">
                        <BarChart2 className="h-3.5 w-3.5" />
                        Strategic Analysis Verified
                      </div>
                      <div className="flex gap-3">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <AlertCircle className="h-4 w-4 text-orange-400" />
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <p className="italic text-gray-400">Unable to generate insights at this moment. Please refresh.</p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default AIInsightsSection;
