import { useState, useEffect, useCallback } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { Search, MapPin, Building, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { jobsApi } from "@/services/api"
import type { Job as ApiJob, Location, Department, Function as JobFunction, JobsFilters } from "@/services/api"

interface Job {
  id: string
  title: string
  department: string
  location: string
  function: string
  type: string
  applyUrl: string
}

interface Lookups {
  departments: Department[]
  locations: Location[]
  functions: JobFunction[]
}

interface GroupedJobs {
  [department: string]: Job[]
}

const Home = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // Extract search params from URL
  const searchParams = new URLSearchParams(location.search)

  const [jobs, setJobs] = useState<Job[]>([])
  const [lookups, setLookups] = useState<Lookups>({
    departments: [],
    locations: [],
    functions: [],
  })
  const [loading, setLoading] = useState(true)

  // Filter states - now using IDs for API calls
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "")
  const [selectedDepartment, setSelectedDepartment] = useState(searchParams.get("department") || "All Departments")
  const [selectedLocation, setSelectedLocation] = useState(searchParams.get("location") || "All Locations")
  const [selectedFunction, setSelectedFunction] = useState(searchParams.get("function") || "All Functions")

  // Helper function to convert API job to local job format
  const convertApiJobToLocal = useCallback((apiJob: ApiJob): Job => ({
    id: apiJob.id.toString(),
    title: apiJob.title,
    department: apiJob.department.title,
    location: `${apiJob.location.city}, ${apiJob.location.state}`,
    function: apiJob.function.title,
    type: apiJob.type,
    applyUrl: apiJob.applyUrl,
  }), [])

  // Update URL with current filters
  const updateURL = useCallback(
    (filters: Record<string, string>) => {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== `All ${key.charAt(0).toUpperCase() + key.slice(1)}s`) {
          params.set(key, value)
        }
      })
      const queryString = params.toString()
      navigate(queryString ? `/?${queryString}` : "/", { replace: true })
    },
    [navigate],
  )

  // Fetch lookups data
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [departments, locations, functions] = await Promise.all([
          jobsApi.getDepartments(),
          jobsApi.getLocations(),
          jobsApi.getFunctions(),
        ])
        
        setLookups({
          departments,
          locations,
          functions,
        })
      } catch (error) {
        console.error("Failed to fetch lookups:", error)
        // Fallback to empty arrays if API fails
        setLookups({
          departments: [],
          locations: [],
          functions: [],
        })
      }
    }
    fetchLookups()
  }, [])

  // Fetch jobs with filters
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true)
      try {
        // Build API filters
        const filters: JobsFilters = {}
        
        if (searchTerm) {
          filters.q = searchTerm
        }
        
        // Find the selected department/location/function IDs
        if (selectedDepartment !== "All Departments") {
          const dept = lookups.departments.find(d => d.title === selectedDepartment)
          if (dept) filters.dept = dept.id
        }
        
        if (selectedLocation !== "All Locations") {
          const loc = lookups.locations.find(l => `${l.city}, ${l.state}` === selectedLocation)
          if (loc) filters.loc = loc.id
        }
        
        if (selectedFunction !== "All Functions") {
          const func = lookups.functions.find(f => f.title === selectedFunction)
          if (func) filters.fun = func.id
        }

        const apiJobs = await jobsApi.getJobs(filters)
        const convertedJobs = apiJobs.map(convertApiJobToLocal)
        setJobs(convertedJobs)
      } catch (error) {
        console.error("Failed to fetch jobs:", error)
        setJobs([])
      } finally {
        setLoading(false)
      }
    }

    // Fetch jobs immediately, and also when lookups are loaded
    fetchJobs()
  }, [searchTerm, selectedDepartment, selectedLocation, selectedFunction, lookups, convertApiJobToLocal])

  // Handle filter changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    updateURL({
      search: value,
      department: selectedDepartment,
      location: selectedLocation,
      function: selectedFunction,
    })
  }

  const handleDepartmentChange = (value: string) => {
    setSelectedDepartment(value)
    updateURL({
      search: searchTerm,
      department: value,
      location: selectedLocation,
      function: selectedFunction,
    })
  }

  const handleLocationChange = (value: string) => {
    setSelectedLocation(value)
    updateURL({
      search: searchTerm,
      department: selectedDepartment,
      location: value,
      function: selectedFunction,
    })
  }

  const handleFunctionChange = (value: string) => {
    setSelectedFunction(value)
    updateURL({
      search: searchTerm,
      department: selectedDepartment,
      location: selectedLocation,
      function: value,
    })
  }

  const removeFilter = (filterType: string) => {
    console.log("REMOVING FILTER:", filterType);

    switch (filterType) {
      case "search":
        setSearchTerm("")
        break
      case "department":
        setSelectedDepartment("All Departments")
        break
      case "location":
        setSelectedLocation("All Locations")
        break
      case "function":
        setSelectedFunction("All Functions")
        break
    }

    const newFilters = {
      search: filterType === "search" ? "" : searchTerm,
      department: filterType === "department" ? "All Departments" : selectedDepartment,
      location: filterType === "location" ? "All Locations" : selectedLocation,
      function: filterType === "function" ? "All Functions" : selectedFunction,
    }
    updateURL(newFilters)
  }

  const clearAllFilters = () => {
    setSearchTerm("")
    setSelectedDepartment("All Departments")
    setSelectedLocation("All Locations")
    setSelectedFunction("All Functions")
    navigate("/", { replace: true })
  }

  // Group jobs by department
  const groupedJobs: GroupedJobs = jobs.reduce((acc, job) => {
    if (!acc[job.department]) {
      acc[job.department] = []
    }
    acc[job.department].push(job)
    return acc
  }, {} as GroupedJobs)

  const hasActiveFilters =
    searchTerm ||
    selectedDepartment !== "All Departments" ||
    selectedLocation !== "All Locations" ||
    selectedFunction !== "All Functions"

  return (
    // <div className="min-h-screen bg-gray-50">
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto p-6 ">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Openings</h1>
          <p className="text-gray-600">Find your next opportunity at Teknorix</p>
        </div>

        {/* Search and Filters */}
        {/* Search & Filter Card */}
        <Card className="mb-6 bg-gray-100 rounded-none">
          <CardContent>
            {/* Search Bar */}
            <div className="relative mb-4 bg-white rounded-none">
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-green-600 h-4 w-4" />
              <Input
                placeholder="Search for Job"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-12 rounded-none"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 w-full">
              <Select value={selectedDepartment} onValueChange={handleDepartmentChange}>
                <SelectTrigger className="h-12 w-full bg-white rounded-none">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Departments">All Departments</SelectItem>
                  {lookups.departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.title}>
                      {dept.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedLocation} onValueChange={handleLocationChange}>
                <SelectTrigger className="h-12 w-full bg-white rounded-none">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Locations">All Locations</SelectItem>
                  {lookups.locations.map((location) => (
                    <SelectItem key={location.id} value={`${location.city}, ${location.state}`}>
                      {location.city}, {location.state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedFunction} onValueChange={handleFunctionChange}>
                <SelectTrigger className="h-12 w-full bg-white rounded-none">
                  <SelectValue placeholder="Function" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Functions">All Functions</SelectItem>
                  {lookups.functions.map((func) => (
                    <SelectItem key={func.id} value={func.title}>
                      {func.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Active Filters Card */}
        {hasActiveFilters && (
          <Card className="mb-6 bg-gray-100 rounded-none">
            <CardContent>
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {searchTerm && (
                    <Badge variant="secondary" className="flex items-center gap-1 bg-white rounded-none">
                      Search: {searchTerm}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFilter("search");
                        }}
                        className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedDepartment !== "All Departments" && (
                    <Badge variant="secondary" className="flex items-center gap-1 bg-white rounded-none">
                      {selectedDepartment}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFilter("department");
                        }}
                        className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedLocation !== "All Locations" && (
                    <Badge variant="secondary" className="flex items-center gap-1 bg-white rounded-none">
                      {selectedLocation}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFilter("location");
                        }}
                        className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedFunction !== "All Functions" && (
                    <Badge variant="secondary" className="flex items-center gap-1 bg-white rounded-none">
                      {selectedFunction}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFilter("function");
                        }}
                        className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </div>
                <Button variant="link" className="text-green-600 p-0 h-auto" onClick={clearAllFilters}>
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Job Listings */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading jobs...</p>
          </div>
        ) : Object.keys(groupedJobs).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No jobs found matching your criteria.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedJobs).map(([department, departmentJobs]) => (
              <div key={department}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 pb-2 inline-block relative">
                  <span className="relative z-10">{department}</span>
                  <span className="absolute left-0 bottom-0 w-1/4 h-0.75 bg-blue-600"></span>
                </h2>

                <div className="space-y-4">
                  {departmentJobs.map((job) => (
                    <Card key={job.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
                            <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-4 md:mb-0">
                              <div className="flex items-center gap-1">
                                <Building className="h-4 w-4" />
                                <span>{job.department}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>{job.location}</span>
                              </div>
                              <Badge variant="outline" className="bg-gray-300">
                                {job.type}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-4 md:mt-0">
                            <Button
                              variant="outline"
                              className="border-blue-600 hover:border-blue-700 text-blue-600 rounded-xl"
                              onClick={() => window.open(job.applyUrl, "_blank")}
                            >
                              Apply
                            </Button>
                            <Button variant="outline" onClick={() => navigate(`/jobs/${job.id}`)}>
                              View
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Home