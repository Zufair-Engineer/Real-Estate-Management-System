import { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import SectionHeading from "../../components/common/SectionHeading";
import Button from "../../components/common/Button";
import { contactPageStyles as s } from "../../dummyStyles";

const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: "zufairshafique1@gmail.com",
    href: "mailto:zufairshafique1@gmail.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "03277431237",
    href: "tel:+923277431237",
  },
  { icon: MapPin, label: "Address", value: "Pakpattan, Pakistan" },
  { icon: Clock, label: "Working Hours", value: "Mon - Sat, 9:00 AM - 6:00 PM" },
];

const validate = ({ name, email, subject, message }) => {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email.";
  if (subject.trim().length < 3) errors.subject = "Please add a subject.";
  if (message.trim().length < 10)
    errors.message = "Message must be at least 10 characters.";
  return errors;
};

const Field = ({ name, label, type = "text", placeholder, multiline, form, errors, handleChange, s }) => (
  <div className={s.field}>
    <label htmlFor={name} className={s.label}>{label}</label>
    {multiline ? (
      <textarea id={name} name={name} value={form[name]} onChange={handleChange} placeholder={placeholder} className={`${s.input(!!errors[name])} ${s.textarea}`} />
    ) : (
      <input id={name} name={name} type={type} value={form[name]} onChange={handleChange} placeholder={placeholder} className={s.input(!!errors[name])} />
    )}
    {errors[name] && <p className={s.error}>{errors[name]}</p>}
  </div>
);

const Contact = () => {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validate(form);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    setLoading(true);
    try {
      // TODO: replace with contactService.send(form)
      await new Promise((resolve) => setTimeout(resolve, 700));
      toast.success("Message sent! We'll get back to you soon.");
      setForm((prev) => ({ ...prev, subject: "", message: "" }));
    } catch {
      toast.error("Could not send message. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={s.section}>
      <SectionHeading
        tag="Get in touch"
        title="Contact"
        highlight="Us"
        subtitle="Have a question about a property or your account? Send us a message and our team will respond shortly."
      />

      <div className={s.layout}>
        {/* Left: contact info */}
        <div className={s.infoCol}>
          {contactInfo.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className={s.infoCard}>
              <div className={s.infoIcon}>
                <Icon size={22} />
              </div>
              <div>
                <p className={s.infoLabel}>{label}</p>
                {href ? (
                  <a
                    href={href}
                    className={`${s.infoValue} hover:text-primary transition-colors`}
                  >
                    {value}
                  </a>
                ) : (
                  <p className={s.infoValue}>{value}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Right: form */}
        <div className={s.formCard}>
          <h3 className={s.formTitle}>Send us a message</h3>

          <form onSubmit={handleSubmit} className={s.form} noValidate>
            <div className={s.row}>
              <Field name="name" label="Full Name" placeholder="Your name" form={form} errors={errors} handleChange={handleChange} s={s} />
              <Field
                name="email"
                label="Email"
                type="email"
                placeholder="you@example.com"
                form={form}
                errors={errors}
                handleChange={handleChange}
                s={s}
              />
            </div>

            <Field name="subject" label="Subject" placeholder="How can we help?" form={form} errors={errors} handleChange={handleChange} s={s} />
            <Field
              name="message"
              label="Message"
              placeholder="Write your message..."
              multiline
              form={form}
              errors={errors}
              handleChange={handleChange}
              s={s}
            />

            <Button type="submit" size="lg" loading={loading} leftIcon={Send}>
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;