const express = require("express")
const app = express()
const bodyparser = require("body-parser")
const exhbs = require("express-handlebars")
const path = require("path")
const dbo = require("./db")
const ObjectID = dbo.ObjectId;

app.engine("hbs",exhbs.engine({extname:"hbs",layoutsDir:path.join(__dirname,"views")}))
app.set("view engine","hbs")
app.set("views","views")

app.use(bodyparser.urlencoded({extended:true}))

app.get("/",async (req,res)=>{
    let message = "";
    let edit_id,edit_book;
    let dataBase = await dbo.getDataBase()
    const collection = dataBase.collection("books")
    const cursor = collection.find({})
    const books = await cursor.toArray()

    if(req.query.edit_id){
        edit_id=req.query.edit_id;

      edit_book =  await collection.findOne({_id:new ObjectID(edit_id)})

      
    }

    if(req.query.delete_id){
     await collection.deleteOne({_id:new ObjectID(req.query.delete_id)})
     return res.redirect("/?status=3")

      
    }
    
    
    
    switch (req.query.status) {
        case "1":
            message="Inserted successfully!"
            break;

            case "2":
            message="Updated successfully!"
            break;

            case "3":
            message="Deleted successfully!"
            break;
    
        default:
            break;
    }
    res.render("main",{
        message,
        books,
        edit_book,
        edit_id
    })
})

app.post("/store_book",async(req,res)=>{
     let dataBase = await dbo.getDataBase()
     const collection = dataBase.collection("books")
     const info = {title:req.body.title , author:req.body.author}
     await collection.insertOne(info)
     return res.redirect("/?status=1")
})

app.post("/update_book/:edit_id",async(req,res)=>{
     let dataBase = await dbo.getDataBase()
     const collection = dataBase.collection("books")
     const info = {title:req.body.title , author:req.body.author}
     let edit_id = req.params.edit_id;
     await collection.updateOne({_id: new ObjectID(edit_id)},{$set:info})
     return res.redirect("/?status=2")
})

app.listen(3050,()=>{
    console.log("Running in localhost:3050" )
})