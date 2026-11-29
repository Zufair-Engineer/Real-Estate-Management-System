import FilterSidebar from "../../components/property/FilterSidebar";
import SortBar from "../../components/property/SortBar";
import PropertyGrid from "../../components/property/PropertyGrid";
import useProperties from "../../hooks/useProperties";
import { propertiesPageStyles as s } from "../../dummyStyles";
import useWishlist from "../../hooks/useWishlist";

const Properties = () => {
  const {
    properties,
    total,
    filters,
    setFilters,
    resetFilters,
    view,
    setView,
    sort,
    setSort,
    loading,
  } = useProperties();
  const { isInWishlist, toggleWishlist } = useWishlist();

  return (
    <section className={s.section}>
      <div className={s.layout}>
        <FilterSidebar
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
        />

        <div className={s.content}>
          <SortBar
            total={total}
            view={view}
            onViewChange={setView}
            sort={sort}
            onSortChange={setSort}
          />

          <PropertyGrid
            properties={properties}
            view={view}
            loading={loading}
            isInWishlist={isInWishlist}
            onToggleWishlist={toggleWishlist}
            onReset={resetFilters}
          />
        </div>
      </div>
    </section>
  );
};

export default Properties;