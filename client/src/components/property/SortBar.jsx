/* eslint-disable react-refresh/only-export-components */
import { LayoutGrid, List } from "lucide-react";
import { sortBarStyles as s } from "../../dummyStyles";

export const sortOptions = [
  { value: "latest", label: "Latest" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "popular", label: "Most Viewed" },
];

const SortBar = ({ total = 0, view, onViewChange, sort, onSortChange }) => {
  return (
    <div className={s.bar}>
      <p className={s.count}>
        {total} {total === 1 ? "property" : "properties"} found
      </p>

      <div className={s.controls}>
        {/* Grid / List toggle */}
        <div className={s.toggleGroup}>
          <button
            type="button"
            aria-label="Grid view"
            onClick={() => onViewChange("grid")}
            className={s.toggleBtn(view === "grid")}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            type="button"
            aria-label="List view"
            onClick={() => onViewChange("list")}
            className={s.toggleBtn(view === "list")}
          >
            <List size={18} />
          </button>
        </div>

        {/* Sort */}
        <div className={s.sortWrap}>
          <label htmlFor="sort" className={s.sortLabel}>
            Sort:
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className={s.select}
          >
            {sortOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default SortBar;