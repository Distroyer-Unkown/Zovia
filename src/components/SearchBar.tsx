"use client";

import { useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { Search } from "./icons";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  /** Fired with the query on submit. */
  onSearch?: (query: string) => void;
}

/** Pill-shaped search field with a leading icon. */
export function SearchBar({
  placeholder = "Search makers, pieces, categories…",
  className,
  onSearch,
}: SearchBarProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch?.(value.trim());
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className={cn(
        "group flex h-11 items-center gap-2 rounded-pill border border-outline-variant bg-surface px-4 shadow-base transition-colors duration-150 focus-within:border-primary",
        className,
      )}
    >
      <Search className="h-4.5 w-4.5 shrink-0 text-variant" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-transparent text-sm text-ink placeholder:text-variant/80 !outline-none focus:outline-none focus-visible:!outline-none"
      />
    </form>
  );
}
