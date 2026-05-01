import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageMovies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    rating: '',
    image: null,
  });

  const fetchMovies = async () => {
    try {
      const { data } = await axios.get('/api/movies');
      setMovies(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleEdit = (movie) => {
    setEditingMovie(movie);
    setFormData({ ...movie, image: null });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await axios.delete(`/api/movies/${id}`, { withCredentials: true });
        fetchMovies();
      } catch (error) {
        alert('Failed to delete movie');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('rating', formData.rating);
    if (formData.image) data.append('image', formData.image);

    try {
      if (editingMovie) {
        await axios.put(`/api/movies/${editingMovie._id}`, data, { withCredentials: true });
      } else {
        await axios.post('/api/movies', data, { withCredentials: true });
      }
      setShowModal(false);
      setEditingMovie(null);
      setFormData({ title: '', description: '', rating: '', image: null });
      fetchMovies();
    } catch (error) {
      alert('Error saving movie');
    }
  };

  const filteredMovies = movies.filter(movie => 
    movie.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: movies.length,
    avgRating: movies.length > 0 
      ? (movies.reduce((acc, m) => acc + Number(m.rating), 0) / movies.length).toFixed(1) 
      : 0
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <div>
            <h1 className="text-6xl font-black text-gray-900 tracking-tighter">Movie Hub</h1>
            <p className="text-gray-400 mt-2 font-bold uppercase tracking-[0.3em] text-xs">Community Dashboard</p>
          </div>
          <button 
            onClick={() => { setEditingMovie(null); setShowModal(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-3xl font-black shadow-2xl shadow-indigo-200 transform transition active:scale-95 flex items-center justify-center gap-3 group"
          >
            <span className="text-2xl transition-transform group-hover:rotate-90 inline-block">+</span> 
            Add New Movie
          </button>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Total Titles</p>
            <h3 className="text-4xl font-black text-gray-900 mt-2">{stats.total}</h3>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Avg Rating</p>
            <h3 className="text-4xl font-black text-indigo-600 mt-2">{stats.avgRating}<span className="text-xl text-gray-300 ml-1">/10</span></h3>
          </div>
          <div className="md:col-span-2 relative">
            <input 
              type="text"
              placeholder="Search by title..."
              className="w-full h-full bg-white p-8 pl-16 rounded-[2.5rem] shadow-sm border border-gray-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-gray-700 placeholder-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-8 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
          </div>
        </div>

        {/* Content Table */}
        <div className="bg-white shadow-2xl shadow-gray-200/40 rounded-[3rem] overflow-hidden border border-gray-100">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="px-10 py-8 bg-gray-50/30 text-left text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Movie Content</th>
                <th className="px-10 py-8 bg-gray-50/30 text-left text-xs font-black text-gray-400 uppercase tracking-[0.2em]">User Rating</th>
                <th className="px-10 py-8 bg-gray-50/30 text-center text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredMovies.length === 0 && !loading && (
                <tr>
                  <td colSpan="3" className="text-center py-32 text-gray-300 italic font-bold text-xl">
                    {searchTerm ? `Nothing found for "${searchTerm}"` : 'No movies in your library yet.'}
                  </td>
                </tr>
              )}
              {filteredMovies.map((movie) => (
                <tr key={movie._id} className="hover:bg-indigo-50/10 transition-all group">
                  <td className="px-10 py-6 bg-white">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-20 h-28 relative">
                        <img className="w-full h-full rounded-2xl shadow-xl object-cover transform transition group-hover:scale-105" src={movie.image} alt={movie.title} />
                        <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/10"></div>
                      </div>
                      <div className="ml-6">
                        <p className="text-gray-900 font-black text-xl mb-1">{movie.title}</p>
                        <p className="text-gray-400 text-sm font-medium line-clamp-2 max-w-lg">{movie.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6 bg-white">
                    <span className="relative inline-flex items-center gap-2 px-5 py-2.5 font-black text-indigo-700">
                      <span aria-hidden className="absolute inset-0 bg-indigo-50 rounded-2xl"></span>
                      <span className="relative text-lg">⭐ {movie.rating}</span>
                    </span>
                  </td>
                  <td className="px-10 py-6 bg-white text-center">
                    <div className="flex justify-center items-center space-x-4 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                      <button onClick={() => handleEdit(movie)} className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-6 py-2.5 rounded-2xl font-black transition-all shadow-sm active:scale-95" title="Edit">Edit</button>
                      <button onClick={() => handleDelete(movie._id)} className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-6 py-2.5 rounded-2xl font-black transition-all shadow-sm active:scale-95" title="Delete">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-xl p-10 shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-300">
            <h2 className="text-2xl font-bold mb-4">{editingMovie ? 'Edit Movie' : 'Add Movie'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input 
                  type="text" 
                  className="mt-1 block w-full border border-gray-200 rounded-2xl shadow-sm p-4 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea 
                  className="mt-1 block w-full border border-gray-200 rounded-2xl shadow-sm p-4 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-medium h-32"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Rating (0-10)</label>
                  <input 
                    type="number" step="0.1" max="10"
                    className="mt-1 block w-full border border-gray-200 rounded-2xl shadow-sm p-4 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Image</label>
                  <input 
                    type="file" 
                    className="mt-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-all cursor-pointer"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-4 mt-10">
                <button 
                  type="button" onClick={() => setShowModal(false)}
                  className="bg-gray-50 text-gray-500 px-8 py-3 rounded-2xl hover:bg-gray-100 transition font-bold"
                >Cancel</button>
                <button 
                  type="submit"
                  className="bg-indigo-600 text-white px-8 py-3 rounded-2xl hover:bg-indigo-700 transition font-black shadow-lg shadow-indigo-200"
                >Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageMovies;