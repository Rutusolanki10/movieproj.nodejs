import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5001') + '/api/movies';

const AddMovie = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    rating: '',
    image: null,
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('rating', formData.rating);
    if (formData.image) data.append('image', formData.image);

    try {
      await axios.post(API_URL, data, { withCredentials: true });
      alert('Movie added successfully!');
      navigate('/');
    } catch (error) {
      alert(error.response?.data?.message || 'Error adding movie');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 font-sans">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-6xl font-black text-gray-900 tracking-tight mb-4">Share a Movie</h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Join the community</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8 bg-white p-12 rounded-[3.5rem] shadow-2xl border border-gray-100">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400">Title</label>
            <input type="text" className="w-full bg-gray-50 p-5 rounded-2xl border-none ring-1 ring-gray-200" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400">Description</label>
            <textarea className="w-full bg-gray-50 p-5 rounded-2xl h-32" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <input type="number" step="0.1" className="bg-gray-50 p-5 rounded-2xl" placeholder="Rating" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: e.target.value })} required />
            <input type="file" className="text-sm" onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })} />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-gray-900 text-white py-6 rounded-3xl font-black">
            {loading ? 'Publishing...' : 'Publish Movie'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddMovie;