import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import ItemForm from '../components/ItemForm';
import { itemService } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const AddItemPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (formData) => {
    try {
      setSubmitting(true);
      const res = await itemService.createItem(formData);
      toast.success(res.message || 'Item listed successfully!');
      navigate('/dashboard/my-items');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to create item listing.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rms-card p-4 p-md-5">
      <div className="mb-4">
        <h2 className="fw-bold mb-1" style={{ color: '#1D3557' }}>
          List a New Item for Rent
        </h2>
        <p className="text-muted small mb-0">
          Provide accurate details, pricing, and clear photos to attract renters near you.
        </p>
      </div>

      <ItemForm
        initialValues={{
          city: user?.city || '',
          location: user?.address || '',
          ownerContact: user?.phone || '',
        }}
        submitting={submitting}
        onSubmit={handleCreate}
        submitLabel="Publish Item Listing"
      />
    </div>
  );
};

export default AddItemPage;
