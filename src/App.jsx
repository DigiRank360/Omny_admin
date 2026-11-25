import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dealers from './pages/Dealers';
import ProductCatalog from './pages/ProductCatalog';
import Vendors from './pages/Vendors';
import VendorRegistration from './pages/VendorRegistration';
import SalesRequests from './pages/SalesRequests';
import ProductEnquiries from './pages/ProductEnquiries';
import BannerManagement from './pages/BannerManagement';
import AdminLayout from './components/AdminLayout';
const Private = ({ children }) => (useAuth().token ? children : <Navigate to="/login" replace />);
export default function App() {
  return (<Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<Private><AdminLayout><Dealers /></AdminLayout></Private>} />
    <Route path="/products" element={<Private><AdminLayout><ProductCatalog initialView="products" /></AdminLayout></Private>} />
    <Route path="/categories" element={<Private><AdminLayout><ProductCatalog initialView="categories" /></AdminLayout></Private>} />
    <Route path="/catalog" element={<Navigate to="/products" replace />} />
    <Route path="/vendors" element={<Private><AdminLayout><Vendors /></AdminLayout></Private>} />
    <Route path="/vendor-registration" element={<Private><AdminLayout><VendorRegistration /></AdminLayout></Private>} />
    <Route path="/sales-requests" element={<Private><AdminLayout><SalesRequests /></AdminLayout></Private>} />
    <Route path="/product-enquiries" element={<Private><AdminLayout><ProductEnquiries /></AdminLayout></Private>} />
    <Route path="/banners" element={<Private><AdminLayout><BannerManagement /></AdminLayout></Private>} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes>);
}
