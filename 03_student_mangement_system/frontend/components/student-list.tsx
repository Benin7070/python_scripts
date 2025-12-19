"use client"

import type { Student } from "@/app/page"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, User } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface StudentListProps {
  students: Student[]
  onDelete: (id: string) => void
}

export function StudentList({ students, onDelete }: StudentListProps) {
  if (students.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex size-16 items-center justify-center rounded-full bg-muted">
            <User className="size-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">No students found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or add a new student</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-card">
        {/* Table Header */}
        <div className="hidden border-b bg-muted/50 px-6 py-3 md:grid md:grid-cols-[2fr_1.5fr_2fr_1fr_auto] md:gap-4">
          <div className="text-sm font-semibold text-foreground">Name</div>
          <div className="text-sm font-semibold text-foreground">Roll Number</div>
          <div className="text-sm font-semibold text-foreground">Department</div>
          <div className="text-sm font-semibold text-foreground">Year</div>
          <div className="text-sm font-semibold text-foreground">Actions</div>
        </div>

        {/* Table Body */}
        <div className="divide-y">
          {students.map((student) => (
            <div
              key={student.id}
              className="grid gap-4 px-6 py-4 md:grid-cols-[2fr_1.5fr_2fr_1fr_auto] md:items-center"
            >
              {/* Name */}
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="size-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-foreground">{student.name}</div>
                  <div className="text-sm text-muted-foreground md:hidden">{student.roll_no}</div>
                </div>
              </div>

              {/* Roll Number */}
              <div className="hidden md:block">
                <span className="font-mono text-sm text-foreground">{student.roll_no}</span>
              </div>

              {/* Department */}
              <div>
                <span className="text-sm text-foreground">{student.department}</span>
              </div>

              {/* Year */}
              <div>
                <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  Year {student.year}
                </span>
              </div>

              {/* Actions */}
              <div className="flex justify-end">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Student</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-foreground">{student.name}</span>? This action cannot be
                        undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(student.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
