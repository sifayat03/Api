const express = require('express');
const router = express.Router();
const Candidate = require('../models/candidate');
const Voter = require('../models/user');
const {jwtMiddleware} = require('../jwt');

const checkAdminRole = async(userId) => {
  try{
    const user = await Voter.findById(userId);
    if(user.role === 'admin'){
      return true;
    }
  }
  catch(err){
    return false;
  }
}

//post Route to add a candidate

router.post('/',jwtMiddleware, async(req,res) => {
  try{
    if(!(await checkAdminRole(req.user.id))){
      return res.status(403).json({message: 'Forbidden, Only admin can add candidates'});
    }

  const data = req.body;
//create new candidate 
    const newCandidate = new Candidate(data);
    const response = await newCandidate.save();
    res.status(200).json({message: 'Candidate created successfully', response: response});
    
  }
  catch(err){
    console.log(err)
    res.status(500).json({message: 'Internal server error'})
  }
})

// lets start voting
router.get('/vote/:candidateId', jwtMiddleware, async(req,res) => {

  candidateId = req.params.candidateId;
  userId = req.user.id;
  
  try {
    //find candidate details with document candidate id
    const candidate = await Candidate.findById(candidateId);
    if(!candidate){
      return res.status(404).json({message: 'Candidate not found'});
    }

    const user = await Voter.findById(userId);
    if(!user){
      return res.status(404).json({message: 'User not found'});
    }
    if(user.role === 'admin'){
      return res.status(403).json({message: 'Admin cannot vote'});
    }
    if(user.isVoted){
      return res.status(403).json({message: 'You have already voted'});
    }
    // update candidate vote count
    candidate.votes.push({user: userId});
    candidate.voteCount += 1;
    await candidate.save();

    //update user isVoted status
    user.isVoted = true;
    await user.save();
    return res.status(200).json({message: 'Vote cast successfully', candidate: candidate})
  }
  catch(err){
    console.log(err)
   return res.status(500).json({message: 'Internal server error'})
  }
  
})

// vote count 

router.get('/voteCount', async(req,res) => {
  
    //find all candidates
    const candidates = await Candidate.find().sort({voteCount: 'desc'});
    //Map the candidates
    const voteCount = candidates.map((candidate) => {
      return {
        name: candidate.name,
        party: candidate.party,
        voteCount: candidate.voteCount,
      }
    })
    return res.status(200).json({message: 'Vote count', voteCount: voteCount});
    
  
})


//get all candidates name and party 
router.get('/', async(req,res) => {
  try{
    const candidates = await Candidate.find({}, 'name party -_id');
    res.status(200).json(candidates);
  }
  catch(err){
    console.log(err)
    res.status(500).json({message: 'Internal server error'})
  }
})

module.exports = router;
