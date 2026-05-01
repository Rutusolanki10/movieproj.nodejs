const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const Movie = require('./models/movieModel');
const User = require('./models/userModel');
const movieRoutes = require('./routes/movieRoutes');
const userRoutes = require('./routes/userRoutes');
const cookieParser = require('cookie-parser');

const app = express();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || ['http://localhost:5000', 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));

const createAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ isAdmin: true });
    if (!adminExists) {
      const username = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
      const password = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
      await User.create({ username, password, isAdmin: true });
      console.log(`Default admin created: ${username}/${password}`);
    }

    const movieCount = await Movie.countDocuments();
    const sampleMovies = [
      {
        title: "Oppenheimer",
        description: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
        rating: 8.4,
        image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Blade Runner 2049",
        description: "A young blade runner's discovery of a long-buried secret leads him to track down former blade runner Rick Deckard.",
        rating: 8.0,
        image: "https://images.unsplash.com/photo-1517602302552-471fe67acf66?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Spider-Man: Across the Spider-Verse",
        description: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
        rating: 8.6,
        image: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Parasite",
        description: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
        rating: 8.6,
        image: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Dune: Part Two",
        description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
        rating: 8.6,
        image: "https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Tenet",
        description: "Armed with only one word, a secret agent journeys through a twilight world of international espionage on a mission that will unfold in something beyond real time.",
        rating: 7.5,
        image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "The Shawshank Redemption",
        description: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
        rating: 9.3,
        image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Mad Max: Fury Road",
        description: "In a post-apocalyptic wasteland, Max teams up with Furiosa to flee from a cult leader and his army in a high-octane road war.",
        rating: 8.1,
        image: "https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "The Grand Budapest Hotel",
        description: "A whimsical concierge and a loyal lobby boy become involved in a theft, a family feud, and a priceless Renaissance painting.",
        rating: 8.1,
        image: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Jurassic Park",
        description: "Scientists clone dinosaurs to populate a theme park, but chaos erupts when the creatures break free and the park's security fails.",
        rating: 8.1,
        image: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "The Prestige",
        description: "Two rival magicians engage in a deadly competition to create the ultimate stage illusion, with deadly consequences.",
        rating: 8.5,
        image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Inception",
        description: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
        rating: 8.8,
        image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80"
      },
      {
        title: "Interstellar",
        description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        rating: 8.7,
        image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80"
      }
    ];

    if (movieCount === 0) {
      await Movie.create(sampleMovies);
      console.log("Sample movies seeded successfully!");
    }
  } catch (error) {
    console.error(`Failed to initialize data: ${error.message}`);
  }
};


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send('API is running...');
});
app.use('/api/movies', movieRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  await connectDB();
  await createAdminUser();
  app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
  });
};

startServer();
