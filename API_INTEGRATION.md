# Teknorix Job Portal - API Integration

This React + Vite application has been updated to integrate with the real Teknorix Jobs API.

## API Integration Details

### Base URL
```
https://teknorix.jobsoid.com/api/v1
```

### Implemented Endpoints

#### 1. Jobs API (`/api/v1/jobs`)
- **Purpose**: Fetch all jobs with optional filters
- **Parameters**:
  - `q` (string): Search by Job Title
  - `loc` (number): Search by Location ID
  - `dept` (number): Search by Department ID  
  - `div` (number): Search by Division ID
  - `fun` (number): Search by Job Function ID

#### 2. Job Details API (`/api/v1/jobs/{jobId}`)
- **Purpose**: Fetch detailed information for a specific job
- **Parameters**: Job ID in the URL path

#### 3. Lookups APIs
- `/api/v1/locations` - Get all available locations
- `/api/v1/departments` - Get all departments
- `/api/v1/functions` - Get all job functions
- `/api/v1/divisions` - Get all divisions

## Key Features Implemented

### 1. Dynamic Data Loading
- All job listings are now fetched from the real API
- Dropdown filters (Department, Location, Function) are populated from API endpoints
- Search functionality queries the API in real-time

### 2. Advanced Filtering
- **Search**: Text search across job titles
- **Department Filter**: Filter by department using department IDs
- **Location Filter**: Filter by location using location IDs  
- **Function Filter**: Filter by job function using function IDs
- **URL State Management**: All filters are reflected in the URL for bookmarking and sharing

### 3. Job Details Page
- Fetches complete job information including HTML description
- Automatically extracts requirements from HTML content
- Shows related jobs from the same department
- Proper error handling for missing jobs

### 4. Error Handling
- Graceful fallbacks when API calls fail
- Loading states during data fetching
- User-friendly error messages

## Technical Implementation

### API Service (`src/services/api.ts`)
```typescript
// Centralized API service with axios
export const jobsApi = {
  getJobs: (filters?: JobsFilters) => Promise<Job[]>
  getJobById: (jobId: string | number) => Promise<Job>
  getLocations: () => Promise<Location[]>
  getDepartments: () => Promise<Department[]>
  getFunctions: () => Promise<Function[]>
  getDivisions: () => Promise<Division[]>
}
```

### HTML Content Processing
- `extractTextFromHTML()`: Converts HTML descriptions to plain text
- `extractRequirementsFromHTML()`: Extracts bullet points from HTML lists
- Handles both client-side and server-side rendering

### Data Flow
1. **Home Page**: 
   - Loads lookup data (departments, locations, functions) on mount
   - Fetches jobs based on current filters
   - Updates URL parameters when filters change

2. **Job Detail Page**:
   - Fetches specific job by ID from URL parameter
   - Loads related jobs from same department
   - Processes HTML content for display

## Dependencies Added
- **axios**: HTTP client for API requests (`npm install axios`)

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## API Response Handling

### Job Object Structure
```typescript
interface Job {
  id: number
  title: string
  description: string  // HTML content
  department: Department
  location: Location
  function: Function
  type: string
  salary: string
  experience: string
  applyUrl: string
  postedDate: string
  // ... other fields
}
```

### Filter Integration
The application maps user-friendly filter values to API-compatible IDs:
- **Department**: "Development" → department ID
- **Location**: "Mumbai, Maharashtra" → location ID
- **Function**: "Engineering" → function ID

## Future Enhancements
- Add division filtering support
- Implement job application form integration
- Add favorites/bookmark functionality
- Implement advanced search with multiple keywords
- Add sorting options (date, salary, etc.)
- Implement pagination for large result sets
