const postgresErrors = {
  // Violação de valor único
  23505: {
    statusCode: 409,
    message: "Este registro já está cadastrado",
  },

  // Violação de chave estrangeira
  23503: {
    statusCode: 409,
    message: "Não é possível realizar a operação devido a um vínculo existente",
  },

  // Campo obrigatório não informado
  23502: {
    statusCode: 400,
    message: "Um ou mais campos obrigatórios não foram informados",
  },

  // Formato de dado inválido
  "22P02": {
    statusCode: 400,
    message: "Um ou mais dados possuem formato inválido",
  },

  // Violação de CHECK
  23514: {
    statusCode: 400,
    message: "Um ou mais dados não atendem às regras estabelecidas",
  },

  // Texto maior que o limite da coluna
  22001: {
    statusCode: 400,
    message: "Um ou mais campos ultrapassaram o limite permitido",
  },
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  // TRATAR ERROS DO POSTGRESQL
  if (err.code && postgresErrors[err.code]) {
    statusCode = postgresErrors[err.code].statusCode;
    message = postgresErrors[err.code].message;
  }

  // ERROS INTERNOS NÃO DEVEM EXPOR DETALHES
  if (statusCode >= 500) {
    console.error("Erro interno:", err);

    statusCode = 500;
    message = "Erro interno do servidor";
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;
