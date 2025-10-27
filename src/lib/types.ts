export type Specialization =
  | 'Criminal Law'
  | 'Civil Law'
  | 'Family Law'
  | 'Corporate Law'
  | 'Real Estate Law'
  | 'Intellectual Property'
  | 'Tax Law'
  | 'Immigration Law'
  | 'Cyber Law'
  | 'Environmental Law';

export interface Lawyer {
  id: number;
  name: string;
  avatarUrl: string;
  specializations: Specialization[];
  experience: number; // in years
  verified: boolean;
  premium: boolean;
  location: {
    lat: number;
    lng: number;
  };
  city: string;
  address: string;
  bio: string;
  languages: string[];
  courts: string[];
  contact: {
    phone: string;
    email: string;
  };
}
