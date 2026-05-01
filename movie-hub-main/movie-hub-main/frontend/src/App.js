import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MovieForm from './components/MovieForm';
import MovieCard from './components/MovieCard';
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDashboard from './components/AdminDashboard';
import ManageMovies from './ManageMovies';
import AddMovie from './AddMovie';
import './App.css';

axios.defaults.withCredentials = true;

const BACKEND_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';
const API_URL = `${BACKEND_URL}/api/movies`;

function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingMovie, setEditingMovie] = useState(null);
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('userInfo')));
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(API_URL);
      setMovies(response.data);
    } catch (err) {
      console.error('Failed to fetch movies:', err.response ? err.response.data : err.message);
      setError(err.response?.data?.message || err.message || 'Failed to fetch movies');
    } finally {
      setLoading(false);
    }
  };

  const handleAddOrUpdateMovie = async (formData, id) => {
    const config = {
      headers: {
        'user-id': currentUser ? currentUser._id : '',
      },
    };
    try {
      if (id) {
        await axios.put(`${API_URL}/${id}`, formData, config);
        setEditingMovie(null);
      } else {
        await axios.post(API_URL, formData, config);
        setShowAddForm(false);
      }
      fetchMovies();
    } catch (err) {
      setError('Error saving movie');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      const config = {
        headers: {
          'user-id': currentUser ? currentUser._id : '',
        },
      };
      try {
        await axios.delete(`${API_URL}/${id}`, config);
        fetchMovies();
      } catch (err) {
        setError('Error deleting movie');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${BACKEND_URL}/api/users/logout`);
    } catch (err) {
      console.error('Logout error', err);
    }
    localStorage.removeItem('userInfo');
    setCurrentUser(null);
  };

  const handleEditClick = (movie) => {
    setEditingMovie(movie);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMovieGrid = (movieList) => (
    <div className="movie-grid">
      {movieList.length > 0 ? (
        movieList.map((movie) => (
          <MovieCard
            key={movie._id}
            movie={movie}
            onEdit={(movie) => {
              handleEditClick(movie);
              setShowAddForm(false);
            }}
            onDelete={currentUser ? handleDeleteMovie : null}
            isAdmin={!!currentUser}
          />
        ))
      ) : (
        <p>No movies found.</p>
      )}
    </div>
  );

  const SearchPage = () => {
    const filteredMovies = movies.filter((movie) =>
      movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (movie.description || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <>
        <div className="section-headings">
          <h2>Search Movies</h2>
          <h3>Type a title or keyword to find Hollywood favorites</h3>
        </div>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {loading ? (
          <div className="loading">Loading movies...</div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : (
          renderMovieGrid(filteredMovies)
        )}
      </>
    );
  };

  const PlaceholderPage = ({ title, description }) => (
    <div className="placeholder-page">
      <div className="section-headings">
        <h2>{title}</h2>
        <h3>{description}</h3>
      </div>
      <p className="placeholder-text">
        This page is ready for your content. Use this section to add featured movies, live channels, recommendations, or your watchlist items.
      </p>
    </div>
  );

  return (
    <Router>
      <div className="App">
        <Navbar currentUser={currentUser} onLogout={handleLogout} />
        <div className="container">
          <Routes>
            <Route path="/login" element={<Login setCurrentUser={setCurrentUser} />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/manage" element={<ManageMovies />} />
            <Route path="/add-movie" element={<AddMovie />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/livetv" element={<PlaceholderPage title="LiveTV" description="Watch live channels and fresh Hollywood broadcasts." />} />
            <Route path="/watchlist" element={<PlaceholderPage title="Watchlist" description="Save movies you want to watch later." />} />
            <Route path="/" element={
              <>
                {currentUser && (
                  <>
                    {!showAddForm && !editingMovie && (
                      <button
                        className="btn-add-movie"
                        onClick={() => setShowAddForm(true)}
                      >
                        + Add New Movie
                      </button>
                    )}

                    {(showAddForm || editingMovie) && (
                      <MovieForm
                        onMovieAdded={handleAddOrUpdateMovie}
                        editingMovie={editingMovie}
                        onCancel={() => {
                          setEditingMovie(null);
                          setShowAddForm(false);
                        }}
                      />
                    )}
                  </>
                )}

                <div className="section-headings">
                  <h2>All Movies</h2>
                  <h3>Top Hollywood Movies</h3>
                </div>

                {loading ? (
                  <div className="loading">Loading movies...</div>
                ) : error ? (
                  <div className="error">{error}</div>
                ) : (
                  <div className="movie-grid">
                    {movies.length > 0 ? (
                      movies.map((movie) => (
                        <MovieCard
                          key={movie._id}
                          movie={movie}
                          onEdit={(movie) => {
                            handleEditClick(movie);
                            setShowAddForm(false);
                          }}
                          onDelete={currentUser ? handleDeleteMovie : null}
                          isAdmin={!!currentUser}
                        />
                      ))
                    ) : (
                      <p>No movies found.</p>
                    )}
                  </div>
                )}
              </>
            } />
            <Route path="*" element={<PlaceholderPage title="Page Not Found" description="Use the navigation menu to explore the Plex site." />} />
          </Routes>
        </div>
      </div>
    </Router>

  );
}

export default App;
