const notfound = (req, res) => {
  res.status(404).json({
    success: false,
    message: "Rota não encontrada",
  });
};

export default notfound;