'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import type { Event } from '../../types/database.types';
import { CalendarIcon, LocationIcon, LightbulbIcon, HeartIcon, PeopleIcon } from '../../components/icons';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        console.error('Error fetching events:', error);
      } else {
        setEvents(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();

  if (loading) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-md h-64"></div>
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
                <CalendarIcon className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-su-blue">Events</h1>
          </div>
          <div className="w-24 h-1 bg-su-red mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Join us for workshops, support groups, and awareness events designed to promote mental health and well-being.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No events scheduled at this time. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {events.map((event) => (
              <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col md:flex-row">
                <div className="md:w-1/3 h-64 relative">
                  {event.image_url ? (
                    <img 
                      src={event.image_url} 
                      alt={event.title} 
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="text-center">
                      <div className="w-20 h-20 bg-su-blue bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                        {/* Event type icons */}
                        {event.title.toLowerCase().includes('workshop') ? (
                          <LightbulbIcon className="w-10 h-10 text-su-blue" />
                        ) : event.title.toLowerCase().includes('meditation') || event.title.toLowerCase().includes('mindfulness') ? (
                          <HeartIcon className="w-10 h-10 text-su-blue" />
                        ) : event.title.toLowerCase().includes('support') || event.title.toLowerCase().includes('group') ? (
                          <PeopleIcon className="w-10 h-10 text-su-blue" />
                        ) : (
                          <CalendarIcon className="w-10 h-10 text-su-blue" />
                        )}
                      </div>
                      <p className="text-gray-500 text-sm">Event Image</p>
                    </div>
                  )}
                </div>
                <div className="md:w-2/3 p-8">
                  <div className="flex items-center justify-between mb-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      new Date(event.date) >= now 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {new Date(event.date) >= now ? 'Upcoming' : 'Past Event'}
                    </span>
                    <div className="flex items-center text-gray-500 text-sm">
                      <CalendarIcon className="w-4 h-4 mr-1" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{event.title}</h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">{event.description}</p>
                  <div className="flex items-center text-gray-500 text-sm mb-6">
                    <LocationIcon className="w-4 h-4 mr-2" />
                    {event.location}
                  </div>
                  {new Date(event.date) >= now && (
                    <button className="bg-su-blue text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors font-medium">
                      Register for Event
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
