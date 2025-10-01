const express = require('express');
const router = express.Router();
const Voter = require('../models/user');
const {jwtMiddleware, generateToken} = require('../jwt');


//post route to add a user
router.post('/signup', async(req,res) => {
  try{
    const data = req.body;

    // check Admin or voter 
   const adminUser = await Voter.findOne({role: 'admin'});
    if(data.role === 'admin' && adminUser) {
      return res.status(400).json({message: 'Admin already Exists'});
    }

// validate adhaarCard Number
    if(!/^\d{12}$/.test(data.aadhar)){
      return res.status(400).json({message:'Aadhar card number must be 12 digits'});
    }

// check user already exists 

    const existingUser = await Voter.findOne({aadhar: data.aadhar});
    if(existingUser){
      return res.status(400).json({message: 'User already exists'});
    }

    // create a new user 
    const newUser = new Voter(data);
    const response = await newUser.save();
    console.log('data save successfully ✅');

    const payload = {
      id: response._id,
    }
    console.log(JSON.stringify(payload));
    const token = generateToken(payload);

    res.status(200).json({message: 'User created successfully', response:response, token: token})   
  }
    
  catch(err){
    console.log(err)
    res.status(500).json({message: 'Internal server error'})
  }
}
)

router.post('/login', async(req,res) => {
  try{
    const {aadhar, password} = req.body;
    const user = await Voter.findOne({ aadhar });
    if (!user) {
      return res.status(400).json({ message: 'Invalid user or password' });
    }

    // Call comparePassword on the document
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid user or password' });
    }
    

    //generate Token
    const payload = {
      id: user._id,
    }
    const token = generateToken(payload);
  
    res.status(200).json({message: 'Login successful', token: token})
  console.log('Login Successfully ✅')
  }
  catch(err){
    console.log(err)
    res.status(500).json({message: 'Internal server error'})
  }
})

router.get('/profile', jwtMiddleware, async(req,res) => {
  try{
    const userData = req.user;
    const userId = userData.id;
    const user = await Voter.findById(userId);
    res.status(200).json({message: 'User profile', user: user})
  }
  catch(err){
    console.log(err)
    res.status(500).json({message: 'Internal server error'})
    
  }
})

module.exports = router