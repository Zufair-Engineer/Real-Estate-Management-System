const roles = [
  {
    value: "buyer",
    label: "Buyer",
    description: "Find and save properties",
  },
  {
    value: "agent",
    label: "Agent",
    description: "List and manage properties",
  },
];

const adminRole = {
  value: "admin",
  label: "Admin",
  description: "Manage listings and platform operations",
};

const AuthRoleSelector = ({ value, onChange, label, includeAdmin = false }) => (
  <fieldset className="space-y-2">
    <legend className="text-sm font-semibold text-[#111827]">{label}</legend>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {[...roles, ...(includeAdmin ? [adminRole] : [])].map((role) => (
        <label
          key={role.value}
          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 sm:p-4 transition-colors ${
            value === role.value
              ? "border-primary bg-primary/5"
              : "border-border bg-white hover:border-primary/50"
          }`}
        >
          <input
            type="radio"
            name="role"
            value={role.value}
            checked={value === role.value}
            onChange={onChange}
            className="mt-1 accent-primary"
          />
          <span>
            <span className="block text-sm font-semibold text-[#111827]">
              {role.label}
            </span>
            <span className="mt-1 block text-xs text-text-muted">
              {role.description}
            </span>
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default AuthRoleSelector;
