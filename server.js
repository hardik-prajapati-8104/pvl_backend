const express = require('express');
const bodyParser = require('body-parser');
const sessionMiddleware = require('./config/session');
const cors = require('cors');

const categoriesRoutes = require('./routes/domesticRoutes');
const contactRoutes = require('./routes/contactRoutes');
const authRoutes = require('./routes/authRoutes');
const configRoutes = require("./routes/configRoutes");
const app = express();
const adminRoutes = require('./routes/adminRoutes');
const bookingsRoutes = require("./routes/bookings");
const enquiriesRoutes = require("./routes/enquiries");
const earningsRoutes = require("./routes/earnings");
const chatRoutes = require("./routes/chat");


// Middleware
app.use(cors({
  origin: true,      // allow any origin dynamically
  credentials: true, // allow cookies/sessions
}));

app.use(bodyParser.json());
app.use(sessionMiddleware);

// Routes
app.use("/api/bookings", bookingsRoutes);
app.use("/api/enquiries", enquiriesRoutes);
app.use("/api/earnings", earningsRoutes);
app.use("/api/chat", chatRoutes);


app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoriesRoutes); 

app.use('/api/contact', contactRoutes);
app.use('/api/auth', authRoutes);
app.use("/api/config", configRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
