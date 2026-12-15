import { useState } from 'react';
import { FiImage, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { CATEGORIES, ITEM_CONDITIONS, ITEM_STATUSES } from '../utils/constants';
import { getTodayInputDate, toInputDate } from '../utils/dateUtils';
import { getImageUrl } from '../utils/formatters';

const ItemForm = ({
  initialValues = {},
  existingImagesInitial = [],
  isEdit = false,
  submitting = false,
  onSubmit,
  submitLabel = 'Save Item',
}) => {
  const today = getTodayInputDate();
  const defaultUntil = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    category: initialValues.category || CATEGORIES[0],
    condition: initialValues.condition || 'Good',
    pricePerDay: initialValues.pricePerDay || '',
    securityDeposit: initialValues.securityDeposit ?? 0,
    city: initialValues.city || '',
    location: initialValues.location || '',
    ownerContact: initialValues.ownerContact || '',
    availableFrom: toInputDate(initialValues.availableFrom) || today,
    availableUntil: toInputDate(initialValues.availableUntil) || defaultUntil,
    status: initialValues.status || 'Available',
  });

  const [existingImages, setExistingImages] = useState(existingImagesInitial);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const totalCount = existingImages.length + newFiles.length + selected.length;
    if (totalCount > 5) {
      setError('You can upload a maximum of 5 images per item.');
      return;
    }

    setError('');
    const nextFiles = [...newFiles, ...selected];
    const nextPreviews = [
      ...previews,
      ...selected.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    ];
    setNewFiles(nextFiles);
    setPreviews(nextPreviews);
  };

  const removeExistingImage = (imgPath) => {
    setExistingImages((prev) => prev.filter((img) => img !== imgPath));
  };

  const removeNewFile = (idx) => {
    URL.revokeObjectURL(previews[idx]?.url);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (form.availableUntil < form.availableFrom) {
      setError('Available until date must be on or after Available from date.');
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => {
      formData.append(key, val);
    });

    if (isEdit) {
      formData.append('existingImages', JSON.stringify(existingImages));
    }

    newFiles.forEach((file) => {
      formData.append('images', file);
    });

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-danger small py-2">{error}</div>}

      <div className="row g-3">
        <div className="col-md-8">
          <label className="form-label fw-semibold small">Item Name *</label>
          <input
            type="text"
            name="title"
            className="form-control"
            placeholder="e.g. Sony Alpha A7 III Mirrorless Camera"
            value={form.title}
            onChange={handleChange}
            required
            minLength={2}
            maxLength={120}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Category *</label>
          <select
            name="category"
            className="form-select"
            value={form.category}
            onChange={handleChange}
            required
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12">
          <label className="form-label fw-semibold small">Description *</label>
          <textarea
            name="description"
            className="form-control"
            rows={4}
            placeholder="Describe item specifications, included accessories, pickup notes, and usage tips..."
            value={form.description}
            onChange={handleChange}
            required
            minLength={10}
            maxLength={2000}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Item Condition *</label>
          <select
            name="condition"
            className="form-select"
            value={form.condition}
            onChange={handleChange}
            required
          >
            {ITEM_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Rental Price Per Day (₹) *</label>
          <input
            type="number"
            name="pricePerDay"
            className="form-control"
            min="1"
            step="1"
            placeholder="e.g. 250"
            value={form.pricePerDay}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Security Deposit (₹, optional)</label>
          <input
            type="number"
            name="securityDeposit"
            className="form-control"
            min="0"
            step="1"
            placeholder="e.g. 500"
            value={form.securityDeposit}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">City *</label>
          <input
            type="text"
            name="city"
            className="form-control"
            placeholder="e.g. Bengaluru"
            value={form.city}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-8">
          <label className="form-label fw-semibold small">Full Location / Pickup Area *</label>
          <input
            type="text"
            name="location"
            className="form-control"
            placeholder="e.g. 12th Main, Indiranagar"
            value={form.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Available From *</label>
          <input
            type="date"
            name="availableFrom"
            className="form-control"
            value={form.availableFrom}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Available Until *</label>
          <input
            type="date"
            name="availableUntil"
            className="form-control"
            min={form.availableFrom}
            value={form.availableUntil}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="form-label fw-semibold small">Availability Status *</label>
          <select
            name="status"
            className="form-select"
            value={form.status}
            onChange={handleChange}
          >
            {ITEM_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12">
          <label className="form-label fw-semibold small">
            Owner Contact Information (shared only after request acceptance)
          </label>
          <input
            type="text"
            name="ownerContact"
            className="form-control"
            placeholder="Phone or preferred contact instructions (defaults to your profile phone)"
            value={form.ownerContact}
            onChange={handleChange}
          />
        </div>

        {/* Image Upload */}
        <div className="col-12">
          <label className="form-label fw-semibold small">
            Item Images (JPG, JPEG, PNG, WEBP — max 5 images, 5MB each)
          </label>
          <div className="border rounded-4 p-4 text-center bg-light">
            <FiUploadCloud size={30} className="mb-2" style={{ color: '#1D3557' }} />
            <div className="small text-muted mb-2">
              Select up to {5 - existingImages.length - newFiles.length} more image(s)
            </div>
            <input
              type="file"
              className="form-control"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileChange}
              disabled={existingImages.length + newFiles.length >= 5}
            />
          </div>

          {(existingImages.length > 0 || previews.length > 0) && (
            <div className="row g-3 mt-2">
              {existingImages.map((imgPath) => (
                <div className="col-6 col-sm-4 col-md-3" key={imgPath}>
                  <div className="position-relative border rounded-3 overflow-hidden bg-white">
                    <img
                      src={getImageUrl(imgPath)}
                      alt="Existing item"
                      className="w-100 object-fit-cover"
                      style={{ height: 110 }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 p-1 rounded-2"
                      onClick={() => removeExistingImage(imgPath)}
                      title="Remove image"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {previews.map((prev, idx) => (
                <div className="col-6 col-sm-4 col-md-3" key={prev.url}>
                  <div className="position-relative border rounded-3 overflow-hidden bg-white">
                    <img
                      src={prev.url}
                      alt={prev.name}
                      className="w-100 object-fit-cover"
                      style={{ height: 110 }}
                    />
                    <span className="badge bg-dark position-absolute bottom-0 start-0 m-1 d-inline-flex align-items-center gap-1">
                      <FiImage size={10} /> New
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1 p-1 rounded-2"
                      onClick={() => removeNewFile(idx)}
                      title="Remove image"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-12 mt-4">
          <button
            type="submit"
            className="btn btn-rms-primary px-4 py-2 fw-semibold"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ItemForm;
