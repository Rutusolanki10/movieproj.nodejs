const mongoose = require('mongoose');
const User = require('./models/userModel');

mongoose.connect('mongodb://localhost:27017/movie-hub')
  .then(async () => {
    const res = await User.updateOne({ username: 'jigar' }, { isAdmin: true });
    console.log('Update result:', res);
    mongoose.disconnect();
  })
  .catch(err => console.error(err));
