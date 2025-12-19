"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onSubmit?: (value: string) => void
  error?: string
}

export function SearchBar({ value, onChange, onSubmit, error }: SearchBarProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      onSubmit?.(value)
    }
  }

  return (
    <div className="relative flex items-center">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="text"
        placeholder="Search by roll number (numbers only)..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-12 pl-10 pr-24 text-base"
        aria-invalid={!!error}
        aria-describedby={error ? "search-error" : undefined}
      />

      <div className="absolute right-2">
        <Button size="sm" onClick={() => onSubmit?.(value)}>
          Search
        </Button>
      </div>

      {error ? (
        <p id="search-error" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
