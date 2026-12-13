const fs=require('fs')
const express= require('express')//imports express
const app=express()// create app

const allbooks=JSON.parse(fs.readFileSync('./data/books.json','utf-8'))

app.set('view engine','ejs')

app.get('/', (req, res) => {
    res.render('index', { title: 'Home' })
})

app.get('/books',(req,res)=>{
    const books=allbooks
    res.render('books',{books})
})







app.listen(5000,()=>{
    console.log("server is running on localhost:5000")
})