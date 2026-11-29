const getClientUrl = () => {
    const defaultClientUrl = process.env.NODE_ENV === "production"
        ? "https://real-estate-management-system-flame-ten.vercel.app"
        : "http://localhost:5173";

    return (process.env.CLIENT_URL || defaultClientUrl).replace(/\/+$/, "");
};

export default getClientUrl;
