const express = require('express');
const path = require('path');
require('dotenv').config();
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const app = express();
const PORT = process.env.PORT || 3000;

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/userdb';

mongoose.connect(MONGODB_URI)
	.then(() => console.log('Connected to MongoDB'))
	.catch((err) => console.error('MongoDB connection error:', err));

const userModel = require('./models/user');


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(cookieParser())
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
	res.render('index', {
		title: 'CRUD App',
		message: 'Express + EJS is ready.'
	});
});
app.get('/allusers', async (req, res) => {
	const users = await userModel.find()
	res.render('allusers',{users});
});
app.post('/create',async (req,res)=>{
	const {name,username,email,password,imageurl} = req.body
	const hashedPassword= await bcrypt.hash(password,10)
	userModel.create({
		name,
		username,
		email,
		password:hashedPassword,
		imageurl
	})

	const token = jwt.sign({email}, process.env.JWT_SECRET || 'secretkey')

	res.cookie("jwttoken",token)
	res.redirect('/allusers')
})

app.get('/update/:id', async (req, res) => {
	const user = await userModel.findById(req.params.id)
	res.render('updateuser',{user});
});

app.post('/update/:id', async (req, res) => {
	const {name, username, email, password, imageurl} = req.body;
	await userModel.findByIdAndUpdate(req.params.id, {
		name,
		username,
		email,
		password,
		imageurl
	});
	res.redirect('/allusers');
});

app.get('/delete/:id', async (req, res) => {

	const deletedUser = await userModel.findOneAndDelete({_id:req.params.id})
	// res.json({message:'deleted user ',deletedUser});
	res.redirect('allusers',{users})
});
app.get('/login', async (req, res) => {
	res.render('login')
});


app.post('/login',async (req,res)=>{
	const { email, password } = req.body;
	const getuser = await userModel.findOne({ email });
	if(!getuser) return res.status(400).send({message:'invalid email or password'});

	const result = await bcrypt.compare(password, getuser.password);
	if(result) {
		const token = jwt.sign({email:getuser.email}, process.env.JWT_SECRET || 'secretkey');
		res.cookie("jwttoken",token);
		return res.send('welcome user');
	}

	return res.status(400).send({message:'invalid email or password'});
})
app.get('/logout/:id', async (req,res)=>{
	res.clearCookie('jwttoken')
	res.redirect('/allusers')
})



// app.get('/savecookie', async (req, res) => {
// 	res.cookie(user.name)
// 	res.send('user name saved as a cookie!')
// });
// app.get('/pass', async (req, res) => {
// 	const password = "mypassword123";
//     // hash password
//     const hashedPassword = await bcrypt.hash(password,10);
//     res.send(` Orignal : ${password}  Hashed : ${hashedPassword}`);

// 	const isMatch = await bcrypt.compare(password,hashedPassword)
// 	console.log(isMatch)


// });

// app.get('/createtoken',(req,res)=>{
// 	const mydata = {
// 		name:'anas',
// 		email :'anas@gmail.com'
// 	}
//     const token = jwt.sign(mydata, 'secret', { expiresIn: '1h' });
//     // set cookie with name 'token' and the JWT value
//     // httpOnly:false so it is visible to `document.cookie` in browser devtools; set to true in production for security
// 	const verify = jwt.verify(token,'secret')
// 	console.log(verify)
//     res.cookie('token', token, { httpOnly: false, maxAge: 60 * 60 * 1000 });
//     res.send('Token cookie set');
// })

// app.get('/showcookies', (req, res) => {
//     // returns parsed cookies (requires cookie-parser)
//     res.json(req.cookies || {});
	
// });




app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
