import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ItemForm from '../components/ItemForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { itemService } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';

const EditItemPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadItem = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await itemService.getItemById(id);
      setItem(data.item);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load item for editing.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  const handleUpdate = async (formData) => {
    try {
      setSubmitting(true);
      const res = await itemService.updateItem(id, formData);
      toast.success(res.message || 'Item updated successfully!');
      navigate('/dashboard/my-items');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update item.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading item details..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadItem} />;
  if (!item) return null;

  return (
    <div className="rms-card p-4 p-md-5">
      <div className="mb-4">
        <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          Edit Item Listing
        </h2>
        <p className="text-muted small mb-0">
          Update pricing, photos, availability window, or description for <strong>{item.title}</strong>.
        </p>
      </div>

      <ItemForm
        initialValues={item}
        existingImagesInitial={item.images || []}
        isEdit
        submitting={submitting}
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
      />
    </div>
  );
};

export default EditItemPage;
