"use client"

import { useState, useEffect } from "react"
import { StudentList } from "@/components/student-list"
import { AddStudentDialog } from "@/components/add-student-dialog"
import { SearchBar } from "@/components/search-bar"
import { Button } from "@/components/ui/button"
import { GraduationCap, Plus } from "lucide-react"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"

export type Student = {
  id: string
  name: string
  roll_no: number
  department: string
  year: number
}

export default function StudentManagementPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  // Error dialog state
  const [errorDialogOpen, setErrorDialogOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  // Inline search validation (used for non-blocking validation messages)
  const [searchValidation, setSearchValidation] = useState("")

  const showError = (msg: unknown) => {
    const text = typeof msg === "string" ? msg : JSON.stringify(msg)
    console.error("User-facing error:", text)
    setErrorMessage(text)
    setErrorDialogOpen(true)
  }

  // Extract a readable message from a Response that may contain JSON { detail: ... }
  const extractErrorMessage = async (response: Response) => {
    try {
      const data = await response.json()
      if (data && typeof data === "object") {
        if (data.detail) return String(data.detail)
        if (data.message) return String(data.message)
        // If object but no known keys, stringify safely
        return JSON.stringify(data)
      }
    } catch (e) {
      // not JSON
    }

    try {
      const text = await response.text()
      if (text) return text
    } catch (e) {
      // ignore
    }

    return response.statusText || `HTTP ${response.status}`
  }

  // Determine FastAPI endpoint: prefer NEXT_PUBLIC_API_URL, otherwise derive from current hostname (useful when accessing the dev site via LAN IP)
  const getApiBase = () => {
    // Prefer explicit public env var (set at build time for production)
    if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL
    // Development-time fallback (when running on a LAN IP in dev)
    if (typeof window !== "undefined") {
      const host = window.location.hostname
      return `${window.location.protocol}//${host}:8000`
    }
    return "http://localhost:8000"
  }

  const API_BASE_URL = getApiBase()
  // Only log in development
  if (process.env.NODE_ENV !== "production") console.log("API_BASE_URL:", API_BASE_URL)

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const url = `${API_BASE_URL}/all-students`
      console.log("Fetching students from", url)
      const response = await fetch(url)
      console.log("Fetch /all-students status", response.status)
      if (response.ok) {
        const data = await response.json()
        setStudents(data)
      } else {
        const body = await extractErrorMessage(response)
        showError(`Failed to fetch students: ${body}`)
      }
    } catch (error) {
      showError((error as any)?.message || String(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleAddStudent = async (student: Omit<Student, "id">) => {
    try {
      // map frontend fields to backend schema and ensure numeric roll_no
      const payload = {
        name: student.name,
        roll_no: Number(student.roll_no),
        dept: student.department,
        year: Number(student.year),
      }

      const response = await fetch(`${API_BASE_URL}/add-student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        await fetchStudents() // Refresh the list
        setIsAddDialogOpen(false)
      } else {
        const errText = await extractErrorMessage(response)
        showError(`Add student failed: ${errText}`)
      }
    } catch (error) {
      showError((error as any)?.message || String(error))
    }
  }

  const handleDeleteStudent = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/delete/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchStudents() // Refresh the list
      } else {
        const body = await extractErrorMessage(response)
        showError(`Delete failed: ${body}`)
      }
    } catch (error) {
      showError((error as any)?.message || String(error))
    }
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)

    if (!query.trim()) {
      fetchStudents()
      return
    }

    // Only support numeric roll number search in current backend
    if (!/^\d+$/.test(query.trim())) {
      // Show a non-blocking inline validation message instead of modal
      setSearchValidation('Search supports roll numbers only. Please enter digits only (e.g., 12345).')
      // Clear any currently shown students when invalid input entered
      setStudents([])
      return
    }

    // Clear validation when input becomes valid
    setSearchValidation("")

    setLoading(true)
    try {
      // Use roll_no query param only
      const url = `${API_BASE_URL}/search?roll_no=${encodeURIComponent(query.trim())}`

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        // backend search returns an array of students
        setStudents(Array.isArray(data) ? data : [data])
      } else {
        const body = await extractErrorMessage(response)
        if (response.status === 404) {
          showError(`No students found for "${query}"`)
          setStudents([])
        } else {
          showError(`Search failed: ${body}`)
          // fallback
          fetchStudents()
        }
      }
    } catch (error) {
      showError((error as any)?.message || String(error))
      fetchStudents()
    } finally {
      setLoading(false)
    }
  }

  const filteredStudents = searchQuery
    ? students.filter(
        (student) =>
          student.roll_no.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
          student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          student.department.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : students

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary">
                <GraduationCap className="size-7 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-balance">Student Management System</h1>
                <p className="text-sm text-muted-foreground">Manage your student records efficiently</p>
              </div>
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
              <Plus className="mr-2 size-4" />
              Add Student
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">{students.length}</p>
                </div>
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                  <GraduationCap className="size-6 text-primary" />
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Departments</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">
                    {new Set(students.map((s) => s.department)).size}
                  </p>
                </div>
                <div className="flex size-12 items-center justify-center rounded-full bg-accent/10">
                  <svg className="size-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Search Results</p>
                  <p className="mt-2 text-3xl font-bold text-foreground">{filteredStudents.length}</p>
                </div>
                <div className="flex size-12 items-center justify-center rounded-full bg-secondary">
                  <svg
                    className="size-6 text-secondary-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <SearchBar
            value={searchQuery}
            onChange={(v) => {
              setSearchQuery(v)
              if (searchValidation) setSearchValidation("")
            }}
            onSubmit={(v) => handleSearch(v)}
            error={searchValidation}
          />

          {/* Student List */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-muted-foreground">Loading...</div>
            </div>
          ) : (
            <StudentList students={filteredStudents} onDelete={handleDeleteStudent} />
          )}
        </div>
      </main>

      {/* Error Dialog */}
      <AlertDialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Something went wrong</AlertDialogTitle>
            <AlertDialogDescription>{errorMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setErrorDialogOpen(false)}>Close</AlertDialogCancel>
            <AlertDialogAction onClick={() => setErrorDialogOpen(false)}>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Student Dialog */}
      <AddStudentDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} onAdd={handleAddStudent} />
    </div>
  )
}
