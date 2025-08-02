import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react"
import { ArrowLeft, MapPin, Building, Facebook, Linkedin, Twitter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { jobsApi } from "@/services/api"
import JobDescriptionRenderer from "@/components/JobDescriptionRenderer"

interface JobDetail {
  id: string
  title: string
  department: string
  location: string
  function: string
  type: string
  description: string
  bonusPoints?: string[]
  applyUrl: string
  postedDate: string
}

interface RelatedJob {
  id: string
  title: string
  department: string
  location: string
}

export default function Job() {
  const { slug } = useParams<{ slug: string }>();
  const [job, setJob] = useState<JobDetail | null>(null)
  const [relatedJobs, setRelatedJobs] = useState<RelatedJob[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchJobDetail = async () => {
      try {
        if (!slug) return;
        
        // Fetch job detail from API
        const apiJob = await jobsApi.getJobById(slug);

        // Convert API job to local format
        const jobDetail: JobDetail = {
          id: apiJob.id.toString(),
          title: apiJob.title,
          department: apiJob.department.title,
          location: `${apiJob.location.city}, ${apiJob.location.state}`,
          function: apiJob.function.title,
          type: apiJob.type,
          description: apiJob.description,
          bonusPoints: [], // This would need to be parsed from description if available
          applyUrl: apiJob.applyUrl,
          postedDate: apiJob.postedDate,
        };

        setJob(jobDetail);

        // Fetch related jobs (other jobs from same department)
        const allJobs = await jobsApi.getJobs({ dept: apiJob.department.id });
        const relatedJobsData: RelatedJob[] = allJobs
          .filter(j => j.id !== apiJob.id) // Exclude current job
          .slice(0, 4) // Limit to 4 related jobs
          .map(j => ({
            id: j.id.toString(),
            title: j.title,
            department: j.department.title,
            location: `${j.location.city}, ${j.location.state}`,
          }));

        setRelatedJobs(relatedJobsData);
      } catch (error) {
        console.error("Failed to fetch job detail:", error)
        setJob(null);
        setRelatedJobs([]);
      } finally {
        setLoading(false)
      }
    }

    if (slug) {
      fetchJobDetail()
    }
  }, [slug])

  const shareOnSocial = (platform: string) => {
    const url = window.location.href
    const text = job
      ? `Check out this ${job.title} position at Teknorix in ${job.location}`
      : "Check out this job opening at Teknorix"

    let shareUrl = ""
    switch (platform) {
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
        break
      case "linkedin":
        shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)} ${encodeURIComponent(url)} %23TeknorixJobs`
        break
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        break
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
          <Button onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto p-6">
        {/* Back Button */}
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Button>

        {/* Job Header */}
        <div className="mb-6">
          <p className="text-gray-600 mb-2">{job.department} Department At Teknorix Systems Goa</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{job.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-6">
            <div className="flex items-center gap-1">
              <Building className="h-4 w-4" />
              <span>{job.department}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{job.location}</span>
            </div>
            <Badge variant="outline" className="bg-gray-100">
              {job.type}
            </Badge>
          </div>

          <Button
            size="lg"
            className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-full"
            onClick={() => window.open(job.applyUrl, "_blank")}
          >
            Apply
          </Button>
        </div>

        <hr className="border-gray-200 mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Job Description */}
            <div className="mb-8">
              <JobDescriptionRenderer htmlContent={job.description} />
            </div>

            {/* Bonus Points */}
            {job.bonusPoints && job.bonusPoints.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Bonus Points if:</h2>
                <ul className="space-y-2">
                  {job.bonusPoints.map((bonus, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-gray-900 rounded-full mt-2.5 flex-shrink-0"></div>
                      <span className="text-gray-700">{bonus}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Other Job Openings */}
            <Card className="mb-6 bg-gray-100 rounded-none">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900">
                  OTHER JOB OPENINGS
                  <div className="w-12 h-1 bg-blue-500 mt-2"></div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {relatedJobs.map((relatedJob) => (
                  <div
                    key={relatedJob.id}
                    className="cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition-colors"
                    onClick={() => navigate(`/jobs/${relatedJob.id}`)}
                  >
                    <h3 className="font-semibold text-gray-900 mb-2">{relatedJob.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Building className="h-3 w-3" />
                        <span>{relatedJob.department}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span>{relatedJob.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Social Share */}
            <Card className="border-none shadow-none">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900">
                  SHARE JOB OPENINGS
                  <div className="w-12 h-1 bg-blue-500 mt-2"></div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full border-gray-300 hover:bg-blue-50 hover:border-blue-300 bg-transparent"
                    onClick={() => shareOnSocial("facebook")}
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full border-gray-300 hover:bg-blue-50 hover:border-blue-300 bg-transparent"
                    onClick={() => shareOnSocial("linkedin")}
                  >
                    <Linkedin className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full border-gray-300 hover:bg-blue-50 hover:border-blue-300 bg-transparent"
                    onClick={() => shareOnSocial("twitter")}
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
