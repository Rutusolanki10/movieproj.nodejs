import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5001') + '/api/movies';

const ManageMovies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const { data } = await axios.get(API_URL);
        setMovies(data);
        setLoading(false);
      } catch (err) { console.error(err); }
    };
    fetchMovies();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this movie?')) {
      await axios.delete(`${API_URL}/${id}`, { withCredentials: true });
      setMovies(movies.filter(m => m._id !== id));
    }
  };

  return (
    <div className="p-10">
      <h1 className="text-4xl font-black mb-10">Dashboard</h1>
      <div className="grid gap-4">
        {movies.map(movie => (
          <div key={movie._id} className="bg-white p-6 rounded-3xl flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-4">
              <img src={movie.image} className="w-12 h-16 rounded-lg object-cover" alt="" />
              <div>
                <p className="font-bold">{movie.title}</p>
                <p className="text-sm text-gray-400">Rating: {movie.rating}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="bg-gray-100 px-4 py-2 rounded-xl font-bold">Edit</button>
              <button onClick={() => handleDelete(movie._id)} className="bg-red-50 text-red-600 px-4 py-2 rounded-xl font-bold">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageMovies;