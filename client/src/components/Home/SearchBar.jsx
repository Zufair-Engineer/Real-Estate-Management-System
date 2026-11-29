import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Home, Search } from "lucide-react";
import Button from "../common/Button";
import { categories } from "../../data/properties";
import { searchBarStyles as s } from "../../dummyStyles";

const SearchBar = () => {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (type) params.set("type", type);

    const query = params.toString();
    navigate(query ? `/properties?${query}` : "/properties");
  };

  return (
    <form onSubmit={handleSubmit} className={s.form}>
      {/* Location */}
      <label className={s.field}>
        <MapPin size={20} className={s.icon} />
        <div className={s.fieldBody}>
          <span className={s.label}>Location</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Where are you looking?"
            className={s.input}
          />
        </div>
      </label>

      <span className={s.divider} />

      {/* Property type */}
      <label className={s.field}>
        <Home size={20} className={s.icon} />
        <div className={s.fieldBody}>
          <span className={s.label}>Property Type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={s.select}
          >
            <option value="">Select Type</option>
            {categories.map(({ type: value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </label>

      <Button type="submit" leftIcon={Search} size="lg">
        Search
      </Button>
    </form>
  );
};

export default SearchBar;