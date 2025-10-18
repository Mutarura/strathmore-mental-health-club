export type Event = {
  id: string;
  title: string;
  slug: string;
  description: string;
  start: string;
  end: string;
  location: string;
  calendar_link: string;
  image_url: string;
  created_at: string;
  updated_at: string;
};

export type Resource = {
  id: string;
  title: string;
  category: 'article' | 'guide' | 'podcast';
  url_or_storage_path: string;
  tags: string[];
  description: string;
  image_url: string;
  created_at: string;
};

export type Quote = {
  id: string;
  text: string;
  author: string;
  created_at: string;
};

export type Leader = {
  id: string;
  name: string;
  role: string;
  bio: string;
  year: string;
  photo_url?: string;
  email: string;
  linkedin_url?: string;
  created_at: string;
};

export type About = {
  id: string;
  mission_text: string;
  story_text: string;
  collaboration_note: string;
  image_url: string;
  updated_at: string;
};

export type Footer = {
  id: string;
  med_centre_contact: string;
  club_email: string;
  emergency_numbers: string;
  updated_at: string;
};

export type Admin = {
  id: string;
  email: string;
  role: string;
  created_at: string;
};