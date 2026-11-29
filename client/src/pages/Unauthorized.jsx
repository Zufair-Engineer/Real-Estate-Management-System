import { Link } from "react-router-dom";

const Unauthorized = () => (
  <main className="container flex min-h-[60vh] flex-col items-center justify-center py-12 text-center">
    <h1 className="text-3xl font-extrabold text-text-main">Access restricted</h1>
    <p className="mt-3 text-text-muted">
      This page is not available for your account role.
    </p>
    <Link to="/" className="btn btn-primary mt-6">Back to home</Link>
  </main>
);

export default Unauthorized;
