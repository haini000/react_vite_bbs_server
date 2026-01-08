const express = require('express')
const app = express()
const port = 8000
const cors = require('cors')
const mysql = require('mysql')
const multer  = require('multer')

app.use(express.json()) 
app.use(express.urlencoded({ extended: true })) //json->object
app.use("/uploads", express.static("uploads"))
// app.use(express.static('/uploads'))

var corsOptions = {
  // origin: 'http://localhost:5173/',
  origin: '*'  
}
app.use(cors(corsOptions));

const storage = multer.diskStorage({
  destination: (req, file, cb)=> {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb)=> {
    const prefix = Date.now() + '-' + Math.round(Math.random() * 10)
    cb(null, prefix + '-'+ file.originalname)
  }
})

const upload = multer({ storage: storage });

const connection = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'thewing3252',
  database: 'bbs'
});
/*
app.get('/', (req, res) => {
  connection.query("INSERT INTO requested (title) VALUES(?)",['test'], (err, rows) => {
  console.log(err);
  res.send('성공');  
  })
})
*/

app.get('/list', (req, res) => {
  connection.query("select id, title, writer, DATE_FORMAT(date,'%Y-%m-%d') AS date from board;", (err, result) => {
    console.log(err);
    res.send(result);  
  })
})
app.get('/detail', (req, res) => {
  const id = req.query.id; //detail?id=1, id=1
  console.log(id);
  connection.query("select title, content, writer, image_path, DATE_FORMAT(date,'%Y-%m-%d') AS date from board where id=?",[id], (err, result) => {
    console.log(err);
    res.send(result[0]);  
  })
})
app.post('/insert', upload.single('image'), (req, res) => {
  console.log(req.body);
  const {writer,title,content} =  req.body;
  const imagePath = req.file ? req.file.path: null; //이미지 경로 추출
  console.log(imagePath);
  connection.query("INSERT INTO board (title, content, writer, image_path) VALUES(?, ?, ?, ?)",[title,content, writer, imagePath], (err, result) => {
  console.log(err);
  res.send(result);  
  })
})

app.post('/update', (req, res) => {
  const {id, writer,title,content} =  req.body;
  const sql = "UPDATE board set title=?, writer=?, content=? WHERE id=?;";
  connection.query(sql,[title,content, writer,id], (err, result) => {
  console.log(err);
  res.send(result);  
  })
})

app.post('/delete', (req, res) => {
  const {boardIdList} =  req.body;
  const sql = `DELETE FROM board WHERE id in (${boardIdList})`;
  connection.query(sql, (err, result) => {
  console.log(err);
  res.send(result);  
  })
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

