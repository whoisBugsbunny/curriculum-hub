import { useState, useEffect } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Loader2, ChevronLeft } from "lucide-react"

// Ensure DetailedSubject is exported from your types.ts
import { type Course, type DetailedSubject } from "./types"
import Sidebar from "./components/Sidebar"
import Header from "./components/Header"
import Layout from "./components/Layout"
import TopicView from "./components/TopicView"
import DynamicIcon from "./components/DynamicIcon"

export default function App() {
  const [mbaData, setMbaData] = useState<Course[]>([])
  const [search, setSearch] = useState("")
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isIndexLoading, setIsIndexLoading] = useState(true)

  // Navigation & Data States for the Heavy Payload
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null)
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null)
  const [detailData, setDetailData] = useState<DetailedSubject | null>(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)

  // 1. Fetch the lightweight Index on initial load
  useEffect(() => {
    fetch("/db/syllabus_index.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch index")
        return res.json()
      })
      .then((data) => {
        setMbaData(data)
        setIsIndexLoading(false)
      })
      .catch((error) => {
        console.error("Error loading index:", error)
        setIsIndexLoading(false)
      })
  }, [])

  // 2. Fetch the Heavy Payload ONLY when a course is selected
  useEffect(() => {
    if (!activeCourseId) return

    fetch(`/db/subjects/${activeCourseId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error("Detailed subject file not found")
        return res.json()
      })
      .then((data) => {
        setDetailData(data)
        setIsDetailLoading(false)
      })
      .catch((error) => {
        console.error("Error loading detailed subject:", error)
        setIsDetailLoading(false)
      })
  }, [activeCourseId])

  // Handlers
  const handleSelectModule = (courseId: string, moduleId: string) => {
    if (activeCourseId !== courseId) {
      setIsDetailLoading(true)
      setActiveCourseId(courseId) // Triggers the fetch effect
    }
    setActiveModuleId(moduleId)
    setSearch("") // Clear search when entering study mode
  }

  const handleBackToGrid = () => {
    setActiveCourseId(null)
    setActiveModuleId(null)
    setDetailData(null)
  }

  const filteredData = mbaData.filter((course) =>
    course.title.toLowerCase().includes(search.toLowerCase())
  )

  // Find the currently active module data from the heavy payload
  const activeModuleData = detailData?.modules.find(
    (m) => m.module_id === activeModuleId
  )

  return (
    <Layout
      sidebar={
        <Sidebar
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          courses={mbaData}
          activeModule={activeModuleId}
          setActiveSelection={handleSelectModule} // Wired up!
        />
      }
      header={
        <Header
          search={search}
          setSearch={setSearch}
          setSidebarOpen={setIsSidebarOpen}
          activeTag={activeCourseId ? "Study Mode" : "Dashboard"}
        />
      }
    >
      {/* SCENARIO 1: Showing the Home Grid */}
      {!activeCourseId && (
        <>
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold tracking-tight">
              MBA Curriculum
            </h1>
            <p className="text-muted-foreground">
              Showing {filteredData.length} subjects in the database.
            </p>
          </div>

          {isIndexLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
              <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
              <p>Loading syllabus index...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredData.map((course) => (
                <Card
                  key={course.id}
                  className="group flex cursor-pointer flex-col justify-between overflow-hidden border-border transition-all duration-300 hover:shadow-md"
                  // Make the whole card click to the first module
                  onClick={() =>
                    handleSelectModule(course.id, course.modules[0]?.id)
                  }
                >
                  <CardHeader className="pb-4">
                    <div className="mb-2 flex items-start justify-between">
                      <span className="rounded-lg bg-muted p-2">
                        <DynamicIcon
                          name={course.icon}
                          className="size-8 shrink-0 text-muted-foreground"
                        />
                      </span>
                      <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium tracking-wider text-secondary-foreground uppercase">
                        {course.id}
                      </span>
                    </div>
                    <CardTitle className="text-xl leading-tight">
                      {course.title}
                    </CardTitle>
                    <CardDescription>
                      {course.modules.length} Modules
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {course.modules.slice(0, 3).map((m) => (
                        <li key={m.id} className="truncate">
                          • {m.title}
                        </li>
                      ))}
                      {course.modules.length > 3 && (
                        <li className="italic">
                          ...and {course.modules.length - 3} more
                        </li>
                      )}
                    </ul>
                  </CardContent>
                  <CardFooter className="border-t border-border/50 bg-muted/20 pt-4">
                    <Button
                      className="w-full transition-colors group-hover:bg-primary"
                      variant="ghost"
                    >
                      Enter Subject <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* SCENARIO 2: Loading the Heavy JSON */}
      {activeCourseId && isDetailLoading && (
        <div className="flex flex-col items-center justify-center py-32 text-muted-foreground">
          <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
          <p>Loading study materials...</p>
        </div>
      )}

      {/* SCENARIO 3: Showing the Topic View */}
      {activeCourseId && !isDetailLoading && activeModuleData && (
        <div className="animate-in duration-500 fade-in slide-in-from-bottom-4">
          <div className="mb-8 flex items-center justify-between border-b border-border pb-6">
            <div>
              <Button
                variant="ghost"
                size="sm"
                className="mb-4 -ml-3 text-muted-foreground hover:text-foreground"
                onClick={handleBackToGrid}
              >
                <ChevronLeft className="mr-1 h-4 w-4" /> Back to Subjects
              </Button>
              <h2 className="text-sm font-semibold tracking-wider text-primary uppercase">
                {detailData?.title}
              </h2>
              <h1 className="mt-1 text-3xl font-bold">
                {activeModuleData.title}
              </h1>
            </div>
          </div>

          <div className="space-y-16">
            {activeModuleData.topics.map((topic) => (
              <TopicView key={topic.topic_id} topic={topic} />
            ))}
          </div>
        </div>
      )}
    </Layout>
  )
}
