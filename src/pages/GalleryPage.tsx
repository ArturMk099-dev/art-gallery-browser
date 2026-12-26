import { useEffect, useState } from "react";
import { getArtworks } from "../api/artworks";
import type { FormEvent } from "react";
import ArtworkCard from "../components/ArtworkCard";
import { getDepartments } from "../api/departments";
import type { Department } from "../types/department";
import type { ArtworksResponse } from "../types/artwork";
import { useLocation, useSearchParams } from "react-router-dom";
import Pagination from "../components/Pagination";
import GalleryFilters from "../components/GalleryFilters";
import type { ArtworkSort } from "../types/artworkSort";
export default function GalleryPage() {
  const location = useLocation();
  const [result, setResult] = useState<ArtworksResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [retryCount, setRetryCount] = useState(0);
  const query = searchParams.get("q") ?? "";
  const departmentId = searchParams.get("department") ?? "";
  const rawSort = searchParams.get("sort");
  const sort: ArtworkSort =
    rawSort === "id-asc" ||
    rawSort === "id-desc" ||
    rawSort === "title-asc" ||
    rawSort === "title-desc"
      ? rawSort
      : "default";
  const maxAllowedPage =
    query !== "" || departmentId !== "" || sort !== "default" ? 50 : Infinity;
  const [searchText, setSearchText] = useState(query);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentsLoading, setDepartmentsLoading] = useState<boolean>(true);
  const [departmentsError, setDepartmentsError] = useState<string | null>(null);
  const [departmentsRetryCount, setDepartmentsRetryCount] = useState(0);
  const rawPage = searchParams.get("page");
  const parsedPage = Number(rawPage ?? 1);
  const isValidPage =
    Number.isSafeInteger(parsedPage) &&
    parsedPage >= 1 &&
    parsedPage <= maxAllowedPage;
  const page = isValidPage ? parsedPage : 1;
  function changePage(nextPage: number) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("page", String(nextPage));
    setSearchParams(nextParams);
  }
  function changeDepartment(nextDepartmentId: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextDepartmentId === "") nextParams.delete("department");
    else nextParams.set("department", nextDepartmentId);
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  }
  function changeSort(nextSort: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextSort === "default") {
      nextParams.delete("sort");
    } else {
      nextParams.set("sort", nextSort);
    }
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  }
  function retryDepartments() {
    setDepartmentsRetryCount((previous) => previous + 1);
  }
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = searchText.trim();
    const nextParams = new URLSearchParams(searchParams);
    if (trimmedQuery === "") {
      nextParams.delete("q");
    } else {
      nextParams.set("q", trimmedQuery);
    }
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  }
  useEffect(
    function () {
      setSearchText(query);
    },
    [query],
  );
  useEffect(
    function () {
      const controller = new AbortController();
      async function loadArtworks() {
        setLoading(true);
        setError(null);
        try {
          const data = await getArtworks(
            page,
            query,
            departmentId,
            sort,
            controller.signal,
          );
          if (!controller.signal.aborted) {
            setResult(data);
          }
        } catch (error) {
          if (controller.signal.aborted) return;
          if (error instanceof Error) {
            setError(error.message);
          } else {
            setError("Failed to load artworks");
          }
        } finally {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        }
      }
      loadArtworks();
      return () => controller.abort();
    },
    [page, query, retryCount, sort, departmentId],
  );
  useEffect(
    function () {
      const controller = new AbortController();
      async function loadDepartments() {
        setDepartmentsLoading(true);
        setDepartmentsError(null);
        try {
          const data = await getDepartments(controller.signal);
          if (!controller.signal.aborted) setDepartments(data.data);
        } catch (error) {
          if (controller.signal.aborted) return;
          if (error instanceof Error) setDepartmentsError(error.message);
          else setDepartmentsError("Failed to load departments");
        } finally {
          if (!controller.signal.aborted) setDepartmentsLoading(false);
        }
      }
      loadDepartments();
      return () => controller.abort();
    },
    [departmentsRetryCount],
  );
  const totalPages = Math.min(
    result?.pagination.total_pages ?? 0,
    maxAllowedPage,
  );
  return (
    <main className="gallery-page">
      <h1>Art Gallery Browser</h1>
      <GalleryFilters
        searchText={searchText}
        departmentId={departmentId}
        departments={departments}
        departmentsLoading={departmentsLoading}
        departmentsError={departmentsError}
        onSearchTextChange={setSearchText}
        onSearch={handleSearch}
        onDepartmentChange={changeDepartment}
        onRetryDepartments={retryDepartments}
        sort={sort}
        onSortChange={changeSort}
      />
      {!loading && error !== null && (
        <div>
          <p>{error}</p>
          <button type="button" onClick={() => setRetryCount(retryCount + 1)}>
            Retry
          </button>
        </div>
      )}
      {loading && <p>Loading artworks...</p>}
      {!loading && error === null && result !== null && (
        <>
          {result.data.length === 0 && (
            <div>
              <p>No artworks found.</p>
              {page > 1 && (
                <button type="button" onClick={() => changePage(1)}>
                  Go to first page
                </button>
              )}
            </div>
          )}
          <p>Loaded artworks: {result.data.length}</p>
          {result.pagination.total_pages > maxAllowedPage && (
            <p className="results-notice">
              Showing the first 1,000 matches. Refine your search to narrow the
              results.
            </p>
          )}
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={changePage}
          />
          <ul>
            {result.data.map((artwork) => (
              <ArtworkCard
                key={artwork.id}
                artwork={artwork}
                iiifUrl={result.config.iiif_url}
                gallerySearch={location.search}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
