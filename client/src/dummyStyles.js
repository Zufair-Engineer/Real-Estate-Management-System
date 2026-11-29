export const buttonStyles = {
  base: "btn disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none",
  variants: {
    primary: "btn-primary",
    outline: "btn-outline",
    secondary: "bg-primary-light text-primary hover:bg-primary/20",
    ghost: "bg-transparent text-text-main hover:bg-bg-alt",
    danger: "bg-danger text-white hover:bg-danger/90",
  },
  sizes: {
    sm: "px-4 py-2 text-sm",
    md: "",
    lg: "px-8 py-4 text-base",
  },
  fullWidth: "w-full",
  spinner: "animate-spin",
};

export const badgeStyles = {
  base: "badge inline-flex items-center gap-1",
  variants: {
    primary: "bg-primary-light text-primary",
    sale: "badge-sale",
    rent: "badge-rent",
    new: "bg-white/90 text-text-main backdrop-blur",
    verified: "bg-primary text-white",
    success: "bg-success text-white",
    sold: "bg-text-muted text-white",
    danger: "bg-danger text-white",
  },
  icon: "shrink-0",
};

export const loaderStyles = {
  fullPage: "loader-full-page",
  container: "loader-container",
  inline: "flex justify-center items-center py-4",
  spinner: "loader",
  text: "mt-3 text-sm text-text-muted",
  wrapper: "flex flex-col items-center",
};

export const sectionHeadingStyles = {
  wrapper: (align) =>
    `mb-8 sm:mb-10 lg:mb-12 flex flex-col gap-3 sm:gap-4 ${
      align === "center" ? "items-center text-center mx-auto" : "items-start text-left"
    }`,
  tag: "badge bg-primary-light text-primary text-[0.7rem] font-bold uppercase tracking-[0.05em]",
  title: "text-[1.9rem] sm:text-[2.3rem] lg:text-[3rem] font-extrabold text-text-main leading-tight",
  highlight: "text-primary",
  subtitle: "text-sm sm:text-base lg:text-lg text-text-muted max-w-[640px] leading-relaxed",
};

export const scrollToTopStyles = {
  button: (visible) =>
    `fixed bottom-8 right-8 z-[900] w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center cursor-pointer border-none shadow-card transition-all duration-300 hover:bg-primary-dark hover:-translate-y-1 max-sm:bottom-5 max-sm:right-5 ${
      visible ? "opacity-100 visible translate-y-0" : "opacity-0 invisible translate-y-4"
    }`,
};

export const navLinksStyles = {
  active: "text-primary bg-primary/10",
  inactive: "",
};

export const userMenuStyles = {
  wrapper: "flex items-center gap-5",
  avatar: "w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold uppercase border-2 border-primary-light shrink-0",
  logoutButton: "hidden lg:inline-flex",
};

export const footerStyles = {
  footer: "bg-white border-t border-border mt-16 sm:mt-20 lg:mt-24",
  container: "container py-12 sm:py-14 lg:py-16",
  grid: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1.4fr] gap-8 xl:gap-12",
  brandText: "text-text-muted text-[0.9rem] leading-relaxed mt-4 mb-6 max-w-[320px]",
  socials: "flex items-center gap-3",
  socialLink: "w-9 h-9 rounded-full flex items-center justify-center text-text-muted",
  heading: "text-[1rem] font-extrabold text-text-main mb-5",
  linkList: "flex flex-col gap-4",
  link: "text-text-muted text-[0.9rem] hover:text-primary hover:underline transition-colors duration-200",
  contactItem: "flex items-center gap-3 text-text-muted text-[0.9rem]",
  contactIcon: "text-primary shrink-0",
  newsText: "text-text-muted text-[0.85rem] leading-relaxed mb-4",
  form: "flex items-center gap-2 bg-bg-alt border border-border rounded-xl p-1.5",
  input: "flex-1 min-w-0 bg-transparent border-none outline-none px-3 text-[0.875rem] text-text-main placeholder:text-text-muted",
  bottom: "flex flex-col md:flex-row justify-between items-center gap-4 border-t border-border mt-12 pt-8 text-[0.8rem] text-text-muted",
  legal: "flex items-center gap-6 flex-wrap justify-center",
  designed: "text-center text-[0.8rem] text-text-muted mt-6",
  designedLink: "text-primary font-semibold",
};

export const mainLayoutStyles = {
  wrapper: "min-h-screen flex flex-col bg-white",
  main: "flex-1 pt-20 lg:pt-24 fade-in",
};

export const heroStyles = {
  section: "container py-8 sm:py-10 lg:py-16",
  grid: "grid grid-cols-1 xl:grid-cols-[1.08fr_.92fr] gap-10 xl:gap-16 items-center",
  content: "flex flex-col items-start min-w-0",
  tag: "badge bg-primary-light text-primary text-[0.7rem] font-bold uppercase tracking-[0.05em] mb-6",
  title: "max-w-[700px] text-[2.4rem] sm:text-[3rem] lg:text-[3.25rem] xl:text-[3.5rem] font-extrabold text-text-main leading-[1.1] mb-5 sm:mb-6",
  highlight: "text-primary",
  description: "text-text-muted text-base sm:text-lg leading-relaxed max-w-[520px] mb-7 sm:mb-10",
  imageWrapper: "relative w-full",
  image: "w-full h-[260px] sm:h-[360px] lg:h-[420px] xl:h-[500px] object-cover rounded-[2rem] sm:rounded-[2.5rem] shadow-card",
  floatCard: "glass absolute bottom-6 left-6 right-6 sm:right-auto sm:max-w-[340px] rounded-2xl p-4 flex items-center gap-4 shadow-card",
  floatIcon: "w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0",
  floatBody: "flex-1 min-w-0",
  floatTitle: "font-bold text-text-main text-sm",
  floatText: "text-xs text-text-muted leading-snug",
};

export const searchBarStyles = {
  form: "bg-white rounded-3xl shadow-card border border-border p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 w-full max-w-[640px] mb-8 sm:mb-12",
  field: "flex items-center gap-3 flex-1 min-w-0 px-4 py-2",
  divider: "hidden sm:block w-px h-10 bg-border",
  icon: "text-primary shrink-0",
  fieldBody: "flex flex-col flex-1 min-w-0",
  label: "text-[0.65rem] font-extrabold uppercase tracking-[0.05em] text-text-main",
  input: "w-full bg-transparent border-none outline-none text-[0.95rem] text-text-main placeholder:text-text-muted",
  select: "w-full bg-transparent border-none outline-none text-[0.95rem] font-semibold text-text-main cursor-pointer",
};

export const statsBarStyles = {
  wrapper: "flex items-center gap-4 sm:gap-8 lg:gap-10 flex-wrap",
  item: "flex flex-col",
  value: "text-[1.75rem] sm:text-[2rem] font-extrabold text-text-main leading-none",
  label: "text-[0.65rem] font-extrabold uppercase tracking-[0.05em] text-text-main mt-2",
  divider: "hidden sm:block w-px h-12 bg-text-main/60",
};

export const categoryStyles = {
  section: "container py-12 sm:py-16 lg:py-20",
  grid: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6",
  card: "card-premium group flex flex-col items-center text-center p-6 sm:p-8 hover:border-primary/40",
  iconWrapper: "w-16 h-16 rounded-2xl bg-primary-light text-primary flex items-center justify-center mb-5 transition-all duration-300 group-hover:bg-primary group-hover:text-white",
  title: "text-[1.1rem] font-bold text-text-main mb-1",
  count: "text-[0.85rem] text-text-muted",
};

export const whyChooseUsStyles = {
  section: "container py-12 sm:py-16 lg:py-24",
  grid: "grid grid-cols-1 xl:grid-cols-2 gap-10 xl:gap-16 items-center",
  cardsGrid: "grid grid-cols-1 sm:grid-cols-2 gap-6",
  content: "flex flex-col items-start",
  title: "text-[2.25rem] md:text-[3rem] font-extrabold text-text-main leading-tight mb-6",
  highlight: "text-primary",
  description: "text-text-muted text-base md:text-lg leading-relaxed mb-8",
  list: "flex flex-col gap-4 mb-8",
  listItem: "flex items-center gap-3 text-[0.95rem] font-semibold text-text-main",
  listIcon: "text-primary shrink-0",
  link: "inline-flex items-center gap-2 text-primary font-bold border-b-2 border-primary pb-0.5 hover:text-primary-dark hover:border-primary-dark transition-colors duration-200",
};

export const featureCardStyles = {
  card: "card-premium group p-8 hover:border-primary/40",
  iconWrapper: "w-14 h-14 rounded-2xl bg-primary-light text-primary flex items-center justify-center mb-6 transition-all duration-300 group-hover:bg-primary group-hover:text-white",
  title: "text-[1.1rem] font-extrabold text-text-main mb-2",
  text: "text-[0.875rem] text-text-muted leading-relaxed",
};

export const howItWorksStyles = {
  section: "container py-12 sm:py-16 lg:py-24 scroll-mt-24",
  grid: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-10 mt-8",
};

export const stepCardStyles = {
  card: "group relative flex flex-col items-center text-center px-6 sm:px-8 pt-10 pb-8 sm:pb-10 rounded-3xl bg-white border border-transparent transition-all duration-300 hover:border-border hover:shadow-card hover:-translate-y-2 sm:last:col-span-2 xl:last:col-span-1",
  number: "absolute -top-6 left-1/2 -translate-x-1/2 w-[70px] h-[70px] rounded-2xl bg-primary text-white flex items-center justify-center text-[1.25rem] font-extrabold shadow-lg shadow-primary/30",
  iconWrapper: "w-[86px] h-[86px] rounded-full bg-primary-light text-primary flex items-center justify-center mt-10 mb-6 transition-all duration-300 group-hover:bg-primary group-hover:text-white",
  title: "text-[1.25rem] font-extrabold text-text-main mb-3",
  text: "text-[0.9rem] text-text-muted leading-relaxed max-w-[320px]",
};

export const featuredStyles = {
  section: "container py-12 sm:py-16 lg:py-24",
  grid: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 lg:gap-8",
  footer: "flex justify-center mt-10 sm:mt-14",
};

export const propertiesPageStyles = {
  section: "container py-6 sm:py-8 lg:py-12",
  layout: "grid grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)] gap-5 sm:gap-8 items-start",
  content: "min-w-0",
};

export const propertyGridStyles = {
  grid: (view) =>
    view === "list"
      ? "grid grid-cols-1 gap-4 sm:gap-6"
      : "grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-6",
  emptyCard: "card-premium py-16 sm:py-24 px-5 sm:px-8 text-center flex flex-col items-center hover:translate-y-0 hover:shadow-none",
  emptyIcon: "text-text-muted opacity-40 mb-4",
  emptyTitle: "text-[1.25rem] font-extrabold text-text-main mb-2",
  emptyText: "text-text-muted mb-6",
};

export const filterSidebarStyles = {
  aside: "bg-white rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 xl:sticky xl:top-28 h-fit",
  header: "flex items-center justify-between mb-6",
  titleWrap: "flex items-center gap-2 text-text-main font-extrabold text-[1.1rem]",
  titleIcon: "text-primary",
  resetBtn: "text-primary text-[0.8rem] font-bold cursor-pointer bg-transparent border-none hover:text-primary-dark",
  mobileToggle: "lg:hidden text-text-muted cursor-pointer bg-transparent border-none",
  body: (open) => `${open ? "block" : "hidden"} lg:block`,
  group: "mb-7",
  groupHeader: "flex items-center justify-between mb-3",
  label: "text-[0.9rem] font-extrabold text-text-main",
  priceValue: "text-[0.8rem] font-bold text-primary",
  searchWrap: "relative",
  searchIcon: "absolute left-3 top-1/2 -translate-y-1/2 text-text-muted",
  input: "w-full pl-9 pr-3 py-2.5 rounded-xl border border-border bg-white text-[0.85rem] text-text-main outline-none focus:border-primary placeholder:text-text-muted",
  range: "w-full accent-primary cursor-pointer",
  rangeLabels: "flex justify-between text-[0.65rem] text-text-muted mt-1",
  checkList: "flex flex-col gap-3",
  checkItem: "flex items-center gap-3 text-[0.85rem] text-text-muted cursor-pointer hover:text-text-main",
  checkbox: "w-4 h-4 accent-primary cursor-pointer",
  bhkGrid: "grid grid-cols-4 gap-2",
  bhkBtn: (active) =>
    `py-2 rounded-lg border text-[0.8rem] font-semibold cursor-pointer transition-all duration-200 ${
      active
        ? "bg-primary text-white border-primary"
        : "bg-white text-text-main border-border hover:border-primary hover:text-primary"
    }`,
  bhkWide: "col-span-4",
};

export const sortBarStyles = {
  bar: "bg-white rounded-2xl sm:rounded-3xl border border-border px-4 sm:px-6 py-4 mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4",
  count: "text-[0.9rem] text-text-muted",
  countValue: "font-extrabold text-text-main",
  controls: "flex items-center gap-2 sm:gap-4",
  toggleGroup: "flex items-center bg-bg-alt rounded-xl p-1 gap-1",
  toggleBtn: (active) =>
    `w-9 h-9 rounded-lg flex items-center justify-center border-none cursor-pointer transition-all duration-200 ${
      active
        ? "bg-primary-light text-primary"
        : "bg-transparent text-text-muted hover:text-text-main"
    }`,
  sortWrap: "flex min-w-0 items-center gap-2",
  sortLabel: "text-[0.85rem] text-text-muted",
  select: "w-32 sm:w-auto min-w-0 px-2 sm:px-4 py-2.5 rounded-xl border border-border bg-white text-[0.8rem] sm:text-[0.85rem] font-semibold text-text-main outline-none cursor-pointer focus:border-primary",
};

export const propertyStatsStyles = {
  grid: "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4",
  item: "flex flex-col items-center text-center gap-1 p-3 sm:p-5 rounded-2xl bg-bg-alt border border-border",
  icon: "text-primary mb-1",
  value: "font-extrabold text-text-main text-[0.95rem] capitalize",
  label: "text-[0.6rem] font-bold uppercase tracking-[0.05em] text-text-muted",
};

export const amenitiesListStyles = {
  wrapper: "mt-8 sm:mt-10",
  title: "text-[1.25rem] font-extrabold text-text-main mb-5",
  grid: "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-x-4 sm:gap-x-6 gap-y-3 sm:gap-y-4",
  item: "flex items-center gap-2 text-[0.9rem] text-text-main",
  icon: "text-primary shrink-0",
};

export const propertyDetailsTableStyles = {
  card: "bg-white rounded-3xl border border-border p-6 md:p-8 mt-10",
  title: "text-[1.25rem] font-extrabold text-text-main pb-4 mb-2 border-b border-border",
  grid: "grid grid-cols-1 md:grid-cols-2 md:gap-x-12",
  row: "flex items-center justify-between py-4 border-b border-border last:border-b-0 md:[&:nth-last-child(2)]:border-b-0",
  label: "text-[0.85rem] text-text-muted",
  value: "text-[0.9rem] font-bold text-text-main capitalize text-right",
};

export const sellerCardStyles = {
  card: "bg-white rounded-3xl border border-border p-6 shadow-card",
  top: "flex items-center gap-4 mb-5",
  avatar: "w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-[1.1rem] font-bold uppercase shrink-0",
  name: "font-extrabold text-text-main text-[1.05rem]",
  verified: "flex items-center gap-1 text-[0.75rem] font-semibold text-primary mt-0.5",
};

export const inquiryFormStyles = {
  wrapper: "mt-6",
  title: "text-[1.1rem] font-extrabold text-text-main mb-4",
  box: "bg-bg-alt rounded-2xl border border-border p-5 flex flex-col gap-4",
  hint: "text-center text-[0.8rem] text-text-muted",
  textarea: "w-full min-h-[120px] p-4 rounded-xl border border-border bg-white text-[0.9rem] text-text-main outline-none resize-y focus:border-primary placeholder:text-text-muted",
  error: "text-[0.75rem] text-danger font-semibold -mt-2",
};

export const wishlistButtonStyles = {
  button: (active) =>
    `w-11 h-11 rounded-full flex items-center justify-center cursor-pointer border border-border shadow-sm transition-all duration-200 hover:scale-110 ${
      active
        ? "bg-white text-danger border-danger/30"
        : "bg-white text-text-muted hover:text-danger"
    }`,
};

export const propertyDetailStyles = {
  section: "container py-8 lg:py-12",
  back: "inline-flex items-center gap-2 text-[0.85rem] font-semibold text-text-muted hover:text-primary transition-colors duration-200 mb-6",
  layout: "grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-10 items-start",
  main: "min-w-0",
  imageWrap: "relative rounded-3xl overflow-hidden mb-8",
  image: "w-full h-[260px] sm:h-[380px] lg:h-[460px] object-cover",
  imageBadges: "absolute top-4 left-4 flex gap-2",
  headRow: "flex items-start justify-between gap-4 mb-6",
  title: "text-[1.75rem] md:text-[2.25rem] font-extrabold text-text-main leading-tight mb-2",
  location: "flex items-center gap-2 text-text-muted text-[0.95rem]",
  locationIcon: "text-primary shrink-0",
  sectionTitle: "text-[1.25rem] font-extrabold text-text-main mb-3",
  description: "text-text-muted leading-relaxed",
  descriptionWrap: "mt-10",
  aside: "flex flex-col gap-6 lg:sticky lg:top-28",
  priceCard: "bg-primary text-white rounded-3xl p-6 shadow-card",
  priceLabel: "text-[0.75rem] font-bold uppercase tracking-[0.05em] opacity-80 mb-1",
  price: "text-[2rem] font-extrabold leading-tight",
  statusPill: "inline-block mt-3 px-3 py-1 rounded-full bg-white/20 text-[0.8rem] font-semibold",
  contactCard: "bg-white rounded-3xl border border-border p-6 shadow-card",
  notFound: "container py-24 flex flex-col items-center text-center",
  notFoundIcon: "text-text-muted opacity-40 mb-4",
  notFoundTitle: "text-[1.5rem] font-extrabold text-text-main mb-2",
  notFoundText: "text-text-muted mb-6",
};

export const wishlistPageStyles = {
  section: "container py-6 sm:py-8 lg:py-12",
  header: "flex flex-wrap items-start justify-between gap-4 mb-6 sm:mb-10",
  title: "text-[1.75rem] sm:text-[2rem] font-extrabold text-text-main mb-1",
  subtitle: "text-text-muted",
  empty: "card-premium py-16 sm:py-24 px-5 sm:px-8 text-center flex flex-col items-center hover:translate-y-0 hover:shadow-none",
  emptyIcon: "text-primary opacity-40 mb-4",
  emptyTitle: "text-[1.25rem] font-extrabold text-text-main mb-2",
  emptyText: "text-text-muted mb-6 max-w-[380px]",
};

export const contactPageStyles = {
  section: "container py-6 sm:py-8 lg:py-12",
  layout: "grid grid-cols-1 xl:grid-cols-[1fr_1.4fr] gap-6 sm:gap-8 xl:gap-12 items-start",
  infoCol: "flex flex-col gap-4",
  infoCard: "flex items-center gap-3 sm:gap-4 bg-white rounded-2xl border border-border p-4 sm:p-5 transition-all duration-300 hover:border-primary/40 hover:shadow-card",
  infoIcon: "w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0",
  infoLabel: "text-[0.7rem] font-bold uppercase tracking-[0.05em] text-text-muted",
  infoValue: "text-[0.95rem] font-bold text-text-main break-words",
  formCard: "bg-white rounded-2xl sm:rounded-3xl border border-border p-5 sm:p-6 md:p-10 shadow-card",
  formTitle: "text-[1.35rem] font-extrabold text-text-main mb-6",
  form: "flex flex-col gap-5",
  row: "grid grid-cols-1 md:grid-cols-2 gap-5",
  field: "flex flex-col gap-2",
  label: "text-[0.85rem] font-bold text-text-main",
  input: (hasError) =>
    `w-full px-4 py-3 rounded-xl border bg-white text-[0.9rem] text-text-main outline-none placeholder:text-text-muted focus:border-primary ${
      hasError ? "border-danger" : "border-border"
    }`,
  textarea: "min-h-[160px] resize-y",
  error: "text-[0.75rem] font-semibold text-danger",
};

export const notFoundStyles = {
  section: "container min-h-[60vh] py-16 sm:py-24 flex flex-col items-center justify-center text-center",
  code: "text-[5rem] sm:text-[8rem] font-extrabold leading-none text-gradient",
  title: "text-[1.5rem] sm:text-[1.75rem] font-extrabold text-text-main mt-4 mb-2",
  text: "text-text-muted max-w-[420px] mb-8",
  actions: "flex flex-wrap items-center justify-center gap-4",
};