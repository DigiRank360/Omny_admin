import { useState, useEffect } from 'react';
import { Upload, X, Eye, EyeOff, Loader2, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { bannerImageUrl, errMsg } from '../utils/api';

const BANNER_SIZES = {
  desktop: { width: 1920, height: 400, aspect: '16/5', label: 'Desktop (1920x400)' },
  mobile: { width: 480, height: 600, aspect: '4/5', label: 'Mobile (480x600)' },
  tablet: { width: 1024, height: 500, aspect: '20.48/10', label: 'Tablet (1024x500)' },
};

export default function BannerManagement() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedType, setSelectedType] = useState('desktop');
  const [preview, setPreview] = useState(null);
  const [visibility, setVisibility] = useState({});

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/banners');
      setBanners(data);
      const vis = {};
      data.forEach(banner => {
        vis[banner._id] = banner.isActive;
      });
      setVisibility(vis);
    } catch (error) {
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select an image');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('type', selectedType);

      const { data } = await api.post('/banners', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setBanners([...banners, data]);
      setSelectedFile(null);
      setPreview(null);
      toast.success('Banner uploaded successfully!');
    } catch (error) {
      toast.error(errMsg(error));
    } finally {
      setUploading(false);
    }
  };

  const toggleVisibility = async (bannerId) => {
    try {
      const isActive = !visibility[bannerId];
      await api.patch(`/banners/${bannerId}`, { isActive });
      setVisibility({ ...visibility, [bannerId]: isActive });
      toast.success(`Banner ${isActive ? 'activated' : 'deactivated'}`);
    } catch (error) {
      toast.error(errMsg(error));
    }
  };

  const deleteBanner = async (bannerId) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;

    try {
      await api.delete(`/banners/${bannerId}`);
      setBanners(banners.filter(b => b._id !== bannerId));
      toast.success('Banner deleted successfully');
    } catch (error) {
      toast.error(errMsg(error));
    }
  };

  const groupedBanners = {
    desktop: banners.filter(b => b.type === 'desktop'),
    mobile: banners.filter(b => b.type === 'mobile'),
    tablet: banners.filter(b => b.type === 'tablet'),
  };

  return (
    <div className="space-y-8">
      {/* Upload Section */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-lg font-bold text-navy-950">Upload New Banner</h2>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload Area */}
          <div>
            <label className="block mb-3 text-sm font-semibold text-slate-700">
              Select Banner Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 hover:border-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
            >
              {Object.entries(BANNER_SIZES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>

            <div className="mb-4 p-4 bg-slate-50 rounded-md border-2 border-dashed border-slate-300">
              <label htmlFor="banner-upload" className="cursor-pointer">
                <div className="text-center py-8">
                  <Upload size={32} className="mx-auto mb-2 text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {BANNER_SIZES[selectedType].label}
                  </p>
                </div>
                <input
                  id="banner-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>

            {selectedFile && (
              <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreview(null);
                  }}
                  className="p-1 hover:bg-blue-100 rounded"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Preview */}
          <div>
            <label className="block mb-3 text-sm font-semibold text-slate-700">
              Preview
            </label>
            {preview ? (
              <div className="mb-4 rounded-lg border-2 border-slate-200 overflow-hidden bg-slate-100">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-auto object-cover"
                  style={{ aspectRatio: BANNER_SIZES[selectedType].aspect }}
                />
              </div>
            ) : (
              <div
                className="mb-4 rounded-lg border-2 border-slate-200 bg-slate-100 flex items-center justify-center"
                style={{ aspectRatio: BANNER_SIZES[selectedType].aspect }}
              >
                <p className="text-sm text-slate-500">Preview will appear here</p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="w-full px-4 py-2 bg-brand text-white rounded-md font-semibold hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Upload Banner
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Banners by Type */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 size={32} className="animate-spin mx-auto text-brand mb-3" />
          <p className="text-slate-600">Loading banners...</p>
        </div>
      ) : (
        Object.entries(BANNER_SIZES).map(([type, config]) => (
          <div key={type} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-950">{config.label}</h3>
                <p className="text-sm text-slate-600 mt-1">Recommended size: {config.width}x{config.height}px</p>
              </div>
              <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">
                {groupedBanners[type].length} banner(s)
              </span>
            </div>

            {groupedBanners[type].length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {groupedBanners[type].map((banner) => (
                  <div
                    key={banner._id}
                    className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50 hover:shadow-md transition"
                  >
                    <div
                      className="relative bg-slate-100 overflow-hidden group"
                      style={{ aspectRatio: config.aspect }}
                    >
                      <img
                        src={bannerImageUrl(banner.imageUrl)}
                        alt="Banner"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                        <button
                          onClick={() => window.open(bannerImageUrl(banner.imageUrl), '_blank')}
                          className="p-2 bg-white rounded-full text-slate-900 hover:bg-slate-100"
                          title="View full size"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-700 truncate">
                            {banner.filename || 'Banner'}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Uploaded {new Date(banner.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-1 rounded text-xs font-semibold ${
                            visibility[banner._id]
                              ? 'bg-green-50 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {visibility[banner._id] ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleVisibility(banner._id)}
                          className="flex-1 px-2 py-2 rounded-md border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition flex items-center justify-center gap-1"
                        >
                          {visibility[banner._id] ? (
                            <>
                              <EyeOff size={14} /> Hide
                            </>
                          ) : (
                            <>
                              <Eye size={14} /> Show
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => deleteBanner(banner._id)}
                          className="flex-1 px-2 py-2 rounded-md bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition"
                        >
                          <X size={14} className="inline mr-1" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center border-2 border-dashed border-slate-200 rounded-lg">
                <p className="text-sm text-slate-600">No banners uploaded yet for this size</p>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
