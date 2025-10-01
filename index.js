const express = require('express');
const app = express();
const cors = require('cors');
const connectDB = require('./db');
const dotenv = require('dotenv');
dotenv.config();
//importing router files
const userRoute = require('./routes/userRoute');
const candidateRoute = require('./routes/candidateRoute');
app.use(cors());
app.use(express.json());
connectDB();
app.get('/', (req, res) => {
  res.send('Hello World!');
})
app.use('/user', userRoute);
app.use('/candidate', candidateRoute);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('server running on', PORT);
})