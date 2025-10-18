'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Image from 'next/image';
import type { Counselor } from '../../types/database.types';

export default function PeerSupportPage() {
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCounselors() {
      try {
        if (!supabase) {
          setCounselors(defaultCounselors);
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('counselors')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) {
          console.error('Error fetching counselors:', error);
          // Use default data if database fails
          setCounselors(defaultCounselors);
        } else {
          setCounselors(data || defaultCounselors);
        }
      } catch (error) {
        console.error('Error fetching counselors:', error);
        setCounselors(defaultCounselors);
      } finally {
        setLoading(false);
      }
    }

    fetchCounselors();
  }, []);

  const defaultCounselors: Counselor[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      year: '4th Year Psychology',
      bio: 'Passionate about mental health advocacy and peer support. Specializes in anxiety and stress management.',
      specializations: ['Anxiety', 'Stress Management', 'Academic Pressure'],
      email: 'sarah.johnson@strathmore.edu',
      calendly_url: 'https://calendly.com/sarah-johnson',
      photo_url: '/images/counselor-1.jpg',
      created_at: new Date().toISOString()
    },
    {
      id: '2',
      name: 'Michael Chen',
      year: '3rd Year Business',
      bio: 'Experienced in helping students navigate social challenges and build confidence.',
      specializations: ['Social Anxiety', 'Confidence Building', 'Relationship Issues'],
      email: 'michael.chen@strathmore.edu',
      calendly_url: 'https://calendly.com/michael-chen',
      photo_url: '/images/counselor-2.jpg',
      created_at: new Date().toISOString()
    },
    {
      id: '3',
      name: 'Aisha Ochieng',
      year: '4th Year Medicine',
      bio: 'Focuses on wellness, self-care, and helping students maintain work-life balance.',
      specializations: ['Wellness', 'Self-Care', 'Work-Life Balance'],
      email: 'aisha.ochieng@strathmore.edu',
      calendly_url: 'https://calendly.com/aisha-ochieng',
      photo_url: '/images/counselor-3.jpg',
      created_at: new Date().toISOString()
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-su-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading peer support...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-su-blue to-blue-700 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Peer Support</h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Connect with trained peer counselors who understand your journey
          </p>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 max-w-2xl mx-auto">
            <p className="text-lg">
              Our peer counselors are fellow students who have been trained to provide support, 
              guidance, and a listening ear when you need it most.
            </p>
          </div>
        </div>
      </section>

      {/* Counselors Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Meet Our Peer Counselors
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {counselors.map((counselor) => (
              <div key={counselor.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="relative h-64">
                  <Image
                    src={counselor.photo_url}
                    alt={counselor.name}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/images/default-avatar.jpg';
                    }}
                  />
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{counselor.name}</h3>
                  <p className="text-su-blue font-medium mb-3">{counselor.year}</p>
                  <p className="text-gray-600 mb-4">{counselor.bio}</p>
                  
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Specializations:</h4>
                    <div className="flex flex-wrap gap-2">
                      {counselor.specializations.map((spec, index) => (
                        <span key={index} className="bg-su-blue/10 text-su-blue px-3 py-1 rounded-full text-sm">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <a 
                      href={`mailto:${counselor.email}`}
                      className="block w-full bg-su-blue text-white text-center py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Send Email
                    </a>
                    {counselor.calendly_url && (
                      <a 
                        href={counselor.calendly_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full bg-su-red text-white text-center py-2 rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Book Session
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Support Information */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
              How Peer Support Works
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-su-blue mb-4">Confidential Support</h3>
                <p className="text-gray-600">
                  All conversations with peer counselors are confidential. We provide a safe space 
                  where you can share your concerns without judgment.
                </p>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-su-blue mb-4">Flexible Scheduling</h3>
                <p className="text-gray-600">
                  Book sessions at times that work for you. Our peer counselors understand 
                  student schedules and are available for both in-person and virtual meetings.
                </p>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-su-blue mb-4">Student-to-Student</h3>
                <p className="text-gray-600">
                  Our counselors are fellow students who understand the unique challenges 
                  of university life and can relate to your experiences.
                </p>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-bold text-su-blue mb-4">Professional Training</h3>
                <p className="text-gray-600">
                  All peer counselors receive comprehensive training in active listening, 
                  crisis intervention, and referral procedures.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Contact */}
      <section className="bg-su-red text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">Need Immediate Help?</h2>
          <p className="text-lg mb-6">
            If you're experiencing a mental health emergency, please contact:
          </p>
          <div className="space-y-2">
            <p className="text-xl font-bold">Strathmore Medical Centre: +254 703 034 000</p>
            <p className="text-xl font-bold">Kenya Red Cross: 1199</p>
            <p className="text-xl font-bold">Befrienders Kenya: +254 722 178 177</p>
          </div>
        </div>
      </section>
    </div>
  );
}
