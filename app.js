const http =require('http')
const express= require('express')//imports express
const app=express()// create app

app.set('view engine','ejs')

app.get('/index',(req, res)=>{
    res.send("home page")
})


















app.listen(5000,()=>{
    console.log("server is running on localhost:5000")
})