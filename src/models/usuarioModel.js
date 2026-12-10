const pool = require('../config/database');

// Busca pelo login (traz a senha, usada só na comparação do login)
async function buscarPorLogin(login) {
  const [linhas] = await pool.execute('SELECT * FROM usuarios WHERE login = ?', [login]);
  return linhas[0];
}

// Lista todos os usuários, sem a senha
async function listar() {
  const [linhas] = await pool.execute(
    'SELECT id, login, perfil, criado_em FROM usuarios ORDER BY login'
  );
  return linhas;
}

// Insere um usuário e devolve o id gerado
async function criar(login, senhaHash, perfil) {
  const [resultado] = await pool.execute(
    'INSERT INTO usuarios (login, senha, perfil) VALUES (?, ?, ?)',
    [login, senhaHash, perfil]
  );
  return resultado.insertId;
}

module.exports = { buscarPorLogin, listar, criar };
