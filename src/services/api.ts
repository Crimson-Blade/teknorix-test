import axios from 'axios';

// Base API configuration
const API_BASE_URL = 'https://teknorix.jobsoid.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types based on API responses
export interface Location {
  id: number;
  title: string;
  city: string;
  state: string;
  country: string;
  zip: string;
}

export interface Department {
  id: number;
  title: string;
}

export interface Division {
  id: number;
  title: string;
}

export interface Function {
  id: number;
  title: string;
}

export interface Job {
  id: number;
  code: string;
  title: string;
  description: string;
  industry: string;
  postedDate: string;
  closingDate: string | null;
  attributes: Array<{
    key: string;
    value: string;
  }>;
  location: Location;
  department: Department;
  division: Division[];
  function: Function;
  type: string;
  positions: number;
  experience: string;
  salary: string;
  hostedUrl: string;
  applyUrl: string;
  slug: string;
  company: string;
}

export interface JobsFilters {
  q?: string;        // Search by Job Title
  loc?: number;      // Search by Location ID
  dept?: number;     // Search by Department ID
  div?: number;      // Search by Division ID
  fun?: number;      // Search by Job Function ID
}

// Helper function to extract plain text from HTML
export const extractTextFromHTML = (html: string): string => {
  if (typeof document !== 'undefined') {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }
  // Fallback for server-side rendering
  return html.replace(/<[^>]*>/g, '');
};

// Helper function to extract requirements list from HTML
export const extractRequirementsFromHTML = (html: string): string[] => {
  if (typeof document !== 'undefined') {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const listItems = tempDiv.querySelectorAll('li');
    return Array.from(listItems).map(li => li.textContent || '').filter(text => text.trim());
  }
  // Fallback for server-side rendering
  const matches = html.match(/<li[^>]*>(.*?)<\/li>/gi);
  return matches ? matches.map(match => match.replace(/<[^>]*>/g, '').trim()).filter(text => text) : [];
};

// API service functions
export const jobsApi = {
  // Get all jobs with optional filters
  getJobs: async (filters?: JobsFilters): Promise<Job[]> => {
    try {
      const response = await api.get('/jobs', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw new Error('Failed to fetch jobs');
    }
  },

  // Get single job by ID
  getJobById: async (jobId: string | number): Promise<Job> => {
    try {
      const response = await api.get(`/jobs/${jobId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching job ${jobId}:`, error);
      throw new Error('Failed to fetch job details');
    }
  },

  // Get all locations
  getLocations: async (): Promise<Location[]> => {
    try {
      const response = await api.get('/locations');
      return response.data;
    } catch (error) {
      console.error('Error fetching locations:', error);
      throw new Error('Failed to fetch locations');
    }
  },

  // Get all departments
  getDepartments: async (): Promise<Department[]> => {
    try {
      const response = await api.get('/departments');
      return response.data;
    } catch (error) {
      console.error('Error fetching departments:', error);
      throw new Error('Failed to fetch departments');
    }
  },

  // Get all divisions
  getDivisions: async (): Promise<Division[]> => {
    try {
      const response = await api.get('/divisions');
      return response.data;
    } catch (error) {
      console.error('Error fetching divisions:', error);
      throw new Error('Failed to fetch divisions');
    }
  },

  // Get all functions
  getFunctions: async (): Promise<Function[]> => {
    try {
      const response = await api.get('/functions');
      return response.data;
    } catch (error) {
      console.error('Error fetching functions:', error);
      throw new Error('Failed to fetch functions');
    }
  },
};

export default jobsApi;
