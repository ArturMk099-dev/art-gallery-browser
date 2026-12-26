import type { FormEvent } from "react";
import type { Department } from "../types/department";
import type { DropdownOption } from "./Dropdown";
import Dropdown from "./Dropdown";
import type { ArtworkSort } from "../types/artworkSort";
interface GalleryFiltersProps {
  searchText: string;
  departmentId: string;
  departments: Department[];
  departmentsLoading: boolean;
  departmentsError: string | null;
  sort: ArtworkSort;
  onSortChange: (nextSort: string) => void;
  onSearchTextChange: (nextText: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onDepartmentChange: (nextDepartmentId: string) => void;
  onRetryDepartments: () => void;
}

export default function GalleryFilters(props: GalleryFiltersProps) {
  const departmentOptions: DropdownOption[] = [
    { value: "", label: "All departments" },
    ...props.departments.map((department) => ({
      value: department.id,
      label: department.title,
    })),
  ];
  const sortOptions: DropdownOption[] = [
    { value: "default", label: "Default order" },
    { value: "id-asc", label: "ID: low to high" },
    { value: "id-desc", label: "ID: high to low" },
    { value: "title-asc", label: "Title: A–Z" },
    { value: "title-desc", label: "Title: Z–A" },
  ];
  return (
    <div className="gallery-filters">
      <form onSubmit={props.onSearch}>
        <label>
          Search artworks
          <input
            type="search"
            value={props.searchText}
            onChange={(event) =>
              props.onSearchTextChange(event.currentTarget.value)
            }
          />
        </label>
        <button type="submit">Search</button>
      </form>
      <Dropdown
        label="Department"
        value={props.departmentId}
        options={departmentOptions}
        onChange={props.onDepartmentChange}
        disabled={props.departmentsLoading || props.departmentsError !== null}
      />
      <Dropdown
        label="Sort by"
        value={props.sort}
        options={sortOptions}
        onChange={props.onSortChange}
      />
      {props.departmentsLoading && <p>Loading departments...</p>}
      {props.departmentsError !== null && (
        <div>
          <p>{props.departmentsError}</p>
          <button type="button" onClick={props.onRetryDepartments}>
            Retry departments
          </button>
        </div>
      )}
    </div>
  );
}
