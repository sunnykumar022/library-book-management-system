const fs=require('fs')//use to read or write
const express= require('express')//imports express
const jwt=require('jsonwebtoken')
const app=express()// create app
const cookieParser=require('cookie-parser')
const { error } = require('console')

const allbooks=JSON.parse(fs.readFileSync('./data/books.json','utf-8'))//read the json file as array
let users= JSON.parse(fs.readFileSync('./data/users.json','utf-8'))
app.set('view engine','ejs')//

const SECRET_KEY="Ye_Mera_Secret_Key_Hai"
app.use(cookieParser())


//middleware
//---------------------------
app.use(express.urlencoded({extended: true}))//client raw data send karta aur  usko object read karke req.body me dal deta (object form me)
// "username=rahul&password=1234"
// req.body--> { username: 'rahul', password: '1234' }
//---------------------------

// 3. Makes `user` (including user.name) available on EVERY EJS page
app.use((req, res, next) => {
  const token = req.cookies.token;
  res.locals.user = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, SECRET_KEY);
      req.user = decoded;
      res.locals.user = decoded;
    } catch (err) {
      res.locals.user = null;
    }
  }
  next();
});

function chekLogin(req,res,next)
{
    try{

        const token=req.cookies.token
    
        if(token !=undefined){
            const decoded=jwt.verify(token,SECRET_KEY)
            req.user=decoded
            next();
    
        }else{
            console.log('token is undefined');
           
            return res.render('login',{ alertMessage: "Session expired or missing. Please log in." 
    })
        }
    }catch(error){
        res.render('login')
    }
}



app.get('/', (req, res) => {
    res.render('index', { title: 'Home' })
})

app.get('/books',chekLogin,(req,res)=>{
    const books=allbooks
    res.render('books',{books,user:req.user})
})

app.get('/signup',(req,res)=>{
    res.render('signup')
})

app.post('/signup',(req,res)=>{

    console.log(req.body)
    let userExist=users.find((u)=> u.email=== req.body.email)
    if(userExist){
        return res.render('signup',{error: "user already exist, create new or login"})
    }
    users.push({
        id:users.length +1,
        name:req.body.name,
        email:req.body.email,
        password:req.body.password
    })
    let allUsers=JSON.stringify(users,null,2)
    console.log(allUsers)
    fs.writeFileSync('./data/users.json',allUsers,'utf-8')

    
    res.send("sign up ho gya ")
})

app.get('/login',(req,res)=>{
    console.log("login page khul gaya")
    
    
    res.render('login')

})

app.post('/login',(req,res)=>{
   
    // console.log(req.body)
    let user=users.find((u)=> u.email === req.body.email)
    if(user!=undefined){
        if(user.password==req.body.password){
            const token=jwt.sign(user,SECRET_KEY,{expiresIn:'1h'})
            //Set cookies
            res.cookie("token",token,{maxAge:24 * 60 * 60 * 1000})
            res.redirect('/')
        }else{
            res.send("pasword galat hai")
        }
    }else{
        res.send("user not found , go and register first")
    }
    
})

// logout api which should deletes your token ffrom browser
app.post('/logout',(req,res)=>{
    res.clearCookie('token')
    res.redirect('login')
})



app.listen(5000,()=>{
    console.log("server is running on localhost:5000")
})