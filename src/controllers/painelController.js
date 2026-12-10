const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuarioModel');

const PERFIS = ['admin', 'user'];

// GET /api/painel (qualquer usuário logado)
function painel(req, res) {
  const { login, perfil } = req.usuario;
  if (perfil === 'admin') {
    return res.json({
      perfil,
      mensagem: `Olá, ${login}! Você está logado como ADMINISTRADOR e tem acesso total ao sistema.`,
    });
  }
  return res.json({
    perfil,
    mensagem: `Olá, ${login}! Você está logado como USUÁRIO e tem acesso às funções básicas.`,
  });
}

// GET /api/admin/usuarios (somente admin)
async function listarUsuarios(req, res) {
  try {
    const usuarios = await Usuario.listar();
    return res.json(usuarios);
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}

// POST /api/admin/usuarios (somente admin)
async function cadastrarUsuario(req, res) {
  try {
    const login = String(req.body.login || '').trim();
    const { senha } = req.body;
    const perfil = req.body.perfil || 'user';

    // Validação da entrada
    if (!login || !senha) {
      return res.status(400).json({ erro: 'Login e senha são obrigatórios.' });
    }
    if (!/^[a-zA-Z0-9._]{3,30}$/.test(login)) {
      return res.status(400).json({
        erro: 'O login deve ter de 3 a 30 caracteres, usando letras, números, ponto ou sublinhado.',
      });
    }
    if (String(senha).length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter no mínimo 6 caracteres.' });
    }
    if (!PERFIS.includes(perfil)) {
      return res.status(400).json({ erro: 'Perfil inválido. Use "admin" ou "user".' });
    }

    const existente = await Usuario.buscarPorLogin(login);
    if (existente) {
      return res.status(409).json({ erro: 'Este login já está em uso.' });
    }

    const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const senhaHash = await bcrypt.hash(senha, rounds);
    const id = await Usuario.criar(login, senhaHash, perfil);

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      id,
      login,
      perfil,
    });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
}

module.exports = { painel, listarUsuarios, cadastrarUsuario };
