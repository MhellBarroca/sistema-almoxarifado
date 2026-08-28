const express = require('express');
const cors = require('cors');
require('dotenv').config();

const alunosRoutes = require('./routes/alunos.routes');
const equipamentosRoutes = require('./routes/equipamentos.routes');
const emprestimosRoutes = require('./routes/emprestimos.routes');
const dashboardRoutes = require('./routes/dashboard.routes'); 
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'API do Almoxarifado no ar.' });
});

app.use('/api/alunos', alunosRoutes);
app.use('/api/equipamentos', equipamentosRoutes);
app.use('/api/emprestimos', emprestimosRoutes);
app.use('/api/dashboard', dashboardRoutes); 

app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API do Almoxarifado rodando em http://localhost:${PORT}`);
});