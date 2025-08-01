const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const userModel = require('./models/user');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());



app.get('/', (req, res) => {
  res.render('index');
});

app.post('/create', (req, res) => {
  let {username, email, password, age} = req.body;

  bcrypt.genSalt(10, (err, salt) => {
    if (err) return res.status(500).send('Error generating salt');
    bcrypt.hash(password, salt, async (err, hash) => {
      if (err) return res.status(500).send('Error hashing password');
      let createdUser = await userModel.create({
        username,
        email,
        password: hash,
        age
      });

      let token = jwt.sign({ email }, "hellooooooooo");
      res.cookie('token', token);
      res.send(createdUser);
    });
  });
});

app.get("/login", (req, res) => {
  res.render('login');
});

app.get('/logout', (req, res) => {
  res.cookie("token", "");
  res.redirect('/');
});


app.post('/login', async (req, res) => {
  let user = await userModel.findOne({ email: req.body.email });
  if (!user) return res.status(404).send('Something went wrong');

  bcrypt.compare(req.body.password, user.password, (err, result) => {
    if(result){
      let token = jwt.sign({ email: user.email }, "hellooooooooo");
      res.cookie('token', token);
      res.send("Yes you can login");
    }
    else res.send("No you can't login");

});
   });

app.listen(8000, () => {
    console.log('Running on port 8000');
});

