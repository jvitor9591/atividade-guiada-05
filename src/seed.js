// Cria o primeiro administrador a partir dos dados do .env
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./config/database');
const Usuario = require('./models/usuarioModel');

async function criarAdmin() {
  const login = process.env.ADMIN_LOGIN;
  const senha = process.env.ADMIN_SENHA;

  if (!login || !senha) {
    console.error('Defina ADMIN_LOGIN e ADMIN_SENHA no arquivo .env');
    process.exit(1);
  }

  try {
    const existente = await Usuario.buscarPorLogin(login);
    if (existente) {
      console.log(`O usuário "${login}" já existe.`);
    } else {
      const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
      const senhaHash = await bcrypt.hash(senha, rounds);
      await Usuario.criar(login, senhaHash, 'admin');
      console.log(`Administrador "${login}" criado com sucesso.`);
    }
  } catch (erro) {
    console.error('Erro ao criar o administrador:', erro.message);
  } finally {
    await pool.end();
  }
}

criarAdmin();
