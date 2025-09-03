require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const app = express();
const port = 3000;

const db = require('./db')

const morgan = require('morgan');
const Car = require('./models/car');
const path = require('path');
const methodOverride = require('method-override');
app.use(methodOverride('_method'));

app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

console.log('Mongo URI:', process.env.MONGO_URI);

const dbURI = process.env.MONGO_URI;



mongoose.connect(dbURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then((result) => {
      app.listen(port, () => {
          console.log(`Server is running on http://localhost:${port}`)
      })
  })
   .catch((err) => console.log(err))

app.get('/', (req, res) => {
    res.redirect('/cars');
});


app.get('/cars', async (req, res) => {
    try {
        const cars = await Car.find();
        res.render('index', { cars });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error fetching cars');
    }
});

app.get('/cars/new', (req, res) => {
    res.render('new');
});

app.post('/cars', async (req, res) => {
    const carData = req.body;
    const newCar = new Car(carData);
    try {
        await newCar.save();
        res.redirect('/cars');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error saving car');
    }
});


app.get('/cars/:id', async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).send('Car not found');
        res.render('details', { car });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error fetching car');
    }
});

app.get('/cars/:id/edit', async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).send('Car not found');
        res.render('edit', { car });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error retrieving car for editing');
    }
});

app.put('/cars/:id', async (req, res) => {
    try {
        await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.redirect(`/cars/${req.params.id}`);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error updating car');
    }
});

app.delete('/cars/:id', async (req, res) => {
    try {
        await Car.findByIdAndDelete(req.params.id);
        res.redirect('/cars');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error deleting car');
    }
});
