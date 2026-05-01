const Movie = require('../models/movieModel');
const fs = require('fs');
const path = require('path');


const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find({});
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (movie) {
      res.json(movie);
    } else {
      res.status(404).json({ message: 'Movie not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Invalid Movie ID or server error' });
  }
};


const createMovie = async (req, res) => {
  try {
    const { title, description, rating } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    const movie = new Movie({ 
      title, 
      description, 
      rating: Number(rating), 
      image 
    });
    const createdMovie = await movie.save();
    res.status(201).json(createdMovie);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const updateMovie = async (req, res) => {
  try {
    const { title, description, rating } = req.body;
    const movie = await Movie.findById(req.params.id);

    if (movie) {
      movie.title = title || movie.title;
      movie.description = description || movie.description;
      movie.rating = rating ? Number(rating) : movie.rating;
      
      if (req.file) {
        // Update with new uploaded file path
        movie.image = `/uploads/${req.file.filename}`;
      }

      const updatedMovie = await movie.save();
      res.json(updatedMovie);
    } else {
      res.status(404).json({ message: 'Movie not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (movie) {
      // Delete the local image file if it exists
      if (movie.image && movie.image.startsWith('/uploads/')) {
        const fullPath = path.join(__dirname, '..', movie.image);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
      await Movie.deleteOne({ _id: movie._id });
      res.json({ message: 'Movie removed' });
    } else {
      res.status(404).json({ message: 'Movie not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};