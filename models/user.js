const mongoose = require('mongoose')
const bcrypt = require('bcrypt')

const voterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  email:{
    type: String,
    required: true,
  },
  mobile:{
    type: Number,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  aadhar: {
    type: Number,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'voter'],
    default: 'voter',
  },
  isVoted: {
    type: Boolean,
    default: false,
  }
});

voterSchema.pre('save', async function(next){
const person = this
  if(!person.isModified('password')) return next();
  try {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(person.password, salt);
  person.password = hash;
  next();
}
  catch (err){
    return next(err);
  }
})

voterSchema.methods.comparePassword = async function (password) {
  try{
    const isMatch = await bcrypt.compare(password, this.password);
    return isMatch;
  }
  catch (err){
    throw err
  }
}


const Voter = mongoose.model('Voter', voterSchema);

module.exports = Voter;
