import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/authContext";

import GuestRoute from "./routes/GuestRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./components/layout/MainLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Home from "./pages/Home/Home";
import Properties from "./pages/Properties/Properties";
import PropertyDetails from "./pages/Properties/PropertyDetails";
import Wishlist from "./pages/wishlist/Wishlist";
import Contact from "./pages/contact/Contact";
import NotFound from "./pages/NotFound";
import AddProperty from "./pages/Properties/AddProperty";
import PurchaseResult from "./pages/purchase/PurchaseResult";
import MyPurchases from "./pages/purchase/MyPurchases";
import Unauthorized from "./pages/Unauthorized";
import { WishlistProvider } from "./context/wishlistContext";
import AgentApprovals from "./pages/admin/AgentApprovals";
import EditProfile from "./pages/profile/EditProfile";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WishlistProvider>
        <Toaster position="top-right" />

        <Routes>
          {/* Guest Routes (full-page auth screens, no navbar/footer) */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Pages with Navbar + Footer */}
          <Route element={<MainLayout />}>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/property/:id" element={<PropertyDetails />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Protected */}
            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<EditProfile />} />
              {/* <Route path="/wishlist" element={<Wishlist />} /> */}
              {/* <Route path="/chat-messages" element={<Chat />} /> */}
              {/* <Route path="/contact" element={<Contact />} /> */}
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/contact" element={<Contact />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["agent", "admin"]} />}>
              <Route path="/properties/new" element={<AddProperty />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin/agents" element={<AgentApprovals />} />
            </Route>
            <Route element={<ProtectedRoute allowedRoles={["buyer"]} />}>
              <Route path="/purchases" element={<MyPurchases />} />
              <Route path="/purchase/result" element={<PurchaseResult />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;