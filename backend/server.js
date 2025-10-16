const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sequelize = require('./db');
const User = require('./User');
const Job = require('./Job');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//configuring the multer
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

//this is Database Synchronization
sequelize.sync({ alter: true }).then(() => console.log('Database synced'));

//Routes to different API
app.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ username, email, password: hashedPassword });
    res.json({ message: 'User created', userId: user.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(404).json({ error: 'User not found' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

//Authenticating the JavaScript Web Token
const authenticate = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.id;
    next();
  });
};

//Routes for Job
app.get('/jobs', authenticate, async (req, res) => {
  const jobs = await Job.findAll();
  res.json(jobs);
});

app.post('/jobs', authenticate, upload.single('resume'), async (req, res) => {
  const { title, description, location } = req.body;
  const resume = req.file ? req.file.path : null;

  try {
    //implementing the logic that no more than 5 jobs
    const totalJobs = await Job.count({ where: { UserId: req.userId } });
    if (totalJobs >= 5) {
      return res.status(400).json({ error: 'You cannot post more than 5 jobs in total.' });
    }

    //count how many jobs this user posted in last 24 hours
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentJobs = await Job.count({
      where: {
        UserId: req.userId,
        createdAt: { [sequelize.Sequelize.Op.gte]: since }
      }
    });
    if (recentJobs >= 5) {
      return res.status(400).json({ error: 'You can only post 5 jobs within 24 hours.' });
    }

    const job = await Job.create({ title, description, location, resume, UserId: req.userId });
    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});


app.delete('/jobs/:id', authenticate, async (req, res) => {
  const { id } = req.params;
  await Job.destroy({ where: { id } });
  res.json({ message: 'Job deleted' });
});

//Starting the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
