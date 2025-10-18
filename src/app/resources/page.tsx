'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Image from 'next/image';
import type { Resource } from '../../types/database.types';
import { BookIcon, DocumentIcon } from '../../components/icons';

const DEFAULT_RESOURCES: Resource[] = [
  {
    id: '1',
    title: 'Understanding Anxiety and Panic Attacks',
    category: 'Guide',
    description: 'A comprehensive guide to understanding anxiety, recognizing panic attacks, and practical coping strategies you can use immediately.',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Managing Sleep and Mental Health',
    category: 'Article',
    description: 'Explore the deep connection between sleep quality and mental health, plus evidence-based tips for better sleep hygiene.',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Mindfulness for Beginners',
    category: 'Guide',
    description: 'Start your mindfulness journey with step-by-step exercises designed for university students managing academic stress.',
    created_at: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Building Healthy Relationships',
    category: 'Article',
    description: 'Learn about communication, boundaries, and creating meaningful connections that support your mental wellbeing.',
    created_at: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Dealing with Depression',
    category: 'Guide',
    description: 'Understanding depression, recognizing symptoms, and discovering resources and professional help available to you.',
    created_at: new Date().toISOString(),
  },
  {
    id: '6',
    title: 'Time Management for Student Wellness',
    category: 'Article',
    description: 'Master effective time management techniques that reduce stress and create space for self-care during your studies.',
    created_at: new Date().toISOString(),
  },
];

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      if (!supabase) {
        setResources(DEFAULT_RESOURCES);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching resources:', error);
        setResources(DEFAULT_RESOURCES);
      } else {
        setResources(data && data.length > 0 ? data : DEFAULT_RESOURCES);
      }
    } catch (error) {
      console.error('Error:', error);
      setResources(DEFAULT_RESOURCES);
    } finally {
      setLoading(false);
    }
  };

  // Function to get appropriate icon based on resource category
  const getCategoryIcon = (category: string) => {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes('article') || lowerCategory.includes('blog')) {
      return <DocumentIcon className="w-4 h-4 text-su-red" />;
    } else if (lowerCategory.includes('guide') || lowerCategory.includes('help')) {
      return <DocumentIcon className="w-4 h-4 text-su-red" />;
    } else {
      return <BookIcon className="w-4 h-4 text-su-red" />;
    }
  };

  if (loading) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-200 rounded-lg h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Logo */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <div className="w-16 h-16 bg-white rounded-full p-2 shadow-md mr-4">
              <div className="w-full h-full bg-gradient-to-br from-su-blue to-su-red rounded-full flex items-center justify-center">
                <BookIcon className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-su-blue">Mental Health Resources</h1>
          </div>
          <div className="w-24 h-1 bg-su-red mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Access articles, guides, and resources to support your mental health journey.
          </p>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {resources.map((resource) => (
            <div key={resource.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-su-red bg-opacity-10 rounded-full flex items-center justify-center mr-3">
                    {getCategoryIcon(resource.category)}
                  </div>
                  <span className="text-sm font-medium text-su-red">{resource.category}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{resource.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">{resource.description}</p>
                <button className="w-full bg-su-blue text-white py-3 px-6 rounded-md hover:bg-blue-700 transition-colors font-medium">
                  Read Article
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
