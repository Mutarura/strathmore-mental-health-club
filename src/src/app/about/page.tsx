'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import Image from 'next/image';
import type { AboutContent, TeamMember } from '../../types/database.types';

export default function AboutPage() {
  const [aboutContent, setAboutContent] = useState<AboutContent | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAboutContent() {
      try {
        if (!supabase) {
          setLoading(false);
          return;
        }

        // Fetch about page content
        const { data: aboutData, error: aboutError } = await supabase
          .from('about_content')
          .select('*')
          .single();

        // Fetch team members
        const { data: teamData, error: teamError } = await supabase
          .from('team_members')
          .select('*')
          .order('order');

        if (aboutError || teamError) {
          console.error('Error fetching about content:', aboutError || teamError);
          
          // Default about content
          setAboutContent({
            id: 1,
            mission: 'To promote mental health awareness and provide support for all students at Strathmore University.',
            vision: 'A campus community where mental health is prioritized, stigma is eliminated, and all students have access to the support they need.',
            history: 'The Strathmore Mental Health Club was founded in 2020 by a group of passionate students who recognized the need for greater mental health awareness and support on campus. What began as informal peer support sessions has grown into a comprehensive program with professional counseling services, regular events, and educational resources.',
            values: ['Compassion', 'Confidentiality', 'Inclusivity', 'Education', 'Advocacy'],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          
          // Default team members
          setTeamMembers([
            {
              id: 1,
              name: 'Sarah Kamau',
              role: 'Club President',
              bio: 'Sarah is a fourth-year psychology student passionate about mental health advocacy.',
              image_url: '/team/sarah-kamau.jpg',
              order: 1,
              created_at: new Date().toISOString()
            },
            {
              id: 2,
              name: 'Michael Ochieng',
              role: 'Vice President',
              bio: 'Michael studies business administration and focuses on organizing mental health awareness events.',
              image_url: '/team/michael-ochieng.jpg',
              order: 2,
              created_at: new Date().toISOString()
            },
            {
              id: 3,
              name: 'Amina Hassan',
              role: 'Secretary',
              bio: 'Amina is a third-year law student who manages club communications and documentation.',
              image_url: '/team/amina-hassan.jpg',
              order: 3,
              created_at: new Date().toISOString()
            },
            {
              id: 4,
              name: 'David Mwangi',
              role: 'Events Coordinator',
              bio: 'David organizes workshops, speaker sessions, and other mental health events on campus.',
              image_url: '/team/david-mwangi.jpg',
              order: 4,
              created_at: new Date().toISOString()
            }
          ]);
        } else {
          setAboutContent(aboutData);
          setTeamMembers(teamData || []);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchAboutContent();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-600">Loading about information...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-su-blue mb-4">About Our Mental Health Club</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Learn about our mission, vision, and the team behind Strathmore's mental health initiatives.
          </p>
        </div>

        {/* Mission and Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-su-blue">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-su-blue bg-opacity-10 rounded-full flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-su-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-su-blue">Our Mission</h2>
            </div>
            <p className="text-gray-800 leading-relaxed text-lg">{aboutContent?.mission}</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md border-t-4 border-su-red">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-su-red bg-opacity-10 rounded-full flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-su-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-su-red">Our Vision</h2>
            </div>
            <p className="text-gray-800 leading-relaxed text-lg">{aboutContent?.vision}</p>
          </div>
        </div>

        {/* History */}
        <div className="mb-16">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-su-blue bg-opacity-10 rounded-full flex items-center justify-center mr-4">
              <svg className="w-5 h-5 text-su-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-su-blue">Our History</h2>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md">
            <p className="text-gray-800 leading-relaxed text-lg">{aboutContent?.history}</p>
          </div>
        </div>

        {/* Values */}
        <div className="mb-16">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-su-blue bg-opacity-10 rounded-full flex items-center justify-center mr-4">
              <svg className="w-5 h-5 text-su-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-su-blue">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {aboutContent?.values?.map((value, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center">
                <div className="w-8 h-8 bg-su-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-4 h-4 text-su-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-lg font-medium text-su-blue">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Team Members */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-su-blue mb-6">Our Team</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member) => (
              <div key={member.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-64 w-full relative bg-gray-200">
                  {member.image_url ? (
                    <Image 
                      src={member.image_url}
                      alt={member.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-gray-100">
                      <span className="text-gray-400 text-4xl">Photo</span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-su-blue">{member.name}</h3>
                  <p className="text-su-red font-medium mb-2">{member.role}</p>
                  <p className="text-gray-600">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Join Us CTA */}
        <div className="bg-gradient-to-r from-su-blue to-su-red text-white rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Join Our Mental Health Initiative</h2>
          <p className="text-lg mb-6">
            Interested in becoming part of our team or volunteering for events? 
            We're always looking for passionate students to join our cause.
          </p>
          <button className="bg-white text-su-blue font-medium py-2 px-6 rounded-full hover:bg-gray-100 transition-colors">
            Contact Us to Get Involved
          </button>
        </div>
      </div>
    </div>
  );
}
