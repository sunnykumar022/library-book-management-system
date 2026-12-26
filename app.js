const fs=require('fs')//use to read or write
const express= require('express')//imports express
const jwt=require('jsonwebtoken')
const app=express()// create app
const cookieParser=require('cookie-parser')
const { error } = require('console')
const bcrypt=require('bcrypt')

const allbooks=JSON.parse(fs.readFileSync('./data/books.json','utf-8'))//read the json file as array
let users= JSON.parse(fs.readFileSync('./data/users.json','utf-8'))
app.set('view engine','ejs')//
//TODO:we move it to a .env file.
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

function checkLogin(req,res,next)
{
    try{

        const token=req.cookies.token
    
        if(token !=undefined){
            const decoded=jwt.verify(token,SECRET_KEY)
            req.user=decoded
            next();
    
        }else{
            console.log('token is undefined');
           
            return res.redirect('login',{ alertMessage: "Session expired or missing. Please log in." 
    })
        }
    }catch(error){
        res.redirect('login')
    }
}



app.get('/', (req, res) => {
    res.render('index', { title: 'Home' })
})


//TODO:Make /books public and protect only the borrow action. Your books.ejs already links to /login for guests.
//GOAl:Your goal was for visitors to browse books. Only borrowing needs a login.
app.get('/books',checkLogin,(req,res)=>{
    const books=allbooks
    res.render('books',{books,user:req.user})
})

app.get('/signup',(req,res)=>{
    res.render('signup')
})

app.post('/signup',async (req,res)=>{

    console.log(req.body)
    let userExist=users.find((u)=> u.email=== req.body.email)
    if(userExist){
        return res.render('signup',{error: "user already exist, create new or login"})
    }
    //hash password using bcrypt
    let hashedpassword= await bcrypt.hash(req.body.password,12);
    console.log("ye hash pass hai:" ,hashedpassword)
    users.push({
        id:users.length +1,
        name:req.body.name,
        email:req.body.email,
        password:hashedpassword
    })
    let allUsers=JSON.stringify(users,null,2)
    console.log(allUsers)
    fs.writeFileSync('./data/users.json',allUsers,'utf-8')

    //BUG: already sign in but without login it gives me option to sign in
    res.render('login',{success: "sign up ho gya , Login karo"})
})

app.get('/login',(req,res)=>{
    console.log("login page khul gaya")
    
    
    res.render('login')

})

app.post('/login',async (req,res)=>{
   
    // console.log(req.body)
    let user=users.find((u)=> u.email === req.body.email)
    if(user!=undefined){
        const isPasswordMAtched= await bcrypt.compare(req.body.password,user.password)

        if(isPasswordMAtched){
            const token=jwt.sign(user,SECRET_KEY,{expiresIn:'1h'})
            //Set cookies
            res.cookie("token",token,{maxAge: 60 * 60 * 1000})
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


//problem: signup saves password as typed,and login compares it directly
//done: use bycript.hash in POST / signup and bcrypt.compare in post /login\


//2.
//pron: signup sends a confirmation response--> THE user left on the blank page
//done: use res.render('/login',{succes: account is created , please login})

//prob: checkLogin renders login when you're not logged in	The URL stays /books and the page is confusing.	
//done:Use res.redirect('/login').

//done  :Token expires in 1h, cookie in 24h	The two lifetimes disagree, so the cookie outlives the token.	Make both match, for example 1h and 60 * 60 * 1000.
//TODO: understand what problem it occur(Cookie options	JavaScript on the page can read the cookie.	Add httpOnly: true to res.cookie(...).) 