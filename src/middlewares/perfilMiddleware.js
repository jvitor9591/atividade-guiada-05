// Libera a rota só para os perfis informados
// Uso: permitirPerfis('admin') ou permitirPerfis('admin', 'user')
function permitirPerfis(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        erro: `Acesso negado. Área restrita ao perfil: ${perfisPermitidos.join(', ')}.`,
      });
    }
    return next();
  };
}

module.exports = permitirPerfis;
