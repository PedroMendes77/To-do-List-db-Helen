import sqlite3 from "sqlite3";
import{ open } from "sqlite";
import express from "express"

const app = express();
const PORT = 3000;

//MiddLeware
app.use(express.json())
app.use(express.static('public/')) //Acesso aos arquivos da pasta "public" apresentando o (HTML, CSS, JS)

//SQLITE INICIALIZANDO O BANCO DE DADOS
let db;

async function initDB() {
    db = await open({
        filename: './banco.db',
        driver: sqlite3.Database,
    });

    await db.run(`CREATE TABLE IF NOT EXISTS tasks (
             id INTEGER PRIMARY KEY AUTOINCREMENT,
             description TEXT NOT NULL,
             completed INTEGER DEFAULT 0        
        )`);
}

//API = ENDPOINTS

app.get('/tasks', async(req, res) => {
    const tasks = await db.all(`SELECT * FROM tasks`);
    res.json(tasks);
});

app.post('/tasks', async(req, res) => {
    const { description } = req.body
    const stmt = await db.prepare(`INSERT INTO tasks (description) VALUES (?)`);
    await stmt.run(description);
    await stmt.finalize();
    res.status(201).json({ message: 'Task Added' });
})

app.delete('/tasks/:id', async(req, res) => {
    const { id } = req.params;
    await db.run(`DELETE FROM tasks WHERE id = ?`, id);
    res.status(204).send();
});

app.patch('/tasks/:id/toogle', async(req, res) => {
    const { id } = req.params;
    const task = await db.get(`SELECT * FROM tasks WHERE id = ?`, id);
    const completed = task.completed ? 0 : 1; //Toggle Completion
    await db.run(`UPDATE tasks SET completed = WHERE id = ?`, id);
    res.status(204).send();
})

app.listen(PORT, async() => {
    await initDB();
    console.log(`Server running at http://localhost:${PORT}`);
});



