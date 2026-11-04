const express = require("express");
const router = express.Router();

// Usa o Prisma client centralizado, criado uma única vez para a aplicação.
const prisma = require("../prisma/client");

// LISTAR TODOS OS CLIENTES
// GET /Clientes
router.get("/", async function (req, res) {
  try {
    const clientes = await prisma.cliente.findMany(); // SELECT * FROM clientes    
    res.status(200).json(clientes);
  } catch (error) {
    console.error("Erro ao listar clientes:", error);
    res.status(500).json({ error: "Falha ao listar clientes" });
  }
});

// BUSCAR UM CLIENTE POR CPF
// GET /Clientes/:cpf
router.get("/:cpf", async function (req, res) {
  try {
    const { cpf_cnpj } = req.params;

    const cliente = await prisma.cliente.findUnique({
      where: { cpf_cnpj }
    });

    if (!cliente) {
      return res.status(404).json({ error: "Cliente não encontrado" });
    }

    return res.status(200).json(cliente);
  } catch (error) {
    console.error("Erro ao buscar cliente:", error);
    return res.status(500).json({ error: "Falha ao buscar cliente" });
  }
});

// CRIAR UM NOVO CLIENTE
// POST /Clientes
router.post("/", async function (req, res) {
  try {
    const { cpf_cnpj, nomeCliente, emailCliente, senhaCliente } = req.body;

    if (!cpf_cnpj || !nomeCliente || !emailCliente || !senhaCliente) {
      return res.status(400).json({
        error: "acesso negado fofa."
      });
    }

    const cliente = await prisma.cliente.create({
      data: {
        cpf_cnpj,
        nomeCliente,
        emailCliente,
        senhaCliente
      }
    });

    res.status(201).json(cliente);
  } catch (error) {
    console.error("Erro ao criar cliente:", error?.message || error);

    if (error.code === "P2002") {
      return res.status(409).json({ error: "Já existe um cliente com esse CPF ou e-mail." });
    }

    return res.status(500).json({
      error: "Falha ao criar cliente",
      detail: error?.message || "Erro interno do banco de dados"
    });
  }
});

// ATUALIZAR UM CLIENTE
// PUT /Clientes/:cpf
router.put("/:cpf", async function (req, res) {
  try {
    const { cpf } = req.params;
    const { nomeCliente, emailCliente, senhaCliente } = req.body;

    const clienteAtualizado = await prisma.cliente.update({
      where: { cpf_cnpj },
      data: {
        nomeCliente,
        emailCliente,
        senhaCliente
      }
    });

    res.status(200).json(clienteAtualizado);
  } catch (error) {
    console.error("Erro ao atualizar cliente:", error);

    if (error.code === "P2025") {
      return res.status(404).json({ error: "Cliente não encontrado para atualizar" });
    }

    return res.status(500).json({ error: "Falha ao atualizar cliente" });
  }
});

// EXCLUIR UM CLIENTE
// DELETE /Clientes/:cpf
router.delete("/:cpf_cnpj", async function (req, res) {
  try {
    const { cpf_cnpj } = req.params;

    await prisma.cliente.delete({
      where: { cpf_cnpj }
    });

    res.status(200).json({ message: "Cliente deletado com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir cliente:", error);

    if (error.code === "P2025") {
      return res.status(404).json({ error: "Cliente não encontrado para deletar" });
    }

    return res.status(500).json({ error: "Falha ao deletar cliente" });
  }
});

module.exports = router;