/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import { Filter, Search, ChevronDown } from "lucide-react";
import { categories } from "../../data/properties";
import { formatPriceShort } from "../../utils/formatPrice";
import { filterSidebarStyles as s } from "../../dummyStyles";

export const PRICE_MIN = 100000;
export const PRICE_MAX = 100000000;

export const defaultFilters = {
  location: "",
  maxPrice: PRICE_MAX,
  types: [],
  bhk: [],
  furnishing: [],
};

const furnishingOptions = [
  { value: "furnished", label: "Furnished" },
  { value: "semi-furnished", label: "Semi-Furnished" },
  { value: "unfurnished", label: "Unfurnished" },
];

const bhkOptions = [1, 2, 3, 4, 5];

const toggleItem = (list, item) =>
  list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

const FilterSidebar = ({ filters, onChange, onReset }) => {
  const [open, setOpen] = useState(false);

  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <aside className={s.aside}>
      {/* Header */}
      <div className={s.header}>
        <div className={s.titleWrap}>
          <Filter size={18} className={s.titleIcon} />
          Filters
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={onReset} className={s.resetBtn}>
            Reset
          </button>
          <button
            type="button"
            aria-label="Toggle filters"
            onClick={() => setOpen((prev) => !prev)}
            className={s.mobileToggle}
          >
            <ChevronDown
              size={20}
              className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      <div className={s.body(open)}>
        {/* Location */}
        <div className={s.group}>
          <div className={s.groupHeader}>
            <span className={s.label}>Location</span>
          </div>
          <div className={s.searchWrap}>
            <Search size={16} className={s.searchIcon} />
            <input
              type="text"
              value={filters.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Search by city..."
              className={s.input}
            />
          </div>
        </div>

        {/* Price range */}
        <div className={s.group}>
          <div className={s.groupHeader}>
            <span className={s.label}>Price Range</span>
            <span className={s.priceValue}>
              {formatPriceShort(filters.maxPrice)}
            </span>
          </div>
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={100000}
            value={filters.maxPrice}
            onChange={(e) => update("maxPrice", Number(e.target.value))}
            className={s.range}
          />
          <div className={s.rangeLabels}>
            <span>{formatPriceShort(PRICE_MIN)}</span>
            <span>{formatPriceShort(PRICE_MAX)}</span>
          </div>
        </div>

        {/* Property type */}
        <div className={s.group}>
          <div className={s.groupHeader}>
            <span className={s.label}>Property Type</span>
          </div>
          <div className={s.checkList}>
            {categories.map(({ type, label }) => (
              <label key={type} className={s.checkItem}>
                <input
                  type="checkbox"
                  checked={filters.types.includes(type)}
                  onChange={() => update("types", toggleItem(filters.types, type))}
                  className={s.checkbox}
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        {/* BHK */}
        <div className={s.group}>
          <div className={s.groupHeader}>
            <span className={s.label}>BHK (Bedrooms)</span>
          </div>
          <div className={s.bhkGrid}>
            {bhkOptions.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => update("bhk", toggleItem(filters.bhk, num))}
                className={`${s.bhkBtn(filters.bhk.includes(num))} ${
                  num === 5 ? s.bhkWide : ""
                }`}
              >
                {num === 5 ? "5+" : num}
              </button>
            ))}
          </div>
        </div>

        {/* Furnishing */}
        <div className={s.group}>
          <div className={s.groupHeader}>
            <span className={s.label}>Furnishing</span>
          </div>
          <div className={s.checkList}>
            {furnishingOptions.map(({ value, label }) => (
              <label key={value} className={s.checkItem}>
                <input
                  type="checkbox"
                  checked={filters.furnishing.includes(value)}
                  onChange={() =>
                    update("furnishing", toggleItem(filters.furnishing, value))
                  }
                  className={s.checkbox}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;