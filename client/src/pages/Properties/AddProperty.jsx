import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import propertyService from "../../services/propertyService";
import { getErrorMessage } from "../../services/api";
import { addPropertyStyles as s } from "../../assets/dummyStyles";

const initialForm = {
  title: "",
  description: "",
  propertyType: "house",
  purpose: "sale",
  price: "",
  city: "",
  area: "",
  address: "",
  areaValue: "",
  areaUnit: "marla",
  bedrooms: "0",
  bathrooms: "0",
};

const AddProperty = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const addImages = (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";

    if (images.length + selected.length > 10) {
      setError("You can upload a maximum of 10 images.");
      return;
    }

    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      setError("Only JPEG, PNG, and WEBP images are allowed.");
      return;
    }

    if (selected.some((file) => file.size > 2 * 1024 * 1024)) {
      setError("Each image must be 2 MB or smaller.");
      return;
    }

    setError("");
    setImages((current) => [...current, ...selected]);
  };

  const removeImage = (indexToRemove) => {
    setImages((current) => current.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const body = new FormData();
    body.append("title", form.title);
    body.append("description", form.description);
    body.append("propertyType", form.propertyType);
    body.append("purpose", form.purpose);
    body.append("price", form.price);
    body.append("location", JSON.stringify({
      city: form.city,
      area: form.area,
      address: form.address,
    }));
    body.append("areaSize", JSON.stringify({
      value: form.areaValue,
      unit: form.areaUnit,
    }));
    body.append("bedrooms", form.bedrooms);
    body.append("bathrooms", form.bathrooms);
    images.forEach((image) => body.append("images", image));

    try {
      const property = await propertyService.create(body);
      toast.success("Property listing created.");
      navigate(`/property/${property.id}`);
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `${s.input} min-w-0`;
  const fieldClass = "min-w-0";

  return (
    <main className={s.outerContainer}>
      <div className={s.innerContainer}>
        <Link
          to="/properties"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={18} />
          Back to properties
        </Link>

        <header className={s.header}>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <Building2 size={26} />
          </div>
          <h1 className={s.heading}>Create a property listing</h1>
          <p className={s.subheading}>
            Add verified details so buyers can find their next home.
          </p>
        </header>

        <form className={s.form} onSubmit={handleSubmit}>
          {error && <p role="alert" className={s.error}>{error}</p>}

          <section className={s.section}>
            <div className={`${s.sectionHeader} ${s.sectionHeaderLargeMargin}`}>
              <span className={s.sectionBar} />
              <h2 className={s.sectionTitle}>Property details</h2>
            </div>

            <div className={s.contentGroupMedium}>
              <div className={fieldClass}>
                <label className={s.label} htmlFor="title">Listing title</label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  className={inputClass}
                  minLength={5}
                  maxLength={100}
                  required
                />
              </div>

              <div className={fieldClass}>
                <label className={s.label} htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  className={`${inputClass} ${s.textarea}`}
                  minLength={20}
                  required
                />
              </div>

              <div className={s.gridTwoCol}>
                <div className={fieldClass}>
                  <label className={s.label} htmlFor="propertyType">Property type</label>
                  <select
                    id="propertyType"
                    name="propertyType"
                    value={form.propertyType}
                    onChange={updateField}
                    className={`${inputClass} ${s.select}`}
                  >
                    <option value="house">House</option>
                    <option value="apartment">Apartment</option>
                    <option value="plot">Plot</option>
                    <option value="commercial">Commercial</option>
                  </select>
                </div>
                <div className={fieldClass}>
                  <label className={s.label} htmlFor="purpose">Listing purpose</label>
                  <select
                    id="purpose"
                    name="purpose"
                    value={form.purpose}
                    onChange={updateField}
                    className={`${inputClass} ${s.select}`}
                  >
                    <option value="sale">For sale</option>
                    <option value="rent">For rent</option>
                  </select>
                </div>
              </div>

              <div className={s.gridTwoCol}>
                <div className={fieldClass}>
                  <label className={s.label} htmlFor="price">Price (PKR)</label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price}
                    onChange={updateField}
                    className={inputClass}
                    required
                  />
                </div>
                <div className={fieldClass}>
                  <label className={s.label} htmlFor="areaValue">Area size</label>
                  <div className="flex min-w-0 gap-2">
                    <input
                      id="areaValue"
                      name="areaValue"
                      type="number"
                      min="1"
                      step="0.01"
                      value={form.areaValue}
                      onChange={updateField}
                      className={inputClass}
                      required
                    />
                    <select
                      aria-label="Area unit"
                      name="areaUnit"
                      value={form.areaUnit}
                      onChange={updateField}
                      className={`${inputClass} w-28 shrink-0 ${s.select}`}
                    >
                      <option value="marla">Marla</option>
                      <option value="kanal">Kanal</option>
                      <option value="sqft">Sq Ft</option>
                      <option value="sqm">Sq M</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className={s.gridTwoCol}>
                <div className={fieldClass}>
                  <label className={s.label} htmlFor="bedrooms">Bedrooms</label>
                  <input
                    id="bedrooms"
                    name="bedrooms"
                    type="number"
                    min="0"
                    value={form.bedrooms}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>
                <div className={fieldClass}>
                  <label className={s.label} htmlFor="bathrooms">Bathrooms</label>
                  <input
                    id="bathrooms"
                    name="bathrooms"
                    type="number"
                    min="0"
                    value={form.bathrooms}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className={s.section}>
            <div className={`${s.sectionHeader} ${s.sectionHeaderSmallMargin}`}>
              <span className={s.sectionBar} />
              <h2 className={s.sectionTitle}>Location</h2>
            </div>
            <div className={s.contentGroupMedium}>
              <div className={fieldClass}>
                <label className={s.label} htmlFor="city">City</label>
                <input id="city" name="city" value={form.city} onChange={updateField} className={inputClass} required />
              </div>
              <div className={fieldClass}>
                <label className={s.label} htmlFor="area">Area or neighborhood</label>
                <input id="area" name="area" value={form.area} onChange={updateField} className={inputClass} required />
              </div>
              <div className={fieldClass}>
                <label className={s.label} htmlFor="address">Street address</label>
                <input id="address" name="address" value={form.address} onChange={updateField} className={inputClass} required />
              </div>
            </div>
          </section>

          <section className={s.section}>
            <div className={`${s.sectionHeader} ${s.sectionHeaderSmallMargin}`}>
              <span className={s.sectionBar} />
              <h2 className={s.sectionTitle}>Photos</h2>
            </div>
            <label className={`${s.uploadArea} block`}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={addImages}
                className="sr-only"
                aria-label="Upload property photos"
              />
              <span className={s.uploadIconWrapper}><Upload className="mx-auto text-primary" size={28} /></span>
              <span className={`${s.uploadTitle} block`}>Choose property photos</span>
              <span className={s.uploadSubtext}>JPEG, PNG or WEBP, up to 2 MB each (10 images maximum)</span>
            </label>

            {images.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {images.map((image, index) => (
                  <li key={`${image.name}-${index}`} className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-bg-alt px-3 py-2 text-sm">
                    <span className="truncate">{image.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${image.name}`}
                      onClick={() => removeImage(index)}
                      className="shrink-0 rounded-full p-1 text-text-muted hover:text-danger"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className={s.footerButtons}>
            <Button type="button" variant="outline" onClick={() => navigate("/properties")}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} leftIcon={Building2}>
              Create listing
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default AddProperty;
