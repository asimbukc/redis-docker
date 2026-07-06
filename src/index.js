const express = require('express');
const mongoose = require('mongoose');
const {createClient} = require('redis');

const app = express();
const client = createClient({
    url: 'redis://redis:6379'
})

client.on("error", (err) => console.log(err)).connect();


const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  age: Number,
  city: String,
  isActive: Boolean,
});

const User = mongoose.model("User", userSchema);

app.get('/getUsers',async (req,res)=>{
    
    try{
        const cachedUsers = await client.get('users');
    if (cachedUsers) return res.json(JSON.parse(cachedUsers));

    const users = await User.find();
    res.json(users);

    await client.set('users', JSON.stringify(users));
}catch(error){
    console.error(error)
}

})

mongoose.connect('mongodb://mongo:27017/users')
.then(() => {
    app.listen(3000, () => {
            console.log('Server running on port 3000');
        });
    })
    .catch((error) => {
        console.log(error);
    });