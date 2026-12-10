const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuarioModel');

// POST /api/auth/login
async function login(req, res) {
  try {
    const login = String(req.body.login || '').trim();
    const senha = req.body.senha;

    // 1) Validação da entrada
    if (!login || !senha) {
      return res.status(400).json({ erro: 'Informe login e senha.' });
    }

    // 2) Busca o usuário e confere a senha
    const usuario = await Usuario.buscarPorLogin(login);
    const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senha));
    if (!senhaCorreta) {
      return res.status(401).json({ erro: 'Login ou senha inválidos.' });
    }

    // 3) Gera o token com id, login e perfil
    const token = jwt.sign(
      { id: usuario.id, login: usuario.login, perfil: usuario.perfil },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    return res.json({
      mensagem: 'Login realizado com sucesso.',
      perfil: usuario.perfil,
      token,
    });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}

module.exports = { login };
