import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  Database,
  ExternalLink,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import "./index.css";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A-Z" },
  { value: "category", label: "Category A-Z" },
];

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(value));
}

function categoryAccent(category) {
  if (category === "Code Repositories") return "bg-teal-600";
  if (category === "Community & Social Posts") return "bg-rose-500";
  if (category.includes("AI")) return "bg-sky-600";
  if (category.includes("Network")) return "bg-amber-600";
  return "bg-stone-500";
}

function normalizedText(resource) {
  return `${resource.title} ${resource.url} ${resource.host} ${resource.category}`.toLowerCase();
}

function Header({ total }) {
  return (
    <header className="border-b border-stone-300 pb-5 md:flex md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-bold uppercase text-teal-700">AI 互助群</p>
        <h1 className="mt-1 text-3xl font-black leading-tight text-stone-950 md:text-5xl">
          Resource Index
        </h1>
      </div>
      <a
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 text-sm font-bold text-stone-50 transition hover:-translate-y-0.5 md:mt-0 md:w-auto"
        href={`${import.meta.env.BASE_URL}resources.json`}
      >
        <Database size={17} aria-hidden="true" />
        Raw JSON
      </a>
      <span className="sr-only">{total} resources</span>
    </header>
  );
}

function Controls({ query, setQuery, sort, setSort, visibleCount, totalCount }) {
  return (
    <section className="grid gap-3 border-b border-stone-200 py-4 lg:grid-cols-[1fr_220px]">
      <label className="grid gap-2">
        <span className="text-xs font-black uppercase text-stone-600">Search</span>
        <span className="relative block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"
            size={18}
            aria-hidden="true"
          />
          <input
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-10 text-base font-semibold text-stone-950 outline-none transition placeholder:text-stone-500 focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            autoComplete="off"
            placeholder="Title, domain, category"
          />
        </span>
      </label>

      <label className="grid gap-2">
        <span className="text-xs font-black uppercase text-stone-600">Sort</span>
        <span className="relative block">
          <SlidersHorizontal
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"
            size={18}
            aria-hidden="true"
          />
          <select
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-10 text-base font-semibold text-stone-950 outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </span>
      </label>

      <p className="text-sm font-semibold text-stone-600 lg:col-span-2">
        <strong className="font-black text-stone-950">{visibleCount}</strong> shown
        <span className="px-2 text-stone-400">/</span>
        <strong className="font-black text-stone-950">{totalCount}</strong> total
      </p>
    </section>
  );
}

function CategoryRail({ categories, selected, setSelected }) {
  return (
    <nav className="min-w-0 lg:sticky lg:top-5" aria-label="Category filters">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-black uppercase text-stone-600">Categories</h2>
        <span className="text-xs font-bold text-stone-500">{categories.length - 1}</span>
      </div>
      <div className="filter-scroll flex max-w-full gap-2 overflow-x-auto pb-2 lg:grid lg:max-h-[calc(100vh-72px)] lg:grid-cols-1 lg:overflow-y-auto lg:overflow-x-hidden">
        {categories.map((category) => (
          <button
            key={category.name}
            type="button"
            className={[
              "group flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-lg border px-3 text-left text-sm font-bold transition lg:w-full",
              selected === category.name
                ? "border-teal-700 bg-teal-50 text-teal-900"
                : "border-stone-300 bg-white text-stone-800 hover:border-stone-500",
            ].join(" ")}
            onClick={() => setSelected(category.name)}
          >
            <span className="max-w-[210px] truncate lg:max-w-none">
              {category.name}
            </span>
            <span className="rounded-md bg-stone-100 px-2 py-1 text-xs text-stone-600 group-hover:bg-stone-200">
              {category.count}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function ResourceRow({ resource }) {
  return (
    <article className="group grid min-w-0 gap-3 overflow-hidden rounded-lg border border-stone-300 bg-white p-4 transition hover:border-stone-500 md:grid-cols-[150px_minmax(0,1fr)_auto] md:items-center">
      <div className="flex min-w-0 items-center gap-3 md:block">
        <span
          className={`block h-2.5 w-2.5 shrink-0 rounded-full ${categoryAccent(resource.category)} md:mb-3`}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="truncate text-xs font-black uppercase text-teal-800">
            {resource.category}
          </p>
          <time
            className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-stone-500"
            dateTime={resource.createdAt}
          >
            <CalendarDays size={13} aria-hidden="true" />
            {formatDate(resource.createdAt)}
          </time>
        </div>
      </div>

      <div className="min-w-0">
        <h3
          className="resource-title line-clamp-2 text-lg font-black leading-snug text-stone-950 md:text-xl"
          title={resource.title}
        >
          {resource.title}
        </h3>
        <p className="mt-2 truncate text-sm font-semibold text-stone-600" title={resource.host}>
          {resource.host}
        </p>
      </div>

      <a
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-stone-950 px-4 text-sm font-black text-stone-950 transition hover:-translate-y-0.5 hover:bg-stone-950 hover:text-white md:w-auto"
        href={resource.url}
        target="_blank"
        rel="noreferrer"
      >
        Open
        <ExternalLink size={16} aria-hidden="true" />
      </a>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-stone-300 bg-white p-8 text-center text-sm font-semibold text-stone-600">
      No matching resources.
    </div>
  );
}

function App() {
  const [resources, setResources] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}resources.json`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(setResources)
      .catch((fetchError) => setError(fetchError.message));
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    resources.forEach((resource) => {
      counts.set(resource.category, (counts.get(resource.category) || 0) + 1);
    });
    return [
      { name: "All", count: resources.length },
      ...[...counts.entries()]
        .sort(([a], [b]) => collator.compare(a, b))
        .map(([name, count]) => ({ name, count })),
    ];
  }, [resources]);

  const visibleResources = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return resources
      .filter((resource) => {
        const categoryMatch = category === "All" || resource.category === category;
        const queryMatch = !needle || normalizedText(resource).includes(needle);
        return categoryMatch && queryMatch;
      })
      .sort((a, b) => {
        if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
        if (sort === "title") return collator.compare(a.title, b.title);
        if (sort === "category") {
          return (
            collator.compare(a.category, b.category) ||
            collator.compare(a.title, b.title)
          );
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [category, query, resources, sort]);

  return (
    <main className="mx-2.5 min-h-screen max-w-[1180px] py-5 md:mx-6 md:py-9 xl:mx-auto">
      <Header total={resources.length} />
      <Controls
        query={query}
        setQuery={setQuery}
        sort={sort}
        setSort={setSort}
        visibleCount={visibleResources.length}
        totalCount={resources.length}
      />

      {error ? (
        <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-900">
          Could not load resources.json: {error}
        </div>
      ) : (
        <section className="grid gap-5 py-5 lg:grid-cols-[280px_1fr]">
          <CategoryRail
            categories={categories}
            selected={category}
            setSelected={setCategory}
          />
          <div className="grid content-start gap-3" aria-live="polite">
            {visibleResources.length ? (
              visibleResources.map((resource) => (
                <ResourceRow key={resource.id} resource={resource} />
              ))
            ) : (
              <EmptyState />
            )}
          </div>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
