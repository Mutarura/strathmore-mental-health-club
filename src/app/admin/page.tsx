'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { User } from '@supabase/supabase-js';
import Image from 'next/image';
import type { Event, Resource, Counselor, Quote, About, Footer, Leader } from '../../types/database.types';
import { 
  HomeIcon, 
  ChatIcon, 
  CalendarIcon, 
  BookIcon, 
  PeopleIcon, 
  UserIcon, 
  ChartIcon,
  DocumentIcon,
  EmailIcon
} from '../../components/icons';

interface AdminStats {
  totalEvents: number;
  totalResources: number;
  totalCounselors: number;
  totalUsers: number;
  totalQuotes: number;
  totalLeaders: number;
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState<AdminStats>({
    totalEvents: 0,
    totalResources: 0,
    totalCounselors: 0,
    totalUsers: 0,
    totalQuotes: 0,
    totalLeaders: 0
  });

  // Active tab state
  const [activeTab, setActiveTab] = useState('dashboard');

  // Data arrays
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [aboutContent, setAboutContent] = useState<About | null>(null);
  const [footerContent, setFooterContent] = useState<Footer | null>(null);

  // Form visibility states
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showResourceForm, setShowResourceForm] = useState(false);
  const [showCounselorForm, setShowCounselorForm] = useState(false);
  const [showLeaderForm, setShowLeaderForm] = useState(false);

  // Form data states
  const [quoteForm, setQuoteForm] = useState({ text: '', author: '' });
  const [eventForm, setEventForm] = useState({ 
    title: '', 
    description: '', 
    date: '', 
    location: '', 
    image_url: '' 
  });
  const [resourceForm, setResourceForm] = useState({ 
    title: '', 
    description: '', 
    category: '', 
    content: '' 
  });
  const [counselorForm, setCounselorForm] = useState({ 
    name: '', 
    year: '', 
    bio: '', 
    specializations: '', 
    email: '', 
    photo_url: '' 
  });
  const [leaderForm, setLeaderForm] = useState({
    name: '',
    role: '',
    bio: '',
    year: '',
    email: '',
    linkedin_url: '',
    photo_url: ''
  });

  // Editing state
  const [editingItem, setEditingItem] = useState<any>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    // Check current user
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Fetch functions
  const fetchQuotes = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('quotes').select('*').order('created_at', { ascending: false });
    if (!error) setQuotes(data || []);
  };

  const fetchEvents = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('events').select('*').order('created_at', { ascending: false });
    if (!error) setEvents(data || []);
  };

  const fetchResources = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('resources').select('*').order('created_at', { ascending: false });
    if (!error) setResources(data || []);
  };

  const fetchCounselors = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('counselors').select('*').order('created_at', { ascending: false });
    if (!error) setCounselors(data || []);
  };

  const fetchLeaders = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('leaders').select('*').order('created_at', { ascending: false });
    if (!error) setLeaders(data || []);
  };

  const fetchAboutContent = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('about').select('*').single();
    if (!error) setAboutContent(data);
  };

  const fetchFooterContent = async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('footer').select('*').single();
    if (!error) setFooterContent(data);
  };

  // Leader CRUD operations
  const handleLeaderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('leaders')
          .update(leaderForm)
          .eq('id', editingItem.id);
        if (!error) {
          setMessage('Leader updated successfully!');
          setEditingItem(null);
        }
      } else {
        const { data, error } = await supabase.from('leaders').insert([leaderForm]).select();
        if (!error && data) {
          setLeaders([data[0], ...leaders]);
          setMessage('Leader added successfully!');
        }
      }

      setLeaderForm({ name: '', role: '', bio: '', year: '', email: '', linkedin_url: '', photo_url: '' });
      setShowLeaderForm(false);
      fetchLeaders();
      fetchStats();
    } catch (error) {
      setMessage('Error saving leader');
    }
  };

  const deleteLeader = async (id: string) => {
    if (!supabase) return;
    if (confirm('Are you sure you want to delete this leader?')) {
      const { error } = await supabase.from('leaders').delete().eq('id', id);
      if (!error) {
        setMessage('Leader deleted successfully!');
        fetchLeaders();
        fetchStats();
      }
    }
  };

  // Load data when user is authenticated
  useEffect(() => {
    if (user) {
      fetchStats();
      fetchQuotes();
      fetchEvents();
      fetchResources();
      fetchCounselors();
      fetchLeaders();
      fetchAboutContent();
      fetchFooterContent();
    }
  }, [user]);

  const fetchStats = async () => {
    if (!supabase) return;
    try {
      const [eventsRes, resourcesRes, counselorsRes, quotesRes, leadersRes] = await Promise.all([
        supabase.from('events').select('id', { count: 'exact' }),
        supabase.from('resources').select('id', { count: 'exact' }),
        supabase.from('counselors').select('id', { count: 'exact' }),
        supabase.from('quotes').select('id', { count: 'exact' }),
        supabase.from('leaders').select('id', { count: 'exact' })
      ]);

      setStats({
        totalEvents: eventsRes.count || 0,
        totalResources: resourcesRes.count || 0,
        totalCounselors: counselorsRes.count || 0,
        totalUsers: 0, // This would require admin access to auth.users
        totalQuotes: quotesRes.count || 0,
        totalLeaders: leadersRes.count || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    setAuthLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: 'admin'
          }
        }
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage('Check your email for the confirmation link!');
      }
    } catch (error) {
      setMessage('An error occurred during signup');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    setAuthLoading(true);

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('quotes')
          .update(quoteForm)
          .eq('id', editingItem.id);
        if (!error) {
          setMessage('Quote updated successfully!');
          setEditingItem(null);
          // Fetch updated quotes to refresh the UI
          await fetchQuotes();
          await fetchStats();
        }
      } else {
        const { data, error } = await supabase.from('quotes').insert([quoteForm]).select();
        if (!error && data) {
          // Update local state with the new quote
          setQuotes([data[0], ...quotes]);
          setMessage('Quote added successfully!');
          // Refresh stats
          await fetchStats();
        }
      }

      setQuoteForm({ text: '', author: '' });
      setShowQuoteForm(false);
    } catch (error) {
      console.error('Error saving quote:', error);
      setMessage('Error saving quote. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const deleteQuote = async (id: string) => {
    if (!supabase) return;
    if (confirm('Are you sure you want to delete this quote?')) {
      const { error } = await supabase.from('quotes').delete().eq('id', id);
      if (!error) {
        setMessage('Quote deleted successfully!');
        fetchQuotes();
        fetchStats();
      }
    }
  };

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('events')
          .update(eventForm)
          .eq('id', editingItem.id);
        if (!error) {
          setMessage('Event updated successfully!');
          setEditingItem(null);
          // Fetch updated events to refresh the UI
          await fetchEvents();
          await fetchStats();
        }
      } else {
        const { data, error } = await supabase.from('events').insert([eventForm]).select();
        if (!error && data) {
          // Update local state with the new event
          setEvents([data[0], ...events]);
          setMessage('Event added successfully!');
          // Refresh stats
          await fetchStats();
        }
      }

      setEventForm({ title: '', description: '', date: '', location: '', image_url: '' });
      setShowEventForm(false);
    } catch (error) {
      setMessage('Error saving event');
    }
  };

  const deleteEvent = async (id: string) => {
    if (!supabase) return;
    if (confirm('Are you sure you want to delete this event?')) {
      const { error } = await supabase.from('events').delete().eq('id', id);
      if (!error) {
        setMessage('Event deleted successfully!');
        fetchEvents();
        fetchStats();
      }
    }
  };

  // CRUD Operations for Resources
  const handleResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    try {
      if (editingItem) {
        const { error } = await supabase
          .from('resources')
          .update(resourceForm)
          .eq('id', editingItem.id);
        if (!error) {
          setMessage('Resource updated successfully!');
          setEditingItem(null);
          // Fetch updated resources to refresh the UI
          await fetchResources();
          await fetchStats();
        }
      } else {
        const { data, error } = await supabase.from('resources').insert([resourceForm]).select();
        if (!error && data) {
          // Update local state with the new resource
          setResources([data[0], ...resources]);
          setMessage('Resource added successfully!');
          // Refresh stats
          await fetchStats();
        }
      }

      setResourceForm({ title: '', description: '', category: '', content: '' });
      setShowResourceForm(false);
    } catch (error) {
      setMessage('Error saving resource');
    }
  };

  const deleteResource = async (id: string) => {
    if (!supabase) return;
    if (confirm('Are you sure you want to delete this resource?')) {
      const { error } = await supabase.from('resources').delete().eq('id', id);
      if (!error) {
        setMessage('Resource deleted successfully!');
        fetchResources();
        fetchStats();
      }
    }
  };

  // CRUD Operations for Counselors
  const handleCounselorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    try {
      const counselorData = {
        ...counselorForm,
        specializations: counselorForm.specializations.split(',').map(s => s.trim())
      };

      if (editingItem) {
        const { error } = await supabase
          .from('counselors')
          .update(counselorData)
          .eq('id', editingItem.id);
        if (!error) {
          setMessage('Counselor updated successfully!');
          setEditingItem(null);
          // Fetch updated counselors to refresh the UI
          await fetchCounselors();
          await fetchStats();
        }
      } else {
        const { data, error } = await supabase.from('counselors').insert([counselorData]).select();
        if (!error && data) {
          // Update local state with the new counselor
          setCounselors([data[0], ...counselors]);
          setMessage('Counselor added successfully!');
          // Refresh stats
          await fetchStats();
        }
      }

      setCounselorForm({ name: '', year: '', bio: '', specializations: '', email: '', photo_url: '' });
      setShowCounselorForm(false);
    } catch (error) {
      setMessage('Error saving counselor');
    }
  };

  const deleteCounselor = async (id: string) => {
    if (!supabase) return;
    if (confirm('Are you sure you want to delete this counselor?')) {
      const { error } = await supabase.from('counselors').delete().eq('id', id);
      if (!error) {
        setMessage('Counselor deleted successfully!');
        fetchCounselors();
        fetchStats();
      }
    }
  };

  // About Content Update
  const handleAboutUpdate = async (field: string, value: any) => {
    if (!supabase) return;
    try {
      const updateData = { [field]: value };
      const { error } = await supabase
        .from('about_content')
        .upsert(updateData)
        .eq('id', aboutContent?.id || 1);

      if (!error) {
        setMessage(`${field} updated successfully!`);
        fetchAboutContent();
      }
    } catch (error) {
      setMessage(`Error updating ${field}`);
    }
  };

  // Footer Contact Update
  const handleFooterUpdate = async (field: string, value: string) => {
    if (!supabase) return;
    try {
      const updateData = { [field]: value };
      const { error } = await supabase
        .from('footer_contact')
        .upsert(updateData)
        .eq('id', footerContent?.id || 1);

      if (!error) {
        setMessage(`${field} updated successfully!`);
        fetchFooterContent();
      }
    } catch (error) {
      setMessage(`Error updating ${field}`);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setMessage('Database not configured');
      return;
    }

    setAuthLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
      }
    } catch (error) {
      setMessage('An error occurred during sign in');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const editItem = (item: any, type: string) => {
    setEditingItem(item);
    switch (type) {
      case 'quote':
        setQuoteForm({ text: item.text, author: item.author });
        setShowQuoteForm(true);
        break;
      case 'event':
        setEventForm({
          title: item.title,
          description: item.description,
          date: item.date,
          location: item.location,
          image_url: item.image_url || ''
        });
        setShowEventForm(true);
        break;
      case 'resource':
        setResourceForm({
          title: item.title,
          description: item.description,
          category: item.category,
          content: item.content
        });
        setShowResourceForm(true);
        break;
      case 'counselor':
        setCounselorForm({
          name: item.name,
          year: item.year,
          bio: item.bio,
          specializations: Array.isArray(item.specializations) ? item.specializations.join(', ') : item.specializations,
          email: item.email,
          photo_url: item.photo_url || ''
        });
        setShowCounselorForm(true);
        break;
      case 'leader':
        setLeaderForm({
          name: item.name,
          role: item.role,
          bio: item.bio,
          year: item.year,
          email: item.email,
          linkedin_url: item.linkedin_url || '',
          photo_url: item.photo_url || ''
        });
        setShowLeaderForm(true);
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-su-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              Admin Access
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Sign in to access the admin dashboard
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleSignIn}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue text-gray-900 bg-white"
                required
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue text-gray-900 bg-white"
                required
              />
            </div>
            
            {message && (
              <div className="p-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-200">
                {message}
              </div>
            )}
            
            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-su-blue text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-su-blue disabled:opacity-50"
            >
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-su-blue shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-white text-xl font-bold">Admin Dashboard</h1>
            <button
              onClick={handleSignOut}
              className="bg-white text-su-blue px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">

        {message && (
          <div className="mb-6 p-4 rounded-md bg-green-50 text-green-700 border border-green-200">
            {message}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <HomeIcon className="w-5 h-5 mr-2" /> },
              { id: 'quotes', label: 'Quotes', icon: <ChatIcon className="w-5 h-5 mr-2" /> },
              { id: 'events', label: 'Events', icon: <CalendarIcon className="w-5 h-5 mr-2" /> },
              { id: 'resources', label: 'Resources', icon: <BookIcon className="w-5 h-5 mr-2" /> },
              { id: 'counselors', label: 'Counselors', icon: <UserIcon className="w-5 h-5 mr-2" /> },
              { id: 'leaders', label: 'Leaders', icon: <PeopleIcon className="w-5 h-5 mr-2" /> },
              { id: 'about', label: 'About Content', icon: <DocumentIcon className="w-5 h-5 mr-2" /> },
              { id: 'footer', label: 'Footer Contact', icon: <EmailIcon className="w-5 h-5 mr-2" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                className={`flex items-center ${
                  activeTab === tab.id
                    ? 'border-su-blue text-gray-900'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-su-blue">
                    <ChatIcon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Quotes</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalQuotes}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                    <PeopleIcon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Leaders</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalLeaders}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-su-blue">
                    <CalendarIcon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Events</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalEvents}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-600">
                    <BookIcon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Resources</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalResources}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                    <UserIcon className="w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Counselors</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalCounselors}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-su-blue">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Events</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalEvents}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Resources</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalResources}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Counselors</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalCounselors}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Quotes</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalQuotes}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quotes Tab */}
        {activeTab === 'quotes' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Manage Quotes</h2>
              <button
                onClick={() => {
                  setShowQuoteForm(true);
                  setEditingItem(null);
                  setQuoteForm({ text: '', author: '' });
                }}
                className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add New Quote
              </button>
            </div>

            {showQuoteForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">
                  {editingItem ? 'Edit Quote' : 'Add New Quote'}
                </h3>
                <form onSubmit={handleQuoteSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quote Text</label>
                    <textarea
                      value={quoteForm.text}
                      onChange={(e) => setQuoteForm({ ...quoteForm, text: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue text-gray-900"
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                    <input
                      type="text"
                      value={quoteForm.author}
                      onChange={(e) => setQuoteForm({ ...quoteForm, author: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue text-gray-900"
                      required
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                      {editingItem ? 'Update Quote' : 'Add Quote'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuoteForm(false);
                        setEditingItem(null);
                      }}
                      className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quote</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {quotes.map((quote) => (
                    <tr key={quote.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{quote.text}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{quote.author}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => editItem(quote, 'quote')}
                          className="text-su-blue hover:text-blue-700 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteQuote(quote.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Manage Events</h2>
              <button
                onClick={() => {
                  setShowEventForm(true);
                  setEditingItem(null);
                  setEventForm({ title: '', description: '', date: '', location: '', image_url: '' });
                }}
                className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add New Event
              </button>
            </div>

            {showEventForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">
                  {editingItem ? 'Edit Event' : 'Add New Event'}
                </h3>
                <form onSubmit={handleEventSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      rows={3}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="datetime-local"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                      <input
                        type="text"
                        value={eventForm.location}
                        onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
                    <input
                      type="url"
                      value={eventForm.image_url}
                      onChange={(e) => setEventForm({ ...eventForm, image_url: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                      {editingItem ? 'Update Event' : 'Add Event'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEventForm(false);
                        setEditingItem(null);
                      }}
                      className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{event.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {(event as any).date ? new Date((event as any).date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{event.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => editItem(event, 'event')}
                          className="text-su-blue hover:text-blue-700 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteEvent(event.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Manage Resources</h2>
              <button
                onClick={() => {
                  setShowResourceForm(true);
                  setEditingItem(null);
                  setResourceForm({ title: '', description: '', category: '', content: '' });
                }}
                className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add New Resource
              </button>
            </div>

            {showResourceForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">
                  {editingItem ? 'Edit Resource' : 'Add New Resource'}
                </h3>
                <form onSubmit={handleResourceSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={resourceForm.title}
                      onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={resourceForm.category}
                      onChange={(e) => setResourceForm({ ...resourceForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Self-Care">Self-Care</option>
                      <option value="Stress Management">Stress Management</option>
                      <option value="Academic Support">Academic Support</option>
                      <option value="Crisis Resources">Crisis Resources</option>
                      <option value="Wellness">Wellness</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={resourceForm.description}
                      onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                    <textarea
                      value={resourceForm.content}
                      onChange={(e) => setResourceForm({ ...resourceForm, content: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      rows={6}
                      required
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                      {editingItem ? 'Update Resource' : 'Add Resource'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowResourceForm(false);
                        setEditingItem(null);
                      }}
                      className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {resources.map((resource) => (
                    <tr key={resource.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{resource.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{resource.category}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">{resource.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => editItem(resource, 'resource')}
                          className="text-su-blue hover:text-blue-700 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteResource(resource.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Counselors Tab */}
        {activeTab === 'counselors' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Manage Counselors</h2>
              <button
                onClick={() => {
                  setShowCounselorForm(true);
                  setEditingItem(null);
                  setCounselorForm({ name: '', year: '', bio: '', specializations: '', email: '', photo_url: '' });
                }}
                className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add New Counselor
              </button>
            </div>

            {showCounselorForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">
                  {editingItem ? 'Edit Counselor' : 'Add New Counselor'}
                </h3>
                <form onSubmit={handleCounselorSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        value={counselorForm.name}
                        onChange={(e) => setCounselorForm({ ...counselorForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <input
                        type="text"
                        value={counselorForm.year}
                        onChange={(e) => setCounselorForm({ ...counselorForm, year: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={counselorForm.email}
                      onChange={(e) => setCounselorForm({ ...counselorForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea
                      value={counselorForm.bio}
                      onChange={(e) => setCounselorForm({ ...counselorForm, bio: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Specializations (comma-separated)</label>
                    <input
                      type="text"
                      value={counselorForm.specializations}
                      onChange={(e) => setCounselorForm({ ...counselorForm, specializations: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      placeholder="e.g., Anxiety, Depression, Stress Management"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL (optional)</label>
                    <input
                      type="url"
                      value={counselorForm.photo_url}
                      onChange={(e) => setCounselorForm({ ...counselorForm, photo_url: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                      {editingItem ? 'Update Counselor' : 'Add Counselor'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCounselorForm(false);
                        setEditingItem(null);
                      }}
                      className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specializations</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {counselors.map((counselor) => (
                    <tr key={counselor.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{counselor.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{counselor.year}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{counselor.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {Array.isArray(counselor.specializations) 
                          ? counselor.specializations.join(', ') 
                          : counselor.specializations}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => editItem(counselor, 'counselor')}
                          className="text-su-blue hover:text-blue-700 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteCounselor(counselor.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* About Content Tab */}
        {activeTab === 'about' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage About Content</h2>
            
            {aboutContent && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Mission Statement</h3>
                  <textarea
                    value={(aboutContent as any).mission || ''}
                    onChange={(e) => handleAboutUpdate('mission', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    rows={4}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Vision Statement</h3>
                  <textarea
                    value={(aboutContent as any).vision || ''}
                    onChange={(e) => handleAboutUpdate('vision', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    rows={4}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">History</h3>
                  <textarea
                    value={(aboutContent as any).history || ''}
                    onChange={(e) => handleAboutUpdate('history', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    rows={6}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Values (one per line)</h3>
                  <textarea
                    value={Array.isArray((aboutContent as any)?.values) ? (aboutContent as any).values.join('\n') : ''}
                    onChange={(e) => handleAboutUpdate('values', e.target.value.split('\n').filter(v => v.trim()))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    rows={6}
                    placeholder="Enter each value on a new line"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Leaders Tab */}
        {activeTab === 'leaders' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Manage Leaders</h2>
              <button
                onClick={() => {
                  setShowLeaderForm(true);
                  setEditingItem(null);
                  setLeaderForm({ name: '', role: '', bio: '', year: '', email: '', linkedin_url: '', photo_url: '' });
                }}
                className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Add New Leader
              </button>
            </div>

            {showLeaderForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">
                  {editingItem ? 'Edit Leader' : 'Add New Leader'}
                </h3>
                <form onSubmit={handleLeaderSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <input
                        type="text"
                        required
                        value={leaderForm.name}
                        onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                      <input
                        type="text"
                        required
                        value={leaderForm.role}
                        onChange={(e) => setLeaderForm({ ...leaderForm, role: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        placeholder="e.g., President, Vice President, Secretary"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                      <input
                        type="text"
                        required
                        value={leaderForm.year}
                        onChange={(e) => setLeaderForm({ ...leaderForm, year: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        placeholder="e.g., 4th Year Psychology"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={leaderForm.email}
                        onChange={(e) => setLeaderForm({ ...leaderForm, email: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea
                      required
                      value={leaderForm.bio}
                      onChange={(e) => setLeaderForm({ ...leaderForm, bio: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                      rows={4}
                      placeholder="Brief biography and background"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL (Optional)</label>
                      <input
                        type="url"
                        value={leaderForm.linkedin_url}
                        onChange={(e) => setLeaderForm({ ...leaderForm, linkedin_url: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL (Optional)</label>
                      <input
                        type="url"
                        value={leaderForm.photo_url}
                        onChange={(e) => setLeaderForm({ ...leaderForm, photo_url: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                        placeholder="https://example.com/photo.jpg"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      className="bg-su-blue text-white px-4 py-2 rounded-md hover:bg-blue-700"
                    >
                      {editingItem ? 'Update Leader' : 'Add Leader'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLeaderForm(false);
                        setEditingItem(null);
                      }}
                      className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Leader
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Year
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaders.map((leader) => (
                    <tr key={leader.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {leader.photo_url && (
                            <div className="flex-shrink-0 h-10 w-10">
                              <Image
                                className="h-10 w-10 rounded-full object-cover"
                                src={leader.photo_url}
                                alt={leader.name}
                                width={40}
                                height={40}
                              />
                            </div>
                          )}
                          <div className={leader.photo_url ? "ml-4" : ""}>
                            <div className="text-sm font-medium text-gray-900">{leader.name}</div>
                            <div className="text-sm text-gray-500 max-w-xs truncate">{leader.bio}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{leader.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{leader.year}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{leader.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => editItem(leader, 'leader')}
                          className="text-su-blue hover:text-blue-700 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteLeader(leader.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer Contact Tab */}
        {activeTab === 'footer' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Footer Contact Information</h2>
            
            {footerContent && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Contact Email</h3>
                  <input
                    type="email"
                    value={(footerContent as any)?.email || ''}
                    onChange={(e) => handleFooterUpdate('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                  />
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Phone Number</h3>
                  <input
                    type="tel"
                    value={(footerContent as any)?.phone || ''}
                    onChange={(e) => handleFooterUpdate('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                  />
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Address</h3>
                  <textarea
                    value={(footerContent as any)?.address || ''}
                    onChange={(e) => handleFooterUpdate('address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    rows={3}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Office Hours</h3>
                  <input
                    type="text"
                    value={(footerContent as any)?.office_hours || ''}
                    onChange={(e) => handleFooterUpdate('office_hours', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-su-blue"
                    placeholder="e.g., Monday - Friday: 9:00 AM - 5:00 PM"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
